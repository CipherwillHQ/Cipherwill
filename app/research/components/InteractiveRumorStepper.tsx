/**
 * Clean, plain-English 3-step rumor breakdown explaining how the November 2026 panic started.
 * Covers Anthropic's RSA-896 test, Scott Aaronson's blog comment, and Elon Musk's viral reply on X.
 * Does NOT own raw timeline strings or global page layout.
 */

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SiAnthropic, SiX } from "react-icons/si";
import { TbCheck, TbMessageCircle } from "react-icons/tb";
import { PANIC_TIMELINE, PanicStep } from "../data/rsaInteractiveData";

function renderStepIcon(source: PanicStep["source"]) {
  if (source === "puzzle") return <SiAnthropic className="w-4 h-4 text-blue-600" />;
  if (source === "blog") return <TbMessageCircle className="w-5 h-5 text-amber-600" />;
  return <SiX className="w-4 h-4 text-slate-900" />;
}

export default function InteractiveRumorStepper() {
  const [activeId, setActiveId] = useState<string>(PANIC_TIMELINE[2].id);
  const current = PANIC_TIMELINE.find((step) => step.id === activeId) ?? PANIC_TIMELINE[2];

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-rose-600">
          Rumor Debunked · How It Started
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
          How a 1991 Math Puzzle + One Reply on X Sparked Global Panic
        </h2>
        <p className="text-sm sm:text-base text-slate-600">
          Rumor debunked: no AI lab has broken modern encryption. Click each step to see how the rumor spread.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
