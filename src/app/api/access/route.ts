import { auth } from "@/lib/auth";
import { getUserPermissions } from "@/lib/user-permissions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return Response.json({ error: "Authentication required" }, { status: 401 });
    const permissions = await getUserPermissions(session.user.id, session.user.role ?? "user");
    return Response.json({ permissions });
  } catch (error) {
    console.error("Unable to load access permissions", error);
    return Response.json({ error: "Unable to load access permissions" }, { status: 500 });
  }
}
