/**
 * Editorial "Why Choose Cipherwill" spotlight section with custom 30-year dome illustration.
 * Pairs Cipherwill's logo, 3 benefit rows, and direct /app CTA in a pure-white responsive split layout.
 * Does NOT own cryptographic checker logic or site footer navigation.
 */

import Image from "next/image";
import Link from "next/link";
import { TbArrowRight, TbClockCheck, TbEyeOff, TbLock } from "react-icons/tb";
import cipherwillBrandLogo from "@/assets/name-logo-black.png";

const REASONS = [
  {
    icon: TbLock,
    title: "Locked with AES-256, not old RSA",
    note: "Immune to factoring headlines and built to hold up for 30+ years.",
  },
  {
    icon: TbEyeOff,
    title: "Zero-knowledge inside your browser",
    note: "Your crypto seeds and logins are encrypted before leaving your device.",
  },
  {
    icon: TbClockCheck,
    title: "Delivered automatically when it counts",
    note: "Miss your check-ins and Cipherwill unlocks access for your chosen family.",
  },
];

export default function WhyCipherwillCta() {
  return (
    <section
      id="why-cipherwill"
      className="border-t border-slate-200 pt-12 sm:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
    >
      <div className="lg:col-span-5 flex justify-center">
        <Image
          src="/research/five-min-vs-thirty-yr.png"
          alt="30-year digital legacy vault protected under an editorial shield dome"
          width={520}
          height={520}
          className="w-full max-w-sm lg:max-w-full h-auto object-contain"
        />
      </div>

      <div className="lg:col-span-7 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Image
            src={cipherwillBrandLogo}
            alt="Cipherwill"
            width={150}
            height={36}
            className="h-7 w-auto object-contain self-start"
          />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-blue-600">
            Why Choose Cipherwill
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Your bank login needs 5 minutes of safety. Your family&apos;s inheritance needs 30 years.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
            Most people lose crypto and digital accounts because seed phrases vanish or cloud notes get hacked. Cipherwill keeps your legacy safe with AES-256 and hands it over automatically.
          </p>
        </div>

        <div className="flex flex-col gap-3.5">
          {REASONS.map((reason) => {
            const Icon = reason.icon;
            return (
              <div key={reason.title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {reason.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">{reason.note}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/app"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-all active:scale-[0.98]"
          >
            <span>Protect Your Legacy Free</span>
            <TbArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-bold transition-all"
          >
            <span>See How It Works</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
