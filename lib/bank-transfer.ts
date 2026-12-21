import api from "@/lib/api";

/** A proforma invoice the client pays by bank transfer, as the API returns it. */
export type BankTransfer = {
  reference: string;
  code: string;
  status: string;
  amount: number;
  subtotal: number;
  discountAmount: number;
  billingCycle: string;
  lineItems: {
    planId: string;
    name: string;
    trackTitle: string;
    monthlyAmount: number;
    periodAmount: number;
  }[];
  requestedAt: string;
  dueAt: string;
  bank: { bankName: string; accountName: string; accountNumber: string } | null;
  reused?: boolean;
};

/** GET /payment/transfer */
export type BankTransfersResponse = {
  transfers?: BankTransfer[];
  /** Set while the client's first payment was a recently confirmed transfer. */
  welcome?: { reference: string } | null;
};

const welcomeKey = (reference: string) => `staxis_welcome_seen_${reference}`;

/** The welcome to show, or null once this browser has dismissed it. */
export function pendingWelcome(response?: BankTransfersResponse | null) {
  const reference = response?.welcome?.reference;
  if (!reference) return null;
  try {
    return localStorage.getItem(welcomeKey(reference)) ? null : reference;
  } catch {
    return reference;
  }
}

export function dismissWelcome(reference: string) {
  try {
    localStorage.setItem(welcomeKey(reference), "1");
  } catch {
    // storage blocked: it stays dismissed until the page reloads
  }
}

/** Transaction status as clients read it. */
export const transactionStatusLabel = (status: string) =>
  status === "AwaitingTransfer" ? "Awaiting transfer" : status;

export async function bankTransferAvailable(): Promise<boolean> {
  try {
    const { data } = await api.get<{ available?: boolean }>(
      "/payment/transfer/availability",
    );
    return data?.available === true;
  } catch {
    return false;
  }
}

/**
 * Auth is cookie-based, so a plain link to the PDF would not carry the
 * session to the API origin. Fetch it through the client and save the blob.
 */
export async function downloadProforma(transfer: BankTransfer) {
  const response = await api.get<Blob>(
    `/payment/transfer/${encodeURIComponent(transfer.reference)}/proforma`,
    { responseType: "blob" },
  );
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Proforma-${transfer.code}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
