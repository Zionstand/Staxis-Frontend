// "use client";

// import React, { useEffect, useState } from "react";
// import Link from "next/link";
// import api from "@/lib/api";
// import { Loader } from "@/components/Loader";
// import { useAuth } from "@/store/useAuth";
// import { TicketModal } from "@/components/staxis-shell/TicketModal";
// import { OpenTicketButton } from "@/components/staxis-shell/OpenTicketButton";

// // ─── Types (unchanged data contract from GET /user/dashboard) ────────────────
// interface Transaction {
//   id: string;
//   amount: number;
//   description: string;
//   status: string;
//   date: string;
//   type: string;
// }
// interface ApiPlan {
//   id: string;
//   name: string;
//   price: number;
//   features: string[];
//   forLabel: string;
//   responseTime: string;
// }
// interface Manager {
//   id: string;
//   adminId: string;
//   position: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   phoneNumber: string | null;
//   image: string | null;
//   assignedAt: string;
// }
// interface Company {
//   name: string;
//   logoUrl: string | null;
//   createdAt: string;
//   plans: ApiPlan[];
//   amount: number;
//   bundleDiscount: number;
//   status: string;
//   nextBilling: string | null;
//   trialEndsAt: string | null;
//   paymentVerified: boolean;
//   subscriptionType: string;
// }
// interface DashboardData {
//   company: Company | null;
//   transactions: Transaction[];
//   openTicketsCount: number;
//   resolvedTicketsCount: number;
//   totalSpent: number;
//   managers: Manager[];
// }

// const naira = (n: number) => `₦${(n ?? 0).toLocaleString()}`;

// function greeting(firstName: string) {
//   const h = new Date().getHours();
//   const time = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
//   return `${time}, ${firstName}`;
// }
// function fmtDate(dateStr: string) {
//   return new Date(dateStr).toLocaleDateString("en-GB", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });
// }

// const POSITION_LABELS: Record<string, string> = {
//   SUPER_ADMIN: "Super Admin",
//   ADMIN: "IT Admin",
//   MODERATOR: "Moderator",
// };

// export default function DashboardPage() {
//   const { user } = useAuth();
//   const [data, setData] = useState<DashboardData | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [ticketOpen, setTicketOpen] = useState(false);

//   const load = () => {
//     setLoading(true);
//     api
//       .get("/user/dashboard")
//       .then((res) => setData(res.data))
//       .catch(() => {})
//       .finally(() => setLoading(false));
//   };
//   useEffect(load, []);

//   if (loading) {
//     return (
//       <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
//         <Loader text="Loading dashboard..." />
//       </div>
//     );
//   }

//   const company = data?.company;
//   const plans = company?.plans ?? [];
//   const planLabel = plans.map((p) => p.name).join(" + ") || "No plan selected";
//   const amount = company?.amount ?? 0;
//   const bundleDiscount = company?.bundleDiscount ?? 0;
//   const status = company?.status ?? "ACTIVE";
//   const paymentVerified = company?.paymentVerified ?? false;
//   const isTrial = status === "TRIAL";
//   const isPastDue = status === "PAST_DUE";
//   const managers = data?.managers ?? [];
//   const primaryManager = managers[0] ?? null;
//   const openTickets = data?.openTicketsCount ?? 0;
//   const resolvedTickets = data?.resolvedTicketsCount ?? 0;
//   const totalSpent = data?.totalSpent ?? 0;
//   const transactions = data?.transactions ?? [];
//   const firstName = user?.firstName || "there";

//   const allFeatures = plans.flatMap((p) => p.features ?? []);

//   function getIntervalLabel(subscriptionType?: string) {
//   switch (subscriptionType?.toUpperCase()) {
//     case "QUARTERLY":
//       return "/quarter";
//     case "ANNUALLY":
//     case "YEARLY":
//       return "/yr";
//     case "MONTHLY":
//     default:
//       return "/mo";
//   }
// }

// const subscriptionType = company?.subscriptionType;
// const intervalLabel = getIntervalLabel(subscriptionType);

//   return (
//     <>
//       {/* Header */}
//       <div className="page-header">
//         <div>
//           <h1 className="page-title">{greeting(firstName)}</h1>
//           <div
//             style={{
//               display: "flex",
//               alignItems: "center",
//               gap: 12,
//               flexWrap: "wrap",
//               fontSize: 13.5,
//               color: "var(--text-2)",
//               marginTop: 4,
//             }}
//           >
//             <span style={{ fontWeight: 500, color: "var(--text)" }}>
//               {company?.name ?? "Your company"}
//             </span>
//             {company?.createdAt && (
//               <>
//                 <span style={{ color: "var(--text-3)" }}>·</span>
//                 <span>Member since {fmtDate(company.createdAt)}</span>
//               </>
//             )}
//             {isPastDue && <span className="tag tag-danger">Past due</span>}
//             {isTrial && <span className="tag tag-warn">Trial</span>}
//           </div>
//         </div>
//         <button className="refresh-btn" onClick={load} type="button">
//           <svg viewBox="0 0 20 20" fill="none"><path d="M15 4v4h-4M5 16v-4h4M15 8a6 6 0 00-10-3M5 12a6 6 0 0010 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
//           Refresh
//         </button>
//       </div>

//       {/* Payment overdue banner */}
//       {isPastDue && (
//         <div className="banner banner-danger">
//           <svg className="banner-icon" viewBox="0 0 20 20" fill="none"><path d="M10 2L2 17h16L10 2zm0 6v4m0 2h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
//           <div className="banner-body">
//             <div><span className="banner-title">Payment overdue</span></div>
//             <div className="banner-sub">
//               Your subscription is past due. Update your payment to restore full access.
//             </div>
//           </div>
//           <Link href="/billing" className="btn btn-danger btn-sm">Pay Now</Link>
//         </div>
//       )}

//       {/* Quick actions */}
//       <div className="quick-actions">
//         <OpenTicketButton onOpen={() => setTicketOpen(true)} showBillingEscape>
//           <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
//           Open a Ticket
//         </OpenTicketButton>
//         <Link href="/billing" className="btn btn-ghost">
//           <svg viewBox="0 0 20 20" fill="none"><rect x="2" y="5" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M2 9h16" stroke="currentColor" strokeWidth="1.6" /></svg>
//           Billing
//         </Link>
//         <Link href="/it-manager" className="btn btn-ghost">
//           <svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.6" /><path d="M3 17c0-3.5 3-6 7-6s7 2.5 7 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
//           IT Manager
//         </Link>
//         <Link href="/settings" className="btn btn-ghost">
//           <svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.6" /><path d="M10 2v2m0 12v2M2 10h2m12 0h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
//           Settings
//         </Link>
//       </div>

//       {/* Key metrics */}
//       <div className="metrics four">
//         <div className="metric metric-lg">
//           <div className="metric-head">
//             <span className="metric-label">Active Plan</span>
//             <div className="icon-round"><svg viewBox="0 0 20 20" fill="none"><rect x="2" y="5" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M2 9h16" stroke="currentColor" strokeWidth="1.6" /></svg></div>
//           </div>
//           <div className="metric-value" style={{ fontSize: 22 }}>{planLabel}</div>
//           <div className="metric-foot">{paymentVerified ? "Payment verified" : "Payment pending"}</div>
//           <div className="plan-status-tags" style={{ marginTop: 12, display: "flex", gap: 8 }}>
//             <span className={`tag ${isPastDue ? "tag-danger" : isTrial ? "tag-warn" : "tag-success"}`}>
//               {status}
//             </span>
//             {!paymentVerified && <span className="tag tag-warn">Unpaid</span>}
//           </div>
//         </div>

//         <div className="metric metric-lg">
//           <div className="metric-head">
//             <span className="metric-label">Support Tickets</span>
//             <div className="icon-round"><svg viewBox="0 0 20 20" fill="none"><path d="M3 7a2 2 0 012-2h10a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 100-4V7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg></div>
//           </div>
//           <div className="metric-value">{openTickets}</div>
//           <div className="metric-foot">{openTickets > 0 ? "Open tickets" : "No open tickets"}</div>
//           <div
//             style={{
//               display: "flex",
//               justifyContent: "space-between",
//               alignItems: "center",
//               paddingTop: 14,
//               marginTop: 14,
//               borderTop: "1px solid var(--line)",
//               fontSize: 12.5,
//             }}
//           >
//             <span style={{ color: "var(--success)" }}>✓ {resolvedTickets} resolved</span>
//             <Link href="/support" className="card-link">New ticket →</Link>
//           </div>
//         </div>

//         <div className="metric metric-lg">
//           <div className="metric-head">
//             <span className="metric-label">Monthly Spend</span>
//             <div className="icon-round"><svg viewBox="0 0 20 20" fill="none"><path d="M3 15L7 10l3 3 7-8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
//           </div>
//           <div className="metric-value">
//             {naira(amount)}
//             <span style={{ fontSize: 14, color: "var(--text-2)", fontWeight: 400 }}>/mo</span>
//           </div>
//           <div className="metric-foot">
//             {bundleDiscount > 0 ? `Bundle savings: ${naira(bundleDiscount)}/mo` : "No active bundle discount"}
//           </div>
//           <div className="spend-bar">
//             <div className="spend-bar-head">
//               <span>Total spent (lifetime)</span>
//               <b>{naira(totalSpent)}</b>
//             </div>
//             <div style={{ fontSize: 11.5, color: "var(--signal)", marginTop: 6 }}>
//               99.9% uptime guarantee
//             </div>
//           </div>
//         </div>

//         <div className="metric metric-lg">
//           <div className="metric-head">
//             <span className="metric-label">Your IT Manager</span>
//             <div className="icon-round"><svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.6" /><path d="M3 17c0-3.5 3-6 7-6s7 2.5 7 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></div>
//           </div>
//           {primaryManager ? (
//             <>
//               <div className="metric-value" style={{ fontSize: 20 }}>
//                 {primaryManager.firstName} {primaryManager.lastName}
//               </div>
//               <div className="metric-foot">
//                 {POSITION_LABELS[primaryManager.position] ?? primaryManager.position}
//                 {managers.length > 1 && ` · +${managers.length - 1} more`}
//               </div>
//               <Link href="/it-manager" className="card-action">View IT manager →</Link>
//             </>
//           ) : (
//             <>
//               <div className="metric-value" style={{ fontSize: 20 }}>Not yet assigned</div>
//               <div className="metric-foot">Our team will assign one soon</div>
//               <Link href="/support" className="card-action">Open a support ticket →</Link>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Billing history */}
//       <div className="card card-lg" style={{ marginTop: 24 }}>
//         <div className="card-header">
//           <div>
//             <div className="card-title">Billing History</div>
//             <div className="card-sub">Recent transactions</div>
//           </div>
//           <Link href="/billing" className="card-link">View all →</Link>
//         </div>
//         {transactions.length === 0 ? (
//           <div className="empty">
//             <svg className="empty-icon" viewBox="0 0 48 48" fill="none"><rect x="8" y="12" width="32" height="24" rx="3" stroke="currentColor" strokeWidth="1.8" /><path d="M8 20h32M14 28h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
//             <div className="empty-title">No transactions yet.</div>
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr><th>Description</th><th>Date</th><th>Amount</th><th>Status</th></tr>
//               </thead>
//               <tbody>
//                 {transactions.slice(0, 5).map((t) => (
//                   <tr key={t.id}>
//                     <td>{t.description}</td>
//                     <td>{fmtDate(t.date)}</td>
//                     <td>{naira(t.amount)}</td>
//                     <td>
//                       <span className={`tag ${t.status === "SUCCESS" ? "tag-success" : t.status === "PENDING" ? "tag-warn" : "tag-neutral"}`}>
//                         {t.status}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>

//       {/* Plan benefits + SLA */}
//       <div className="grid-2" style={{ marginTop: 24 }}>
//         <div className="feature-card-dark">
//           <div className="card-title" style={{ fontSize: 16 }}>Your Plan Benefits</div>
//           <div className="card-sub" style={{ fontSize: 13 }}>
//             {planLabel}{amount > 0 ? `: ${naira(amount)}/mo` : ""}
//           </div>
//           {allFeatures.length > 0 ? (
//             <ul className="feature-list">
//               {allFeatures.map((f, i) => (
//                 <li key={i}>{f}</li>
//               ))}
//             </ul>
//           ) : (
//             <div className="empty" style={{ padding: "24px 0" }}>
//               <div className="empty-title">No active plan features.</div>
//             </div>
//           )}
//         </div>

//         <div className="card card-lg">
//           <div className="card-header">
//             <div>
//               <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
//                 <svg width="18" height="18" viewBox="0 0 20 20" fill="none" style={{ color: "var(--signal)" }}><path d="M10 2l7 3v6c0 4-3 7-7 8-4-1-7-4-7-8V5l7-3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
//                 Service Level Agreement
//               </div>
//               <div className="card-sub">Guaranteed service standards</div>
//             </div>
//           </div>

//           <div className="sla-progress">
//             <div className="sla-progress-head"><span>Uptime Guarantee</span><b>99.9%</b></div>
//             <div className="sla-progress-bar"><div className="sla-progress-fill" style={{ width: "99.9%" }} /></div>
//           </div>

//           <div className="sla-row">
//             <div className="sla-icon"><svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" /><path d="M10 6v4l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></div>
//             <div className="sla-body">
//               <div className="sla-title">Response Time</div>
//               <div className="sla-sub">Maximum 4 hours for ticket response</div>
//             </div>
//           </div>
//           <div className="sla-row">
//             <div className="sla-icon"><svg viewBox="0 0 20 20" fill="none"><path d="M10 2l7 3v6c0 4-3 7-7 8-4-1-7-4-7-8V5l7-3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg></div>
//             <div className="sla-body">
//               <div className="sla-title">Security Monitoring</div>
//               <div className="sla-sub">24/7 threat detection and prevention</div>
//             </div>
//           </div>
//           <div className="sla-row">
//             <div className="sla-icon"><svg viewBox="0 0 20 20" fill="none"><path d="M3 15L7 10l3 3 7-8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
//             <div className="sla-body">
//               <div className="sla-title">Performance Monitoring</div>
//               <div className="sla-sub">Real-time system health tracking</div>
//             </div>
//           </div>

//           <div className="sla-note">
//             <b>Note:</b> If we fail to meet our SLA commitments, you may be eligible for service credits.
//           </div>
//         </div>
//       </div>

//       <TicketModal open={ticketOpen} onOpenChange={setTicketOpen} />
//     </>
//   );
// }

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/store/useAuth";
import { TicketModal } from "@/components/staxis-shell/TicketModal";
import { OpenTicketButton } from "@/components/staxis-shell/OpenTicketButton";
import { PaymentPrompt } from "@/components/billing/PaymentPrompt";
import { WelcomeCard } from "@/components/billing/WelcomeCard";
import {
  dismissWelcome,
  pendingWelcome,
  transactionStatusLabel,
  type BankTransfer,
  type BankTransfersResponse,
} from "@/lib/bank-transfer";

// ─── Types (unchanged data contract from GET /user/dashboard) ────────────────
interface Transaction {
  id: string;
  amount: number;
  description: string;
  status: string;
  date: string;
  type: string;
}
interface ApiPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  forLabel: string;
  responseTime: string;
}
interface Manager {
  id: string;
  adminId: string;
  position: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  image: string | null;
  assignedAt: string;
}
interface Company {
  name: string;
  logoUrl: string | null;
  createdAt: string;
  plans: ApiPlan[];
  amount: number;
  bundleDiscount: number;
  status: string;
  nextBilling: string | null;
  trialEndsAt: string | null;
  paymentVerified: boolean;
  subscriptionType: string;
}
interface DashboardData {
  company: Company | null;
  transactions: Transaction[];
  openTicketsCount: number;
  resolvedTicketsCount: number;
  totalSpent: number;
  managers: Manager[];
}

const naira = (n: number) => `₦${(n ?? 0).toLocaleString()}`;

function greeting(firstName: string) {
  const h = new Date().getHours();
  const time =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${time}, ${firstName}`;
}
function fmtDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getIntervalLabel(subscriptionType?: string) {
  switch (subscriptionType?.toUpperCase()) {
    case "QUARTERLY":
      return "/quarter";
    case "ANNUALLY":
    case "YEARLY":
      return "/yr";
    case "MONTHLY":
    default:
      return "/mo";
  }
}

const POSITION_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "IT Admin",
  MODERATOR: "Moderator",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [openInvoice, setOpenInvoice] = useState<BankTransfer | null>(null);
  const [welcome, setWelcome] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    // Loaded together, so an unpaid client with an invoice is never first told
    // to pay by card. If the invoice lookup fails, the dashboard still loads.
    Promise.all([
      api.get("/user/dashboard"),
      api
        .get<BankTransfersResponse>("/payment/transfer")
        .then((res) => res.data)
        .catch(() => null),
    ])
      .then(([res, transfers]) => {
        setData(res.data);
        setOpenInvoice(transfers?.transfers?.[0] ?? null);
        setWelcome(pendingWelcome(transfers));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  if (loading) {
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}
      >
        <Loader text="Loading dashboard..." />
      </div>
    );
  }

  const company = data?.company;
  const plans = company?.plans ?? [];
  const planLabel = plans.map((p) => p.name).join(" + ") || "No plan selected";
  const amount = company?.amount ?? 0;
  const bundleDiscount = company?.bundleDiscount ?? 0;
  const status = company?.status ?? "ACTIVE";
  const paymentVerified = company?.paymentVerified ?? false;
  const subscriptionType = company?.subscriptionType;
  const intervalLabel = getIntervalLabel(subscriptionType);
  const needsPayment = !!data && status === "ACTIVE" && !paymentVerified;
  const isTrial = status === "TRIAL";
  const isPastDue = status === "PAST_DUE";
  const managers = data?.managers ?? [];
  const primaryManager = managers[0] ?? null;
  const openTickets = data?.openTicketsCount ?? 0;
  const resolvedTickets = data?.resolvedTicketsCount ?? 0;
  const totalSpent = data?.totalSpent ?? 0;
  const transactions = data?.transactions ?? [];
  const firstName = user?.firstName || "there";

  const allFeatures = plans.flatMap((p) => p.features ?? []);

  return (
    <>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">{greeting(firstName)}</h1>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              fontSize: 13.5,
              color: "var(--text-2)",
              marginTop: 4,
            }}
          >
            <span style={{ fontWeight: 500, color: "var(--text)" }}>
              {company?.name ?? "Your company"}
            </span>
            {company?.createdAt && (
              <>
                <span style={{ color: "var(--text-3)" }}>·</span>
                <span>Member since {fmtDate(company.createdAt)}</span>
              </>
            )}
            {isPastDue && <span className="tag tag-danger">Past due</span>}
            {isTrial && <span className="tag tag-warn">Trial</span>}
          </div>
        </div>
        <button className="refresh-btn" onClick={load} type="button">
          <svg viewBox="0 0 20 20" fill="none">
            <path
              d="M15 4v4h-4M5 16v-4h4M15 8a6 6 0 00-10-3M5 12a6 6 0 0010 3"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Refresh
        </button>
      </div>

      {/* Payment overdue banner */}
      {isPastDue && (
        <div className="banner banner-danger">
          <svg className="banner-icon" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 2L2 17h16L10 2zm0 6v4m0 2h.01"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="banner-body">
            <div>
              <span className="banner-title">Payment overdue</span>
            </div>
            <div className="banner-sub">
              Your subscription is past due. Update your payment to restore full
              access.
            </div>
          </div>
          <Link href="/billing" className="btn btn-danger btn-sm">
            Pay Now
          </Link>
        </div>
      )}

      {/* First payment was a transfer staff have just confirmed */}
      {welcome && !needsPayment && (
        <WelcomeCard
          showDashboardLink={false}
          onDismiss={() => {
            dismissWelcome(welcome);
            setWelcome(null);
          }}
        />
      )}

      {/* Not paid yet: one clear next step */}
      {needsPayment && (
        <PaymentPrompt
          hasCompany={!!company}
          planLabel={plans.length > 0 ? planLabel : null}
          invoice={openInvoice}
        />
      )}

      {/* Quick actions */}
      <div className="quick-actions">
        <OpenTicketButton
          onOpen={() => setTicketOpen(true)}
          showBillingEscape
          hidePlanLink={needsPayment}
        >
          <svg viewBox="0 0 20 20" fill="none">
            <path
              d="M10 4v12M4 10h12"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          Open a Ticket
        </OpenTicketButton>
        <Link href="/billing" className="btn btn-ghost">
          <svg viewBox="0 0 20 20" fill="none">
            <rect
              x="2"
              y="5"
              width="16"
              height="11"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path d="M2 9h16" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          Billing
        </Link>
        <Link href="/it-manager" className="btn btn-ghost">
          <svg viewBox="0 0 20 20" fill="none">
            <circle
              cx="10"
              cy="7"
              r="3"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M3 17c0-3.5 3-6 7-6s7 2.5 7 6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          IT Manager
        </Link>
        <Link href="/settings" className="btn btn-ghost">
          <svg viewBox="0 0 20 20" fill="none">
            <circle
              cx="10"
              cy="10"
              r="3"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M10 2v2m0 12v2M2 10h2m12 0h2"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          Settings
        </Link>
      </div>

      {/* Key metrics */}
      <div className="metrics four">
        <div className="metric metric-lg">
          <div className="metric-head">
            <span className="metric-label">Active Plan</span>
            <div className="icon-round">
              <svg viewBox="0 0 20 20" fill="none">
                <rect
                  x="2"
                  y="5"
                  width="16"
                  height="11"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path d="M2 9h16" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: 22 }}>
            {planLabel}
          </div>
          <div className="metric-foot">
            {paymentVerified ? "Payment verified" : "Payment pending"}
          </div>
          <div
            className="plan-status-tags"
            style={{ marginTop: 12, display: "flex", gap: 8 }}
          >
            <span
              className={`tag ${isPastDue ? "tag-danger" : isTrial ? "tag-warn" : "tag-success"}`}
            >
              {status}
            </span>
            {!paymentVerified && <span className="tag tag-warn">Unpaid</span>}
          </div>
        </div>

        <div className="metric metric-lg">
          <div className="metric-head">
            <span className="metric-label">Support Tickets</span>
            <div className="icon-round">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M3 7a2 2 0 012-2h10a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 100-4V7z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <div className="metric-value">{openTickets}</div>
          <div className="metric-foot">
            {openTickets > 0 ? "Open tickets" : "No open tickets"}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 14,
              marginTop: 14,
              borderTop: "1px solid var(--line)",
              fontSize: 12.5,
            }}
          >
            <span style={{ color: "var(--success)" }}>
              ✓ {resolvedTickets} resolved
            </span>
            <Link href="/support" className="card-link">
              New ticket →
            </Link>
          </div>
        </div>

        <div className="metric metric-lg">
          <div className="metric-head">
            <span className="metric-label">
              {subscriptionType === "QUARTERLY"
                ? "Quarterly Spend"
                : subscriptionType === "ANNUALLY" ||
                    subscriptionType === "YEARLY"
                  ? "Annual Spend"
                  : "Monthly Spend"}
            </span>
            <div className="icon-round">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M3 15L7 10l3 3 7-8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <div className="metric-value">
            {naira(amount)}
            <span
              style={{ fontSize: 14, color: "var(--text-2)", fontWeight: 400 }}
            >
              {intervalLabel}
            </span>
          </div>
          <div className="metric-foot">
            {bundleDiscount > 0
              ? `Bundle savings: ${naira(bundleDiscount)}${intervalLabel}`
              : "No active bundle discount"}
          </div>
          <div className="spend-bar">
            <div className="spend-bar-head">
              <span>Total spent (lifetime)</span>
              <b>{naira(totalSpent)}</b>
            </div>
            <div
              style={{ fontSize: 11.5, color: "var(--signal)", marginTop: 6 }}
            >
              99.9% uptime guarantee
            </div>
          </div>
        </div>

        <div className="metric metric-lg">
          <div className="metric-head">
            <span className="metric-label">Your IT Manager</span>
            <div className="icon-round">
              <svg viewBox="0 0 20 20" fill="none">
                <circle
                  cx="10"
                  cy="7"
                  r="3"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M3 17c0-3.5 3-6 7-6s7 2.5 7 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          {primaryManager ? (
            <>
              <div className="metric-value" style={{ fontSize: 20 }}>
                {primaryManager.firstName} {primaryManager.lastName}
              </div>
              <div className="metric-foot">
                {POSITION_LABELS[primaryManager.position] ??
                  primaryManager.position}
                {managers.length > 1 && ` · +${managers.length - 1} more`}
              </div>
              <Link href="/it-manager" className="card-action">
                View IT manager →
              </Link>
            </>
          ) : (
            <>
              <div className="metric-value" style={{ fontSize: 20 }}>
                Not yet assigned
              </div>
              <div className="metric-foot">Our team will assign one soon</div>
              <Link href="/support" className="card-action">
                Open a support ticket →
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Billing history */}
      <div className="card card-lg" style={{ marginTop: 24 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Billing History</div>
            <div className="card-sub">Recent transactions</div>
          </div>
          <Link href="/billing" className="card-link">
            View all →
          </Link>
        </div>
        {transactions.length === 0 ? (
          <div className="empty">
            <svg className="empty-icon" viewBox="0 0 48 48" fill="none">
              <rect
                x="8"
                y="12"
                width="32"
                height="24"
                rx="3"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M8 20h32M14 28h8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <div className="empty-title">No transactions yet.</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 5).map((t) => (
                  <tr key={t.id}>
                    <td>{t.description}</td>
                    <td>{fmtDate(t.date)}</td>
                    <td>{naira(t.amount)}</td>
                    <td>
                      <span
                        className={`tag ${["Paid", "SUCCESS"].includes(t.status) ? "tag-success" : ["Pending", "PENDING", "AwaitingTransfer"].includes(t.status) ? "tag-warn" : "tag-neutral"}`}
                      >
                        {transactionStatusLabel(t.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Plan benefits + SLA */}
      <div className="grid-2" style={{ marginTop: 24 }}>
        <div className="feature-card-dark">
          <div className="card-title" style={{ fontSize: 16 }}>
            Your Plan Benefits
          </div>
          <div className="card-sub" style={{ fontSize: 13 }}>
            {planLabel}
            {amount > 0 ? `: ${naira(amount)}${intervalLabel}` : ""}
          </div>
          {allFeatures.length > 0 ? (
            <ul className="feature-list">
              {allFeatures.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          ) : (
            <div className="empty" style={{ padding: "24px 0" }}>
              <div className="empty-title">No active plan features.</div>
            </div>
          )}
        </div>

        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div
                className="card-title"
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  style={{ color: "var(--signal)" }}
                >
                  <path
                    d="M10 2l7 3v6c0 4-3 7-7 8-4-1-7-4-7-8V5l7-3z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
                Service Level Agreement
              </div>
              <div className="card-sub">Guaranteed service standards</div>
            </div>
          </div>

          <div className="sla-progress">
            <div className="sla-progress-head">
              <span>Uptime Guarantee</span>
              <b>99.9%</b>
            </div>
            <div className="sla-progress-bar">
              <div className="sla-progress-fill" style={{ width: "99.9%" }} />
            </div>
          </div>

          <div className="sla-row">
            <div className="sla-icon">
              <svg viewBox="0 0 20 20" fill="none">
                <circle
                  cx="10"
                  cy="10"
                  r="7"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M10 6v4l3 2"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="sla-body">
              <div className="sla-title">Response Time</div>
              <div className="sla-sub">Maximum 4 hours for ticket response</div>
            </div>
          </div>
          <div className="sla-row">
            <div className="sla-icon">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 2l7 3v6c0 4-3 7-7 8-4-1-7-4-7-8V5l7-3z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="sla-body">
              <div className="sla-title">Security Monitoring</div>
              <div className="sla-sub">
                24/7 threat detection and prevention
              </div>
            </div>
          </div>
          <div className="sla-row">
            <div className="sla-icon">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M3 15L7 10l3 3 7-8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="sla-body">
              <div className="sla-title">Performance Monitoring</div>
              <div className="sla-sub">Real-time system health tracking</div>
            </div>
          </div>

          <div className="sla-note">
            <b>Note:</b> If we fail to meet our SLA commitments, you may be
            eligible for service credits.
          </div>
        </div>
      </div>

      <TicketModal open={ticketOpen} onOpenChange={setTicketOpen} />
    </>
  );
}
