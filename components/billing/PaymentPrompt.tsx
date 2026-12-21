import Link from "next/link";
import { naira } from "@/lib/billing-cycle";
import type { BankTransfer } from "@/lib/bank-transfer";

const fmtDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { dateStyle: "medium" });

/**
 * Dashboard banner for a client who hasn't paid yet. It names the one next
 * step: pay the open invoice, finish paying, choose a plan, or finish setup.
 */
export function PaymentPrompt({
  hasCompany,
  planLabel,
  invoice,
}: {
  hasCompany: boolean;
  planLabel: string | null;
  invoice: BankTransfer | null;
}) {
  const prompt = invoice
    ? {
        title: `Invoice ${invoice.code} is awaiting your transfer`,
        text: `Transfer ${naira(invoice.amount)} by ${fmtDate(invoice.dueAt)}. Already paid? We'll activate your plan once we confirm it.`,
        href: "/billing",
        action: "View invoice",
      }
    : !hasCompany
      ? {
          title: "Finish setting up your account",
          text: "Add your organisation, then choose the services you need.",
          href: "/onboarding",
          action: "Continue setup",
        }
      : planLabel
        ? {
            title: "Complete your payment to get started",
            text: `Your choice is saved: ${planLabel}. Support and monitoring start once you've paid.`,
            href: "/onboarding?step=3",
            action: "Complete payment",
          }
        : {
            title: "Choose a plan to get started",
            text: "Pick the services you want us to manage and see exactly what you'll pay.",
            href: "/onboarding?step=3",
            action: "Choose a plan",
          };

  return (
    <div className="banner banner-warn">
      <svg
        className="banner-icon"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.5 5.5h15v9h-15v-9zm0 3h15M5.5 12h3"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="banner-body">
        <div>
          <span className="banner-title">{prompt.title}</span>
        </div>
        <div className="banner-sub">{prompt.text}</div>
      </div>
      <Link href={prompt.href} className="btn btn-primary btn-sm">
        {prompt.action}
      </Link>
    </div>
  );
}
