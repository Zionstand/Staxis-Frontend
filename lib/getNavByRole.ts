import { userNavLinks } from "@/constants/nav-links";
import { roleNavMap } from "@/constants/roleNavMap";

export function getNavByRole(role?: string, adminPosition?: string) {
  if (!role) return userNavLinks;
  // @ts-ignore
  const links = roleNavMap[role as string] ?? userNavLinks;

  // Filter admin nav by position if we have one
  if (role === "ADMIN" && adminPosition) {
    return links.filter((link: any) => {
      if (!link.allowedRoles) return true; // no restriction = visible to all
      return link.allowedRoles.includes(adminPosition);
    });
  }

  return links;
}
