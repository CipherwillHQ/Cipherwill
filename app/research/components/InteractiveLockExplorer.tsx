/**
 * Interactive app-and-wallet checker with real ecosystem brand icons.
 * Lets desktop and mobile users tap Chrome/Banks, Apple/Gmail, Bitcoin/ETH, or Cipherwill and toggle Today vs. 30-Year horizons.
 * Does NOT own raw target datasets, icon mappings, or global page layout.
 */

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TbClock, TbShieldLock } from "react-icons/tb";
import { APP_TARGETS, AppTargetId, SecrecyHorizon } from "../data/rsaInteractiveData";
import AppTargetIcon, { APP_TONE_THEME } from "./AppTargetIcon";

export default function InteractiveLockExplorer() {
  const [selectedId, setSelectedId] = useState<AppTargetId>("banks-https");
  const [horizon, setHorizon] = useState<SecrecyHorizon>("today");

  const active = APP_TARGETS.find((item) => item.id === selectedId) ?? APP_TARGETS[2];
  const theme = APP_TONE_THEME[active.tone];
  const verdict = horizon === "today" ? active.todayVerdict : active.thirtyYrVerdict;
  const detail = horizon === "today" ? active.todayDetail : active.thirtyYrDetail;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-blue-600">
            Interactive Check · Tap What You Use
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 mt-1">
            Is Your App or Wallet Actually at Risk?
          </h2>
        </div>

        <div className="inline-flex self-start bg-slate-100 p-1 rounded-full border border-slate-200">
          <button
            type="button"
            onClick={() => setHorizon("today")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              horizon === "today"
                ? "bg-white text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <TbClock className="w-3.5 h-3.5" />
            <span>Right Now</span>
          </button>
          <button
            type="button"
            onClick={() => setHorizon("30yr")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              horizon === "30yr"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <TbShieldLock className="w-3.5 h-3.5" />
            <span>30 Years From Now</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {APP_TARGETS.map((item) => {
          const isSelected = item.id === selectedId;
          const itemTheme = APP_TONE_THEME[item.tone];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 min-h-[116px] ${
                isSelected
                  ? `${itemTheme.activeRing} shadow-sm`
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <AppTargetIcon id={item.id} />
                <span className="font-mono text-[10px] font-bold text-slate-400">
                  {item.techTag}
                </span>
              </div>

              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                  {item.title}
                </div>
                <div className={`font-mono text-sm font-extrabold mt-1 ${itemTheme.stat}`}>
                  {item.timeScale}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${active.id}-${horizon}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
          className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-4 flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <AppTargetIcon id={active.id} />
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${theme.pill}`}>
                {active.badge}
              </span>
            </div>
            <div className={`text-3xl sm:text-4xl font-black tracking-tight ${theme.stat}`}>
              {active.timeScale}
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${theme.bar}`}
                style={{ width: `${active.barPct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              Relative crack time if 1991 puzzle = 1 sec
            </span>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {active.examples} · {horizon === "today" ? "Today's Verdict" : "30-Year Horizon"}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 leading-snug">
              {verdict}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {detail}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
