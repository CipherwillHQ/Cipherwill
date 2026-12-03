/**
 * Clean, plain-English 5-step rumor breakdown including Anthropic's Dec 1 reveal and Dec 2 PQC joint statements.
 * Covers RSA-896, Scott Aaronson's blog comment, Elon Musk's X reply, Dec 1 lattice papers, and Dec 2 industry/US statements.
 * Does NOT own raw timeline strings or global page layout.
 */

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SiAnthropic, SiX } from "react-icons/si";
import { TbCheck, TbFileCheck, TbMessageCircle, TbShieldCheck } from "react-icons/tb";
import { PANIC_TIMELINE, PanicStep } from "../data/rsaInteractiveData";

function renderStepIcon(source: PanicStep["source"]) {
  if (source === "puzzle") return <SiAnthropic className="w-4 h-4 text-blue-600" />;
  if (source === "blog") return <TbMessageCircle className="w-5 h-5 text-amber-600" />;
  if (source === "elon") return <SiX className="w-4 h-4 text-slate-900" />;
  if (source === "dec1") return <TbFileCheck className="w-5 h-5 text-emerald-600" />;
  return <TbShieldCheck className="w-5 h-5 text-blue-600" />;
}

export default function InteractiveRumorStepper() {
  const [activeId, setActiveId] = useState<string>(PANIC_TIMELINE[4].id);
  const current = PANIC_TIMELINE.find((step) => step.id === activeId) ?? PANIC_TIMELINE[4];

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-rose-600">
          Rumor Debunked · Dec 2 Joint PQC Statement
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
          How the Rumor Started - And What Anthropic Actually Published
        </h2>
        <p className="text-sm sm:text-base text-slate-600">
          Rumor debunked: on Dec 1 Anthropic released the real lattice papers, and on Dec 2 eight tech giants plus ONCD, NSA, and CISA confirmed no immediate threat to today&apos;s encryption while urging faster NIST post-quantum migration.
        </p>
      </div>

      {/* Dec 2 Official Update Box */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Dec 2 Update · Anthropic, 7 Tech Giants &amp; US Cyber Agencies
          </span>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
            Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, and Oracle joined ONCD, NSA, and CISA to confirm recent AI math breakthroughs pose no immediate, widespread threat to deployed encryption - while urging organizations to accelerate migration to NIST post-quantum (PQC) standards.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href="https://www.anthropic.com/news/joint-statement-post-quantum-cryptography"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-full bg-slate-900 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
          >
            Anthropic Joint Statement
          </a>
          <a
            href="https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-full bg-white border border-emerald-300 text-xs font-bold text-emerald-800 hover:bg-emerald-100/60 transition-colors"
          >
            CISA / NSA Statement
          </a>
          <a
            href="https://cirg.org/statements/1/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            CIRG #1
          </a>
          <a
            href="https://github.com/anthropics/formal-math/tree/main/lattices"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            GitHub Papers
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {PANIC_TIMELINE.map((step) => {
          const isActive = step.id === activeId;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveId(step.id)}
              className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex items-center gap-3 ${
                isActive
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive ? "bg-white" : "bg-slate-100"
                }`}
              >
                {renderStepIcon(step.source)}
              </div>
              <div>
                <div
                  className={`font-mono text-[10px] font-bold uppercase ${
                    isActive ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {step.month}
                </div>
                <div className="text-sm font-bold leading-snug mt-0.5">
                  {step.title}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.15 }}
          className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-blue-600">
              {current.month}
            </span>
            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
              {current.tag}
            </span>
          </div>

          <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
            {current.summary}
          </p>

          <div className="pt-2 border-t border-slate-200 flex items-start gap-2 text-xs sm:text-sm font-bold text-emerald-700">
            <TbCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{current.takeaway}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
