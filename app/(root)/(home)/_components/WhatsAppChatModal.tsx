"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { WHATSAPP_LINK } from "@/constants";
import { MessageCircle } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ChatContext {
  planName: string | null;
  trackName: string | null;
  trackColor: string | null;
  isBundle: boolean;
}

interface Template {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  message: string;
}

interface WhatsAppChatModalProps {
  open: boolean;
  onClose: () => void;
  context: ChatContext | null;
  userName?: string;
}

// ─── Template builders ────────────────────────────────────────────────────────

function buildPlanTemplates(
  planName: string,
  trackName: string,
  userName: string,
): Template[] {
  const isNamed = userName !== "[Your Name]";
  const greeting = isNamed
    ? `Hi Staxis team, my name is *${userName}*.`
    : "Hi Staxis team,";

  return [
    {
      id: "enquiry",
      icon: "💬",
      title: "General Enquiry",
      subtitle: "I'd like to learn more before deciding",
      message: `${greeting} I'm exploring the *${planName}* plan under your *${trackName}* service and would love to understand more about what's included, typical onboarding timelines, and what to expect in the first 30 days. Could someone walk me through it?`,
    },
    {
      id: "ready",
      icon: "🚀",
      title: "Ready to Get Started",
      subtitle: "I've reviewed the plan and want to proceed",
      message: `${greeting} I've reviewed the *${planName}* plan under *${trackName}* and I'm ready to move forward. Could we schedule a brief call to discuss the setup process and what I need to prepare on my end? I'd like to get started as soon as possible.`,
    },
    {
      id: "custom",
      icon: "🎯",
      title: "I Have Specific Requirements",
      subtitle: "The plan looks good but I need to discuss details",
      message: `${greeting} The *${planName}* plan under *${trackName}* looks like a strong fit for my business, but I have a few specific requirements I'd like to discuss before committing. Are you available for a brief conversation this week so I can share more context?`,
    },
  ];
}

function buildBundleTemplates(userName: string): Template[] {
  const isNamed = userName !== "[Your Name]";
  const greeting = isNamed
    ? `Hi Staxis team, my name is *${userName}*.`
    : "Hi Staxis team,";

  return [
    {
      id: "bundle-enquiry",
      icon: "📦",
      title: "Bundle Enquiry",
      subtitle: "I want to explore complete coverage",
      message: `${greeting} I'm interested in bundling your Web Care and IT Management services for complete coverage. Could you help me understand which bundle tier would best suit my business, and walk me through what's included across both services?`,
    },
    {
      id: "bundle-proposal",
      icon: "📄",
      title: "Request a Formal Proposal",
      subtitle: "I'm ready to receive a written proposal",
      message: `${greeting} I've reviewed your bundle pricing and I'd like to receive a formal proposal for the complete coverage package. My business needs both web management and IT support, and I'd like to understand the full scope, SLAs, and terms before signing on.`,
    },
    {
      id: "bundle-compare",
      icon: "⚖️",
      title: "Help Me Compare Options",
      subtitle: "Individual plans vs bundle — help me decide",
      message: `${greeting} I'm weighing your individual plans against the bundle option and trying to figure out which makes more sense for my situation. Could we have a 15-minute chat to help me make the right decision for my business size and budget?`,
    },
  ];
}

// ─── Component ────────────────────────────────────────────────────────────────

export const WhatsAppChatModal = ({
  open,
  onClose,
  context,
  userName,
}: WhatsAppChatModalProps) => {
  const displayName = userName?.trim() || "[Your Name]";
  const isBundle = context?.isBundle ?? false;

  const templates =
    isBundle || !context?.planName || !context?.trackName
      ? buildBundleTemplates(displayName)
      : buildPlanTemplates(context.planName, context.trackName, displayName);

  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? "");
  const [message, setMessage] = useState<string>(templates[0]?.message ?? "");

  // Reset to first template whenever context changes
  useEffect(() => {
    if (open) {
      setSelectedId(templates[0]?.id ?? "");
      setMessage(templates[0]?.message ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, context]);

  const selectTemplate = (t: Template) => {
    setSelectedId(t.id);
    setMessage(t.message);
  };

  const handleSend = () => {
    const phone = WHATSAPP_LINK.replace("https://wa.me/", "");
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg w-full gap-0 p-0 overflow-hidden max-h-[85vh] flex flex-col">
        {/* ── Header ── */}
        <div className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <DialogHeader className="space-y-1">
                <DialogTitle className="text-base font-bold leading-tight">
                  {isBundle
                    ? "Chat about our Bundle"
                    : context?.planName
                      ? `Chat about ${context.planName}`
                      : "Chat with Us"}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {isBundle
                    ? "Web Care + IT Management · Complete Coverage"
                    : context?.trackName
                      ? context.trackName
                      : "We typically reply within a few hours on business days"}
                </DialogDescription>
              </DialogHeader>

              {/* Track badge or Bundle badge */}
              <div className="mt-2">
                {isBundle ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1 text-[11px] font-bold tracking-wide uppercase">
                    Bundle
                  </span>
                ) : context?.trackColor ? (
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white"
                    style={{ backgroundColor: context.trackColor }}
                  >
                    {context.trackName}
                  </span>
                ) : null}
              </div>
            </div>

            {/* WhatsApp icon */}
            <div className="shrink-0 w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center shadow-sm">
              <MessageCircle className="h-5 w-5 text-white fill-white" />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1 min-h-0">
          {/* ── Template selector ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2.5">
              Choose your message tone
            </p>
            <div className="grid gap-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTemplate(t)}
                  className={cn(
                    "flex items-start gap-3 rounded-md border-2 px-4 py-3 text-left transition-all",
                    selectedId === t.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:border-primary/40 hover:bg-muted/30",
                  )}
                >
                  <span className="text-xl leading-none mt-0.5 shrink-0">
                    {t.icon}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "text-sm font-semibold leading-tight",
                        selectedId === t.id
                          ? "text-primary"
                          : "text-foreground",
                      )}
                    >
                      {t.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t.subtitle}
                    </p>
                  </div>
                  {selectedId === t.id && (
                    <div className="ml-auto shrink-0 w-4 h-4 rounded-full bg-primary flex items-center justify-center mt-0.5">
                      <svg
                        className="w-2.5 h-2.5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* ── Editable preview ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Your message — edit before sending
            </p>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="text-sm leading-relaxed resize-none"
              placeholder="Your message will appear here..."
            />
            <p className="text-[11px] text-muted-foreground mt-1.5">
              You can personalise this before opening WhatsApp.
            </p>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-4 border-t flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={!message.trim()}
            className="gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white"
          >
            <MessageCircle className="fill-white" />
            Open WhatsApp
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
