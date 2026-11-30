/**
 * Brand icon and tone-palette helper for interactive app/wallet target cards.
 * Maps each target ID to recognizable ecosystem icons (Anthropic, Chrome, Apple, Gmail, Bitcoin, Cipherwill).
 * Does NOT own interactive selection state or layout containers.
 */

import Image from "next/image";
import {
  SiAnthropic,
  SiApple,
  SiBitcoin,
  SiEthereum,
  SiGmail,
  SiGooglechrome,
} from "react-icons/si";
import { TbBuildingBank, TbKey } from "react-icons/tb";
import cipherwillMark from "@/assets/logo-black.png";
import { AppTargetId, AppTargetSpec } from "../data/rsaInteractiveData";

export const APP_TONE_THEME: Record<
  AppTargetSpec["tone"],
  { pill: string; bar: string; activeRing: string; stat: string }
> = {
  cracked: {
    pill: "bg-rose-100 text-rose-700",
    bar: "bg-rose-500",
    activeRing: "border-rose-500 bg-rose-50/40",
    stat: "text-rose-600",
  },
  warn: {
    pill: "bg-amber-100 text-amber-800",
    bar: "bg-amber-500",
    activeRing: "border-amber-500 bg-amber-50/40",
    stat: "text-amber-700",
  },
  safe: {
    pill: "bg-emerald-100 text-emerald-700",
    bar: "bg-emerald-500",
    activeRing: "border-emerald-500 bg-emerald-50/40",
    stat: "text-emerald-600",
  },
  fortress: {
    pill: "bg-blue-100 text-blue-700",
    bar: "bg-blue-600",
    activeRing: "border-blue-600 bg-blue-50/40",
    stat: "text-blue-600",
  },
};

export default function AppTargetIcon({ id }: { id: AppTargetId }) {
  switch (id) {
    case "puzzle-1991":
      return <SiAnthropic className="w-5 h-5 text-rose-600" />;
    case "legacy-1990s":
      return <TbKey className="w-5 h-5 text-amber-600" />;
    case "banks-https":
      return (
        <span className="inline-flex items-center gap-1.5">
          <SiGooglechrome className="w-5 h-5 text-emerald-600" />
          <TbBuildingBank className="w-5 h-5 text-slate-700" />
        </span>
      );
    case "apple-gmail":
      return (
        <span className="inline-flex items-center gap-1.5">
          <SiApple className="w-5 h-5 text-slate-900" />
          <SiGmail className="w-4 h-4 text-rose-500" />
        </span>
      );
    case "bitcoin-crypto":
      return (
        <span className="inline-flex items-center gap-1.5">
          <SiBitcoin className="w-5 h-5 text-amber-500" />
          <SiEthereum className="w-5 h-5 text-indigo-600" />
        </span>
      );
    case "cipherwill-vault":
      return (
        <Image
          src={cipherwillMark}
          alt="Cipherwill"
          width={20}
          height={20}
          className="w-5 h-5 object-contain"
        />
      );
  }
}
