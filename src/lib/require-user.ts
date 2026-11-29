import { getRequest } from "@tanstack/react-start/server";
import { authProvider } from "@/lib/auth-provider";
import type { Role } from "@/lib/roles";

/**
 * Assert there is an authenticated user. Call ONLY inside server-fn handlers
 * that read or mutate protected data — throws if there is no session.
 *
 * Kept in its own module (separate from any client-imported file) so the
 * server-only auth/`getRequest` chain never leaks into the browser bundle.
 */
export async function requireUser() {
  const { headers } = getRequest();
  const session = await authProvider.getSession(headers);
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session.user;
}

/**
 * Assert the signed-in user has one of `roles` (role-based views). Use in
 * server-fn handlers whose data belongs to a particular stakeholder view, e.g.
 * `await requireRole(["agency"])` for the population analytics.
 */
export async function requireRole(roles: readonly Role[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
