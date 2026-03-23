import {
  IconLayout,
  IconUserCheck,
  IconSchool,
  IconCalendar,
  IconBook,
  IconUsers,
  IconUserCog,
  IconShield,
  IconClipboardList,
  IconClock,
  IconCreditCard,
  IconChartHistogram,
  IconSettings,
  IconDownload,
  IconDeviceLaptop,
  IconDeviceImacUp,
  IconAlertCircle,
  IconFileDescription,
  IconMessage,
  IconServerBolt,
  IconUsersGroup,
  IconCurrencyDollar,
  IconChartInfographic,
  IconNotebook,
  IconTrendingUp,
  IconWallet,
  IconChalkboardTeacher,
  IconFileCertificate,
  IconFileText,
  IconHome,
  IconChartBarPopular,
  IconArticle,
  IconShoppingCart,
  IconInfoCircle,
  IconTrophy,
  IconNews,
  IconBrandCodecov,
  IconStackMiddle,
  IconBriefcase,
  IconShoppingBag,
  IconMail,
  IconUser,
  IconFolder,
  IconDeviceAnalytics,
  IconPackage,
  IconSearch,
  IconClipboardCheck,
  IconTicket,
  IconHeadset,
} from "@tabler/icons-react";

export const homeNavLinks = [
  { label: "Services", slug: "#services" },
  { label: "Pricing", slug: "#pricing" },
  // { label: "AI Add-On", slug: "#ai" },
  { label: "How it Works", slug: "#how-it-works" },
  { label: "FAQ", slug: "#faq" },
  { label: "Blog", slug: "/blog" },
];

export const homeNavLinksMobile = [
  { slug: "/", label: "Home", icon: IconHome },
  { slug: "/about", label: "About", icon: IconAlertCircle },
  { slug: "/brands", label: "Brands", icon: IconUsersGroup, comingSoon: true },
  {
    slug: "/ecosystem",
    label: "Ecosystem",
    icon: IconStackMiddle,
    comingSoon: true,
  },
  {
    slug: "/services",
    label: "Services",
    icon: IconBriefcase,
    comingSoon: true,
  },
  {
    slug: "/marketplace",
    label: "Marketplace",
    icon: IconShoppingBag,
  },
  { slug: "/community", label: "Community", icon: IconUsers, comingSoon: true },
  { slug: "/contact", label: "Contact", icon: IconMail },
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
    label: "Support",
    slug: "/support",
    icon: IconHeadset,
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
  },
  {
    label: "Subscribers",
    slug: "/a/subscribers",
    icon: IconUsers,
  },
  {
    label: "Plans",
    slug: "/a/plans",
    icon: IconPackage,
  },
  {
    label: "Blog",
    slug: "/a/blog",
    icon: IconFolder,
  },
  {
    label: "SEO",
    slug: "/a/seo",
    icon: IconSearch,
  },
  {
    label: "Tickets",
    slug: "/a/tickets",
    icon: IconTicket,
  },
  {
    label: "Broadcast",
    slug: "/a/broadcast",
    icon: IconMessage,
  },
  {
    label: "Audit",
    slug: "/a/audit",
    icon: IconClipboardCheck,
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
