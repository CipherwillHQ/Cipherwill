// Displays the donor's custom message left for the beneficiary.
// Owns safe text rendering and preserved line breaks inside the executor overview.
// Does not fetch data or edit the donor's message.

"use client";

import { TbMessageHeart } from "react-icons/tb";

export default function ExecutorCustomMessage({
  message,
}: {
  message?: string | null;
}) {
  const trimmed = message?.trim();
  if (!trimmed) return null;

  return (
    <section
      aria-label="Custom message from donor"
      className="rounded-2xl border border-clay/25 bg-clay/10 p-5 sm:p-6"
    >
      <div className="flex items-center gap-2.5 text-sm font-semibold">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-clay/20 text-clay">
          <TbMessageHeart size={18} />
        </span>
        <h2>Custom message for you</h2>
      </div>
      <p
        data-cy="executor-custom-message"
        className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed select-text text-neutral-800 dark:text-neutral-200"
      >
        {message}
      </p>
    </section>
  );
}
