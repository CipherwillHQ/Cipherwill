/**
 * Hero component for the public landing page.
 * Renders the core headline, copy, and CTA links as plain server markup.
 * It does not animate the LCP headline or load client-side motion code.
 */

import Link from "next/link";
import { TbShieldCheck } from "react-icons/tb";

export default function Hero() {
  return (
    <div className="relative w-full flex flex-col items-center justify-center bg-cream px-4 sm:px-6 lg:px-8 pt-32 pb-16 md:pt-44 md:pb-20 overflow-hidden select-none">

      {/* Main Content Area */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center space-y-10">

        {/* Trust Badge / Pill */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-sage/10 border border-sage/20 text-sageDeep font-gilroy font-semibold text-xs tracking-wider uppercase"
        >
          <TbShieldCheck className="w-4 h-4" />
          <span>End-to-End Encrypted Dead {"Man's"} Switch</span>
        </div>

        {/* Main Editorial Headline */}
        <h1
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-tight tracking-tight font-gilroy font-black text-forest max-w-5xl w-full"
        >
          Your life is digital.<br />Why your will is still on paper?
        </h1>

        {/* Calming Body Copy / Description */}
        <p
          className="text-lg md:text-xl max-w-3xl text-forest/80 font-gilroy font-medium leading-relaxed"
        >
          Securely pass down your crypto, code, cloud storage, and digital legacy to the people who matter. No 2FA lockouts. No lost assets.
        </p>

        {/* Action CTAs / Buttons */}
        <div
          className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto"
        >
          <div className="w-full sm:w-auto">
            <Link
              href="/app"
              prefetch={false}
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-white font-gilroy font-semibold text-base transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:bg-primary-800 shadow-level-1"
            >
              <span>Get Started →</span>
            </Link>
          </div>

          <div className="w-full sm:w-auto">
            <Link
              href="/how-it-works"
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-transparent border border-forest/20 text-forest font-gilroy font-semibold text-base transition-colors hover:bg-forest/5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              <span>Learn How it Works</span>
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
}
