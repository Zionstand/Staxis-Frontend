"use client";

import { useEffect, useState } from "react";
import { WHATSAPP_LINK } from "@/constants";
import "./whatsapp-modal.css";

export interface ChatContext {
  planName: string | null;
  trackName: string | null;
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
}

function buildPlanTemplates(planName: string, trackName: string): Template[] {
  return [
    {
      id: "enquiry",
      icon: "💬",
      title: "General enquiry",
      subtitle: "I'd like to learn more before deciding",
      message: `Hi STAXIS team, I'm exploring the *${planName}* plan under your *${trackName}* service and would love to understand more about what's included, typical onboarding timelines, and what to expect in the first 30 days. Could someone walk me through it?`,
    },
    {
      id: "ready",
      icon: "🚀",
      title: "Ready to get started",
      subtitle: "I've reviewed the plan and want to proceed",
      message: `Hi STAXIS team, I've reviewed the *${planName}* plan under *${trackName}* and I'm ready to move forward. Could we schedule a brief call to discuss the setup process and what I need to prepare on my end? I'd like to get started as soon as possible.`,
    },
    {
      id: "custom",
      icon: "🎯",
      title: "I have specific requirements",
      subtitle: "The plan looks good but I need to discuss details",
      message: `Hi STAXIS team, the *${planName}* plan under *${trackName}* looks like a strong fit for my business, but I have a few specific requirements I'd like to discuss before committing. Are you available for a brief conversation this week so I can share more context?`,
    },
  ];
}

function buildBundleTemplates(): Template[] {
  return [
    {
      id: "bundle-enquiry",
      icon: "📦",
      title: "Bundle enquiry",
      subtitle: "I want to explore complete coverage",
      message: `Hi STAXIS team, I'm interested in bundling your services for complete coverage. Could you help me understand which bundle tier would best suit my business, and walk me through what's included?`,
    },
    {
      id: "bundle-proposal",
      icon: "📄",
      title: "Request a formal proposal",
      subtitle: "I'm ready to receive a written proposal",
      message: `Hi STAXIS team, I've reviewed your bundle pricing and I'd like to receive a formal proposal for the complete coverage package. I'd like to understand the full scope, SLAs, and terms before signing on.`,
    },
    {
      id: "bundle-compare",
      icon: "⚖️",
      title: "Help me compare options",
      subtitle: "Individual plans vs bundle — help me decide",
      message: `Hi STAXIS team, I'm weighing your individual plans against the bundle option and trying to figure out which makes more sense for my situation. Could we have a short chat to help me make the right decision for my business size and budget?`,
    },
  ];
}

export function WhatsAppChatModal({ open, onClose, context }: WhatsAppChatModalProps) {
  const isBundle = context?.isBundle ?? false;
  const templates =
    isBundle || !context?.planName || !context?.trackName
      ? buildBundleTemplates()
      : buildPlanTemplates(context.planName, context.trackName);

  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? "");
  const [message, setMessage] = useState<string>(templates[0]?.message ?? "");

  useEffect(() => {
    if (open) {
      const t =
        isBundle || !context?.planName || !context?.trackName
          ? buildBundleTemplates()
          : buildPlanTemplates(context.planName, context.trackName);
      setSelectedId(t[0]?.id ?? "");
      setMessage(t[0]?.message ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, context]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const selectTemplate = (t: Template) => {
    setSelectedId(t.id);
    setMessage(t.message);
  };

  const handleSend = () => {
    const phone = WHATSAPP_LINK.replace("https://wa.me/", "");
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    onClose();
  };

  return (
    <div className="wam-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="wam-card" role="dialog" aria-modal="true" aria-label="Chat with STAXIS on WhatsApp">
        <div className="wam-head">
          <div className="wam-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 2a10 10 0 0 0-8.6 15.03L2 22l5.1-1.34A10 10 0 1 0 12 2Zm0 18.15a8.1 8.1 0 0 1-4.14-1.13l-.3-.18-3.03.8.81-2.95-.2-.3A8.15 8.15 0 1 1 12 20.15Zm4.47-6.1c-.24-.12-1.44-.71-1.67-.79-.22-.08-.38-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="wam-head-text">
            <h3>
              {isBundle
                ? "Chat about our bundle"
                : context?.planName
                  ? `Chat about ${context.planName}`
                  : "Chat with us"}
            </h3>
            <p>
              {isBundle
                ? "Complete coverage across all four tracks"
                : context?.trackName ?? "We typically reply within a few hours, business days"}
            </p>
          </div>
          <button type="button" className="wam-close" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="wam-body">
          <div className="wam-section-label">Choose your message</div>
          <div className="wam-templates">
            {templates.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`wam-template${selectedId === t.id ? " active" : ""}`}
                onClick={() => selectTemplate(t)}
              >
                <span className="wam-template-icon">{t.icon}</span>
                <span className="wam-template-text">
                  <span className="wam-template-title">{t.title}</span>
                  <span className="wam-template-sub">{t.subtitle}</span>
                </span>
                {selectedId === t.id && (
                  <svg className="wam-template-check" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M5 10l3.5 3.5L15 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>

          <div className="wam-section-label">Your message — edit before sending</div>
          <textarea
            className="wam-textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            placeholder="Your message will appear here..."
          />
        </div>

        <div className="wam-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSend} disabled={!message.trim()}>
            Open WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
