import { adminNavLinks, userNavLinks } from "./nav-links";

export type UserRole = "ADMINISTRATOR" | "USER";

export const roleNavMap: Record<UserRole, typeof userNavLinks> = {
  ADMINISTRATOR: adminNavLinks,
  USER: userNavLinks,
};
