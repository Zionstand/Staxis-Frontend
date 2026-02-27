import { adminNavLinks, userNavLinks } from "./nav-links";

export type UserRole = "ADMINISTRATOR" | "USER" | "SUPER_ADMIN" | "ADMIN";

export const roleNavMap: Record<UserRole, typeof userNavLinks> = {
  ADMINISTRATOR: adminNavLinks,
  ADMIN: adminNavLinks,
  SUPER_ADMIN: adminNavLinks,
  USER: userNavLinks,
};
