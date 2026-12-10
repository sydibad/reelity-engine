import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins/admin";
import nodemailer from "nodemailer";
import { db } from "@/db";
import { activityLog, authAccount, authSession, authUser, authVerification } from "@/db/schema";

const initialAdminEmail = (process.env.INITIAL_ADMIN_EMAIL || "reelity.io@gmail.com").trim().toLowerCase();
const secret = process.env.BETTER_AUTH_SECRET;

/**
 * Validate deployment secrets when auth is actually used, not at module import.
 * Next.js imports route modules during `next build`, where runtime-only secrets
 * are commonly unavailable. Requests still fail closed if production is
 * started without the required configuration.
 */
export function assertAuthConfiguration() {
  if (process.env.NODE_ENV !== "production") return;
  if (!secret || secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be configured with at least 32 characters.");
  }
  if (!process.env.BETTER_AUTH_URL) {
    throw new Error("BETTER_AUTH_URL must be set to the canonical application origin.");
  }
  if (!process.env.GOOGLE_AUTH_CLIENT_ID || !process.env.GOOGLE_AUTH_CLIENT_SECRET) {
    throw new Error("Google OAuth client credentials are required for the initial administrator sign-in.");
  }
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD || !process.env.SMTP_FROM) {
    throw new Error("SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM are required for account email.");
  }
}

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPassword = process.env.SMTP_PASSWORD;
const smtpFrom = process.env.SMTP_FROM;
const mailer = smtpHost && smtpUser && smtpPassword && smtpFrom
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPassword },
    })
  : null;

async function sendAuthEmail(to: string, subject: string, url: string, label: string) {
  if (!mailer || !smtpFrom) {
    throw new Error("SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM are required for auth email.");
  }
  await mailer.sendMail({
    from: smtpFrom,
    to,
    subject,
    text: `${label}\n\n${url}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>${label}</p><p><a href="${url}">${label}</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
}

async function recordAuthActivity(actorId: string, message: string) {
  try {
    await db.insert(activityLog).values({ actorId, message, level: "info", stage: "auth" });
  } catch (error) {
    console.error("Unable to write auth activity", error);
  }
}

const googleClientId = process.env.GOOGLE_AUTH_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_AUTH_CLIENT_SECRET;

export const auth = betterAuth({
  appName: "Reelity Outbound",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: secret || "development-only-reelity-auth-secret-change-me",
  trustedOrigins: [
    "https://outbound.reelity.io",
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ...(process.env.AUTH_TRUSTED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean) ?? []),
    ...(process.env.NODE_ENV !== "production" ? ["http://localhost:3000", "http://127.0.0.1:3000"] : []),
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: authUser,
      session: authSession,
      account: authAccount,
      verification: authVerification,
    },
  }),
  rateLimit: {
    enabled: true,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-in/social": { window: 60, max: 10 },
      "/request-password-reset": { window: 60, max: 3 },
      "/send-verification-email": { window: 60, max: 3 },
    },
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    requireEmailVerification: true,
    minPasswordLength: 12,
    sendResetPassword: async ({ user, url }) =>
      sendAuthEmail(user.email, "Reset your Reelity password", url, "Reset your password"),
  },
  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) =>
      sendAuthEmail(user.email, "Verify your Reelity account", url, "Verify your email address"),
  },
  socialProviders: googleClientId && googleClientSecret
    ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
    : {},
  account: {
    accountLinking: {
      trustedProviders: ["google"],
      requireLocalEmailVerified: true,
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Public signup remains closed. The only bootstrap account permitted is
        // the explicitly configured, Google-verified initial administrator.
        before: async (user, context) => {
          const path = context?.path ?? "";
          // Better Auth exposes the registered route template as `path` (the
          // provider is a route param), so inspect params.id for the provider.
          const isGoogleCallback = path === "/callback/:id" && context?.params?.id === "google";
          const isBootstrapAdmin = Boolean(
            initialAdminEmail &&
            user.email.toLowerCase() === initialAdminEmail &&
            user.emailVerified &&
            isGoogleCallback
          );
          if (path.includes("admin/create-user")) {
            // This endpoint's Better Auth admin middleware verifies the caller's
            // admin role before it reaches the adapter hook.
            return { data: { ...user, role: user.role || "user" } };
          }
          if (!isBootstrapAdmin) return false;
          return { data: { ...user, role: "admin" } };
        },
      },
    },
    session: {
      create: {
        after: async (session) => recordAuthActivity(session.userId, "Signed in"),
      },
      delete: {
        after: async (session) => recordAuthActivity(session.userId, "Session ended"),
      },
    },
  },
  plugins: [admin({ defaultRole: "user", adminRoles: ["admin"] })],
});
