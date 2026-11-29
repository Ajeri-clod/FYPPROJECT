import { getRouteApi } from "@tanstack/react-router";
import type { Role } from "@/lib/roles";

const appRoute = getRouteApi("/_app");

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role: Role;
}

/** The signed-in user (with role), resolved by the `/_app` guard. Use under `/_app` only. */
export function useCurrentUser(): CurrentUser {
  return appRoute.useRouteContext({ select: (ctx) => ctx.user });
}
