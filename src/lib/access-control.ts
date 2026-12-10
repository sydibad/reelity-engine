export const ACCESS_PERMISSION_DEFINITIONS = [
  { key: "dashboard.view", group: "Pages", label: "Dashboard", kind: "page" },
  { key: "leads.view", group: "Pages", label: "Lead Pipeline", kind: "page" },
  { key: "discovery.view", group: "Pages", label: "Discovery Engine", kind: "page" },
  { key: "analytics.view", group: "Pages", label: "Analytics", kind: "page" },
  { key: "scheduler.view", group: "Pages", label: "Scheduler", kind: "page" },
  { key: "leads.edit", group: "Lead Pipeline actions", label: "Edit, approve, import, and requeue leads", kind: "action" },
  { key: "leads.delete", group: "Lead Pipeline actions", label: "Delete leads", kind: "action" },
  { key: "leads.send", group: "Lead Pipeline actions", label: "Send outreach and follow-ups", kind: "action" },
  { key: "discovery.run", group: "Discovery actions", label: "Run discovery and research", kind: "action" },
  { key: "discovery.manage", group: "Discovery actions", label: "Change discovery settings", kind: "action" },
  { key: "pipeline.manage", group: "Workflow actions", label: "Start and stop pipeline stages", kind: "action" },
  { key: "scheduler.manage", group: "Workflow actions", label: "Change schedules and run follow-ups", kind: "action" },
] as const;

export type AccessPermission = (typeof ACCESS_PERMISSION_DEFINITIONS)[number]["key"];

export const ALL_ACCESS_PERMISSIONS: AccessPermission[] = ACCESS_PERMISSION_DEFINITIONS.map(({ key }) => key);

// Maintain existing member access unless an administrator explicitly changes it.
export const DEFAULT_MEMBER_PERMISSIONS: AccessPermission[] = [...ALL_ACCESS_PERMISSIONS];

const knownPermissions = new Set<string>(ALL_ACCESS_PERMISSIONS);

export function normalizePermissions(value: unknown): AccessPermission[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((permission): permission is AccessPermission =>
    typeof permission === "string" && knownPermissions.has(permission)
  ))];
}

export function getPagePermission(pathname: string): AccessPermission | null {
  if (pathname === "/") return "dashboard.view";
  if (pathname === "/leads" || pathname.startsWith("/leads/")) return "leads.view";
  if (pathname === "/discover" || pathname.startsWith("/discover/")) return "discovery.view";
  if (pathname === "/analytics" || pathname.startsWith("/analytics/")) return "analytics.view";
  if (pathname === "/source" || pathname.startsWith("/source/")) return "scheduler.view";
  return null;
}

export function getApiPermissions(pathname: string, method: string, action?: string, stage?: string): AccessPermission[] | null {
  const verb = method.toUpperCase();
  const read = verb === "GET" || verb === "HEAD" || verb === "OPTIONS";
  const page = (permission: AccessPermission, ...actions: AccessPermission[]) => [permission, ...actions];

  if (pathname === "/api/access") return [];
  if (pathname === "/api/stats") return ["dashboard.view"];
  if (pathname === "/api/activity") return ["dashboard.view"];
  if (pathname === "/api/analytics") return ["analytics.view"];
  if (pathname === "/api/leads") {
    if (read) return ["leads.view"];
    if (verb === "DELETE") return page("leads.view", "leads.delete");
    return page("leads.view", "leads.edit");
  }
  if (pathname === "/api/leads/requeue") return page("leads.view", "leads.edit");
  if (pathname === "/api/leads/tags") return page("leads.view", "leads.edit");
  if (pathname.startsWith("/api/leads/")) {
    if (read) return ["leads.view"];
    if (verb === "DELETE") return page("leads.view", "leads.delete");
    return page("leads.view", "leads.edit");
  }
  if (pathname === "/api/deleted-leads") return read ? ["leads.view"] : page("leads.view", "leads.edit");
  if (pathname === "/api/suppressions") return read ? ["leads.view"] : page("leads.view", "leads.edit");
  if (pathname === "/api/tags") return read ? ["leads.view"] : page("leads.view", "leads.edit");
  if (pathname === "/api/hunter/find") return read ? ["leads.view"] : page("leads.view", "leads.edit");
  if (pathname === "/api/discovery") {
    if (read) return ["discovery.view"];
    if (action === "run") return page("discovery.view", "discovery.run");
    return page("discovery.view", "discovery.manage");
  }
  if (pathname === "/api/pipeline") {
    if (action === "send" || stage === "send") return page("leads.view", "leads.send");
    return page("leads.view", "pipeline.manage");
  }
  if (pathname === "/api/pipeline/control") {
    if (read) return ["dashboard.view"];
    return action === "start" && stage === "send" ? ["pipeline.manage", "leads.send"] : ["pipeline.manage"];
  }
  if (pathname === "/api/automation") {
    if (read) return ["scheduler.view"];
    if (["saveAutoSend", "run"].includes(action ?? "")) return ["scheduler.view", "scheduler.manage", "leads.send"];
    return ["scheduler.view", "scheduler.manage"];
  }
  if (pathname === "/api/followups") {
    if (read) return ["scheduler.view"];
    return ["scheduler.view", "scheduler.manage", "leads.send"];
  }
  if (pathname === "/api/replies") return read ? ["leads.view"] : ["leads.view", "scheduler.manage"];
  return null;
}

export function canAccessApi(
  pathname: string,
  method: string,
  action: string | undefined,
  stage: string | undefined,
  permissions: readonly string[],
) {
  const read = ["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase());
  const hasAny = (...candidates: AccessPermission[]) => candidates.some((permission) => permissions.includes(permission));
  // These summary/status calls are shared by multiple workspace surfaces.
  if (read && pathname === "/api/stats") return hasAny("dashboard.view", "leads.view");
  if (read && pathname === "/api/automation") return hasAny("dashboard.view", "scheduler.view");
  if (read && pathname === "/api/pipeline/control") {
    return hasAny("dashboard.view", "leads.view", "discovery.view", "analytics.view", "scheduler.view");
  }
  const required = getApiPermissions(pathname, method, action, stage);
  return Boolean(required && required.every((permission) => permissions.includes(permission)));
}

export function firstPermittedPage(permissions: readonly string[]): string | null {
  const pages: Array<[AccessPermission, string]> = [
    ["dashboard.view", "/"],
    ["leads.view", "/leads"],
    ["discovery.view", "/discover"],
    ["analytics.view", "/analytics"],
    ["scheduler.view", "/source"],
  ];
  return pages.find(([permission]) => permissions.includes(permission))?.[1] ?? null;
}
