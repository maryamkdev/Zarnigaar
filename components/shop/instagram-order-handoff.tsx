"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { INSTAGRAM_DM_URL, INSTAGRAM_PROFILE_URL, INSTAGRAM_USERNAME } from "@/lib/instagram";

export function InstagramOrderHandoff({ message }: { message: string }) {
  const [copyError, setCopyError] = useState(false);
  const [copied, setCopied] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  async function copyAndOpen() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyError(false);
      setCopied(true);
      window.location.assign(INSTAGRAM_DM_URL);
    } catch {
      setCopyError(true);
      requestAnimationFrame(() => {
        messageRef.current?.focus();
        messageRef.current?.select();
      });
    }
  }

  return (
    <section className="mx-auto mt-8 max-w-2xl border border-ink bg-beige/30 p-6 sm:p-8" aria-labelledby="advance-payment-title">
      <h2 id="advance-payment-title" className="font-heading text-2xl">Complete your advance payment</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Your order is saved and awaiting payment. Copy your order details and open our Instagram chat,
        then paste the message and tap Send. We’ll reply with payment instructions.
      </p>
      <Button type="button" size="lg" className="mt-5 w-full rounded-none sm:w-auto" onClick={copyAndOpen}>
        Copy order &amp; open Instagram
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">
        Send to @{INSTAGRAM_USERNAME}. The message includes your contact details, delivery address and items.
        Payment stays pending until our team verifies it.
      </p>
      <p role="status" className="mt-3 text-sm" aria-live="polite">
        {copyError ? "Automatic copy is unavailable. Copy the selected message below, then open Instagram and paste it into our chat." : copied ? "Order details copied. Paste them into our Instagram chat and tap Send." : ""}
      </p>
      <details className="mt-4" open={copyError || undefined}>
        <summary className="cursor-pointer text-sm underline underline-offset-4">View or manually copy your order message</summary>
        <label htmlFor="instagram-order-message" className="sr-only">Order message for Instagram</label>
        <textarea ref={messageRef} id="instagram-order-message" readOnly value={message}
          className="mt-3 min-h-72 w-full resize-y border border-border bg-background p-3 text-sm" />
      </details>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Open Instagram chat</a>
        <a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Chat won’t open? Visit our profile and tap Message</a>
      </div>
    </section>
  );
}
