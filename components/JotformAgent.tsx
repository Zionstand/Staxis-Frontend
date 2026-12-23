"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// The Jotform support chat. Its script comes from a US company and sets its own cookies, so it
// is not loaded until the visitor turns chat on. The choice is remembered in this browser only.
const AGENT_SRC =
  "https://cdn.jotfor.ms/agent/embedjs/019aacf3345079379037295422ca8896025f/embed.js";
const KEY = "staxis-chat-consent";

const read = () => {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const write = (v: "yes" | "no") => {
  try {
    window.localStorage.setItem(KEY, v);
  } catch {
    /* private mode: the choice just lasts for this visit */
  }
};

function loadAgent() {
  if (document.querySelector(`script[src="${AGENT_SRC}"]`)) return;
  const s = document.createElement("script");
  s.src = AGENT_SRC;
  s.async = true;
  document.body.appendChild(s);
}

export function JotformAgent() {
  const pathname = usePathname();
  const isCheckout =
    Boolean(pathname?.startsWith("/checkout")) ||
    Boolean(pathname?.startsWith("/on-demand/checkout"));
  const [choice, setChoice] = useState<"yes" | "no" | "unset" | null>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (isCheckout) return;
    const saved = read();
    const c = saved === "yes" ? "yes" : saved === "no" ? "no" : "unset";
    setChoice(c);
    if (c === "yes") loadAgent();
  }, [isCheckout]);

  if (isCheckout || choice === null || choice === "yes") return null;

  const enable = () => {
    write("yes");
    setChoice("yes");
    setAsking(false);
    loadAgent();
  };
  const decline = () => {
    write("no");
    setAsking(false);
    setChoice("no");
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-xs text-sm">
      {asking ? (
        <div
          role="dialog"
          aria-label="Turn on chat"
          className="rounded-lg border bg-white p-4 shadow-lg text-neutral-900"
        >
          <p className="font-medium">Turn on chat?</p>
          <p className="mt-1 text-neutral-600">
            Chat is run by Jotform in the USA. Turning it on loads their script,
            which may set cookies and process what you type. See our{" "}
            <Link href="/privacy" className="underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={enable}
              className="rounded-md bg-neutral-900 px-3 py-1.5 text-white"
            >
              Turn on chat
            </button>
            <button
              type="button"
              onClick={decline}
              className="rounded-md border px-3 py-1.5"
            >
              Not now
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="rounded-full bg-neutral-900 px-4 py-2 text-white shadow-lg"
        >
          Chat with us
        </button>
      )}
    </div>
  );
}
