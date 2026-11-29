import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import { getSession } from "@/lib/auth-server";
import { canAccess, ROLE_HOME } from "@/lib/roles";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ location }) => {
    const session = await getSession();
    if (!session) {
      throw redirect({ to: "/login" });
    }
    const { role } = session.user;
    // Each role sees only its own pages; anything else goes to its home.
    if (!canAccess(role, location.pathname)) {
      throw redirect({ to: ROLE_HOME[role] });
    }
    return { user: session.user };
  },
  component: AppLayout,
});

function AppLayout() {
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}
