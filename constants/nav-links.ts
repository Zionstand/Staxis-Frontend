import {
  IconUsers,
  IconFileDescription,
  IconMessage,
  IconUsersGroup,
  IconHome,
  IconBriefcase,
  IconShoppingBag,
  IconUser,
  IconFolder,
  IconDeviceAnalytics,
  IconPackage,
  IconSearch,
  IconClipboardCheck,
  IconTicket,
  IconHeadset,
  IconCreditCard,
  IconMail,
} from "@tabler/icons-react";

export const homeNavLinks = [
  { label: "Services", slug: "/services" },
  { label: "Pricing", slug: "/pricing" },
  { label: "How it Works", slug: "/how-it-works" },
  { label: "FAQ", slug: "/faq" },
  { label: "Blog", slug: "/blog" },
];

interface NavLinkProps {
  label: string;
  slug: string;
  icon: any;
  comingSoon?: boolean;
  allowedRoles?: string[]; // Optional: if omitted, all admins see it
}

export const userNavLinks: NavLinkProps[] = [
  {
    label: "Dashboard",
    slug: "/dashboard",
    icon: IconHome,
  },
  {
    label: "Analytics",
    slug: "/analytics",
    icon: IconDeviceAnalytics,
    comingSoon: true,
  },
  {
    label: "Billing",
    slug: "/billing",
    icon: IconCreditCard,
  },
  {
    label: "Support",
    slug: "/support",
    icon: IconHeadset,
  },
  {
    label: "On-Demand",
    slug: "/services",
    icon: IconBriefcase,
  },
  {
    label: "IT Manager",
    slug: "/it-manager",
    icon: IconUser,
  },
];
export const adminNavLinks: NavLinkProps[] = [
  {
    label: "Dashboard",
    slug: "/a/dashboard",
    icon: IconHome,
    // All admin positions
  },
  {
    label: "Subscribers",
    slug: "/a/subscribers",
    icon: IconUsers,
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Plans",
    slug: "/a/plans",
    icon: IconPackage,
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Tickets",
    slug: "/a/tickets",
    icon: IconTicket,
    // All admin positions
  },
  {
    label: "Service Catalogue",
    slug: "/a/services",
    icon: IconShoppingBag,
  },
  {
    label: "Orders",
    slug: "/a/orders",
    icon: IconClipboardCheck,
  },
  {
    label: "Quotes",
    slug: "/a/requests",
    icon: IconBriefcase,
    // All admin positions
  },
  {
    label: "Blog",
    slug: "/a/blog",
    icon: IconFolder,
    // All admin positions
  },
  {
    label: "SEO",
    slug: "/a/seo",
    icon: IconSearch,
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Broadcast",
    slug: "/a/broadcast",
    icon: IconMessage,
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Audit",
    slug: "/a/audit",
    icon: IconClipboardCheck,
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Messages",
    slug: "/a/contact",
    icon: IconMail,
    // All admin positions may triage contact messages.
  },
  {
    label: "Team",
    slug: "/a/team",
    icon: IconUsersGroup,
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    label: "Content",
    slug: "/a/content",
    icon: IconFileDescription,
    comingSoon: true,
  },
];
