import { fetchData, updateData, deleteData } from "./api";

// ── Types ─────────────────────────────────────────────────────────────────────

export type NotificationType =
    | "ACCOUNT_CREATED"
    | "EMAIL_VERIFIED"
    | "PASSWORD_RESET_REQUESTED"
    | "PASSWORD_RESET_COMPLETED"
    | "ONBOARDING_COMPLETED"
    | "PLAN_SUBSCRIBED"
    | "TRIAL_STARTED"
    | "TRIAL_ENDED"
    | "PAYMENT_SUCCESSFUL"
    | "SUBSCRIPTION_CANCELLED"
    | "SUBSCRIPTION_PAST_DUE"
    | "ORDER_PAID"
    | "TICKET_CREATED"
    | "TICKET_STATUS_CHANGED"
    | "TICKET_MESSAGE_RECEIVED"
    | "TICKET_ASSIGNED"
    | "ADDED_TO_COMPANY"
    | "COMPANY_MANAGER_ASSIGNED"
    | "AUDIT_SUBMITTED"
    | "AUDIT_RECOMMENDATIONS_READY";

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    isRead: boolean;
    readAt: string | null;
    metadata: Record<string, unknown> | null;
    userId: string | null;
    companyId: string | null;
    recipientType: "USER" | "ADMIN";
    createdAt: string;
}

interface TicketNotificationMetadata {
    ticketId?: string;
}

export interface PaginatedNotifications {
    items: Notification[];
    total: number;
    page: number;
    limit: number;
}

export interface GetNotificationsQuery {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
}

// ── Config map ────────────────────────────────────────────────────────────────
// Type alias avoids the multi-line generic parsing issue
type NotificationConfigEntry = { icon: string; color: string; label: string };
type NotificationConfigMap = { [K in NotificationType]: NotificationConfigEntry };

export const NOTIFICATION_CONFIG: NotificationConfigMap = {
    ACCOUNT_CREATED: { icon: "👋", color: "blue", label: "Account" },
    EMAIL_VERIFIED: { icon: "✅", color: "green", label: "Account" },
    PASSWORD_RESET_REQUESTED: { icon: "🔑", color: "yellow", label: "Security" },
    PASSWORD_RESET_COMPLETED: { icon: "🔒", color: "green", label: "Security" },
    ONBOARDING_COMPLETED: { icon: "🎉", color: "purple", label: "Account" },
    PLAN_SUBSCRIBED: { icon: "📦", color: "green", label: "Billing" },
    TRIAL_STARTED: { icon: "🚀", color: "blue", label: "Billing" },
    TRIAL_ENDED: { icon: "⏰", color: "orange", label: "Billing" },
    PAYMENT_SUCCESSFUL: { icon: "💳", color: "green", label: "Billing" },
    SUBSCRIPTION_CANCELLED: { icon: "❌", color: "red", label: "Billing" },
    SUBSCRIPTION_PAST_DUE: { icon: "⚠️", color: "red", label: "Billing" },
    ORDER_PAID: { icon: "🧾", color: "green", label: "On-Demand" },
    TICKET_CREATED: { icon: "🎫", color: "blue", label: "Support" },
    TICKET_STATUS_CHANGED: { icon: "🔄", color: "yellow", label: "Support" },
    TICKET_MESSAGE_RECEIVED: { icon: "💬", color: "blue", label: "Support" },
    TICKET_ASSIGNED: { icon: "👤", color: "purple", label: "Support" },
    ADDED_TO_COMPANY: { icon: "🏢", color: "blue", label: "Company" },
    COMPANY_MANAGER_ASSIGNED: { icon: "👔", color: "purple", label: "Company" },
    AUDIT_SUBMITTED: { icon: "📋", color: "blue", label: "Audit" },
    AUDIT_RECOMMENDATIONS_READY: { icon: "📊", color: "green", label: "Audit" },
};

// ── Deep-link helper ──────────────────────────────────────────────────────────

function getTicketId(metadata: Notification["metadata"]): string | null {
    if (!metadata || typeof metadata !== "object") return null;

    const maybeTicketId = (metadata as TicketNotificationMetadata).ticketId;
    return typeof maybeTicketId === "string" && maybeTicketId.length > 0
        ? maybeTicketId
        : null;
}

function getStringField(
    metadata: Notification["metadata"],
    key: string,
): string | null {
    if (!metadata || typeof metadata !== "object") return null;
    const val = (metadata as Record<string, unknown>)[key];
    return typeof val === "string" && val.length > 0 ? val : null;
}

export function getNotificationLink(notification: Notification): string | null {
    const ticketId = getTicketId(notification.metadata);
    switch (notification.type) {
        case "TICKET_CREATED":
        case "TICKET_STATUS_CHANGED":
        case "TICKET_MESSAGE_RECEIVED":
        case "TICKET_ASSIGNED":
            if (!ticketId) return null;
            return notification.recipientType === "ADMIN"
                ? `/a/tickets/${ticketId}`
                : `/support/${ticketId}`;
        case "PAYMENT_SUCCESSFUL":
        case "PLAN_SUBSCRIBED":
        case "TRIAL_ENDED":
        case "SUBSCRIPTION_CANCELLED":
        case "SUBSCRIPTION_PAST_DUE":
            return "/billing";
        case "ORDER_PAID": {
            // Same event, two audiences: admins land on the fulfilment page,
            // buyers on their own order/request detail.
            const orderId = getStringField(notification.metadata, "orderId");
            const requestId = getStringField(notification.metadata, "requestId");
            if (notification.recipientType === "ADMIN") {
                if (orderId) return `/a/orders/${orderId}`;
                if (requestId) return `/a/requests/${requestId}`;
                return null;
            }
            if (orderId) return `/services/orders/${orderId}`;
            if (requestId) return `/services/${requestId}`;
            return "/services";
        }
        default:
            return null;
    }
}

// ── API functions ─────────────────────────────────────────────────────────────

export function getNotifications(query: GetNotificationsQuery = {}): Promise<PaginatedNotifications> {
    const params = new URLSearchParams();
    if (query.page) params.set("page", String(query.page));
    if (query.limit) params.set("limit", String(query.limit));
    if (query.unreadOnly) params.set("unreadOnly", "true");
    const qs = params.toString();
    return fetchData<PaginatedNotifications>(`/notifications${qs ? `?${qs}` : ""}`);
}

export function getUnreadCount(): Promise<number> {
    return fetchData<number>("/notifications/unread-count");
}

export function markOneRead(id: string): Promise<void> {
    return updateData<void>(`/notifications/${id}/read`, {});
}

export function markAllRead(): Promise<void> {
    return updateData<void>("/notifications/read-all", {});
}

// deleteData imported at the top — no require() needed
export function deleteNotification(id: string): Promise<void> {
    return deleteData<void>(`/notifications/${id}`);
}
