import type { ReactNode } from "react";

/** Re-mounted on route changes so every page enters with a consistent, subtle transition. */
export default function AppTemplate({ children }: { children: ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
