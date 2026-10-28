"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";

type State = "checking" | "done" | "failed";

// The page behind the link in the "Verify your email" message. It asks the API to confirm the
// address once, then tells the person to go back and open Domains and hosting again.
export function StaxisVerifyEmail({ token }: { token?: string }) {
  const [state, setState] = useState<State>(token ? "checking" : "failed");
  const [message, setMessage] = useState(
    "This link is incomplete. Open the link from your email again.",
  );

  useEffect(() => {
    if (!token) return;
    let alive = true;
    api
      .post("/auth/verify-email", { token })
      .then(() => alive && setState("done"))
      .catch((err) => {
        if (!alive) return;
        const text = err?.response?.data?.message;
        setMessage(
          typeof text === "string"
            ? text
            : "We could not verify this link. Please try again.",
        );
        setState("failed");
      });
    return () => {
      alive = false;
    };
  }, [token]);

  if (state === "checking") {
    return <p role="status">Checking your link…</p>;
  }
  if (state === "done") {
    return (
      <div role="status">
        <p>Your email is verified.</p>
        <p>
          <Link href="/dashboard">Go to your dashboard</Link>, then open Domains
          and hosting again.
        </p>
      </div>
    );
  }
  return (
    <div role="alert">
      <p>{message}</p>
      <p>
        Signed in already? Open Domains and hosting and choose{" "}
        <b>Send verification email</b> to get a new link.
      </p>
      <p>
        <Link href="/auth">Sign in</Link>
      </p>
    </div>
  );
}
