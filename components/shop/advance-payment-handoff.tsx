"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ADVANCE_PAYMENT_CHANNELS, type AdvancePaymentChannel } from "@/lib/social-ordering";

export function AdvancePaymentHandoff({ message }: { message: string }) {
  const [copyError, setCopyError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<AdvancePaymentChannel | null>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  async function copyAndOpen(channel: AdvancePaymentChannel) {
    setSelectedChannel(channel);
    try {
      await navigator.clipboard.writeText(message);
      setCopyError(false);
      setCopied(true);
      window.location.assign(channel.chatUrl);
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
        Your order is saved and awaiting payment. Choose Instagram or Facebook to copy your order details and open our chat,
        then paste the message and tap Send. We’ll reply with payment instructions.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {ADVANCE_PAYMENT_CHANNELS.map(channel => (
          <Button key={channel.id} type="button" size="lg" className="w-full min-w-0 rounded-none px-3" onClick={() => copyAndOpen(channel)}>
            Copy order &amp; open {channel.label}
          </Button>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Send to {ADVANCE_PAYMENT_CHANNELS[0].recipient} on Instagram or {ADVANCE_PAYMENT_CHANNELS[1].recipient}. The message includes your contact details, delivery address and items.
        Payment stays pending until our team verifies it.
      </p>
      <p role="status" className="mt-3 text-sm" aria-live="polite">
        {copyError ? `Automatic copy is unavailable. Copy the selected message below, then open ${selectedChannel?.label} and paste it into our chat.` : copied ? `Order details copied. Paste them into our ${selectedChannel?.label} chat and tap Send.` : ""}
      </p>
      <details className="mt-4" open={copyError || undefined}>
        <summary className="cursor-pointer text-sm underline underline-offset-4">View or manually copy your order message</summary>
        <label htmlFor="advance-order-message" className="sr-only">Order message for Instagram or Facebook</label>
        <textarea ref={messageRef} id="advance-order-message" readOnly value={message}
          className="mt-3 min-h-72 w-full resize-y border border-border bg-background p-3 text-sm" />
      </details>
      <div className="mt-4 space-y-3 text-sm">
        {ADVANCE_PAYMENT_CHANNELS.map(channel => (
          <div key={channel.id} className="flex flex-wrap gap-x-5 gap-y-2">
            <a href={channel.chatUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Open {channel.label} chat</a>
            <a href={channel.profileUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Visit our {channel.label} page and tap Message</a>
          </div>
        ))}
      </div>
    </section>
  );
}
