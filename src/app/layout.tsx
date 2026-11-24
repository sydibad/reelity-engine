import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./mobile-responsive.css";
import { Sidebar } from "@/components/sidebar";
import { PipelineRunIndicator } from "@/components/pipeline-run-indicator";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "Reelity Outbound OS",
  description:
    "Local command center: YouTube research → AI personalization → Gmail drafts. 100 personalized cold emails a day.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          {/* Ambient layers sit behind everything so the glass panels above
              them have something to refract. Both are pointer-events:none. */}
          <div className="ambient-aurora" aria-hidden />
          <div className="ambient-vignette" aria-hidden />
          <div className="noise-overlay" aria-hidden />
          <Sidebar />
          <main className="app-main relative z-10 ml-60 min-h-screen">
            <PipelineRunIndicator />
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
