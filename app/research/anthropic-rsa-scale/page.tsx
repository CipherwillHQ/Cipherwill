/**
 * Interactive pure-white visual guide page (/research/anthropic-rsa-scale).
 * Uses Space Grotesk + JetBrains Mono typography, custom editorial illustrations, and brand icons.
 * Does NOT own raw app presets or slide-deck wrapper chrome.
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { SiAnthropic, SiBitcoin, SiGooglechrome } from "react-icons/si";
import { TbChevronLeft, TbExternalLink } from "react-icons/tb";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothPageScroll from "@/components/animated/SmoothPageScroll";
import { FULL_HOSTNAME } from "@/common/constant";
import formatEditorialDate from "@/common/time/formatEditorialDate";
import { anthropicRsaScale2026 } from "../data/anthropic-rsa-scale-2026";
import InteractiveLockExplorer from "../components/InteractiveLockExplorer";
import InteractiveRumorStepper from "../components/InteractiveRumorStepper";
import WhyCipherwillCta from "../components/WhyCipherwillCta";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

const piece = anthropicRsaScale2026;
const canonicalPath = `/research/${piece.slug}`;
const url = `${FULL_HOSTNAME}${canonicalPath}`;

export const metadata: Metadata = {
  title: "Did Anthropic Break Internet Encryption? (Interactive Guide) | Cipherwill",
  description:
    "No. Anthropic solved a 1991 puzzle, not your bank, HTTPS, or Bitcoin. Tap your apps to see the real scale and why 30-year secrets need AES-256.",
  keywords: piece.keywords,
  alternates: { canonical: canonicalPath },
  openGraph: {
    type: "article",
    title: "Did Anthropic Break Internet Encryption? (Interactive Guide) | Cipherwill",
    description:
      "Anthropic solved a 1991 puzzle, not your bank or Bitcoin. Interactive check for Chrome, Apple, Bitcoin, and Cipherwill.",
    url,
    publishedTime: piece.publishedAt,
    modifiedTime: piece.updatedAt,
    images: ["/research/rsa-puzzle-vs-vault.png"],
  },
};

export default function AnthropicRsaScalePage() {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Did Anthropic Break Internet Encryption?",
    description: piece.metaDescription,
    datePublished: piece.publishedAt,
    dateModified: piece.updatedAt,
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: "Cipherwill Research", url: FULL_HOSTNAME },
    publisher: { "@type": "Organization", name: "Cipherwill", url: FULL_HOSTNAME },
  };

  return (
    <div
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} w-full bg-white min-h-screen flex flex-col justify-between text-slate-950 antialiased`}
      style={{ fontFamily: "var(--font-space-grotesk), sans-serif" }}
    >
      <SmoothPageScroll />
      <Header />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <main className="w-full flex-grow pt-24 pb-16 sm:pt-32 sm:pb-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-14 sm:gap-20">
          {/* Editorial Hero Split */}
          <section className="flex flex-col gap-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/research"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-950 transition-colors group"
              >
                <TbChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>Cipherwill Research</span>
              </Link>
              <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                Rumor Debunked · RSA-2048 &amp; Bitcoin Are Safe
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6 flex flex-col gap-5">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.03] text-slate-950">
                  Did Anthropic Break Internet Encryption?
                </h1>
                <p className="text-base sm:text-xl text-slate-600 leading-relaxed">
                  <strong className="text-slate-950 font-bold">Rumor debunked:</strong> No. Anthropic&apos;s Dec 1 papers and the Dec 2 joint statement from 8 tech giants and U.S. cyber agencies (ONCD, NSA, CISA) confirmed no immediate threat to real encryption. They solved a tiny 1991 puzzle - not your bank, iPhone, or Bitcoin.
                </p>
                <div className="font-mono text-xs font-bold text-slate-500">
                  <time dateTime={piece.updatedAt}>
                    Updated {formatEditorialDate(piece.updatedAt)}
                  </time>
                  {" · "}
                  <span>Published {formatEditorialDate(piece.publishedAt)}</span>
                  {" · "}
                  <span>Cipherwill Research</span>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                    <SiAnthropic className="w-3.5 h-3.5" />
                    1991 Puzzle = 1 sec
                  </span>
                  <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                    <SiGooglechrome className="w-3.5 h-3.5" />
                    Banks &amp; Web = 1,077 yrs
                  </span>
                  <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
                    <SiBitcoin className="w-3.5 h-3.5" />
                    Bitcoin = Untouched
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <Image
                  src="/research/rsa-puzzle-vs-vault.png"
                  alt="Tiny cracked 1991 puzzle cube beside a towering cobalt and emerald digital vault"
                  width={960}
                  height={540}
                  priority
                  className="w-full h-auto object-contain rounded-2xl"
                />
              </div>
            </div>
          </section>

          <InteractiveLockExplorer />

          <InteractiveRumorStepper />

          <WhyCipherwillCta />

          {/* Minimal Footer Sources */}
          <div className="border-t border-slate-200 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <span className="font-mono font-bold text-slate-600">
              cipherwill.com/research/anthropic-rsa-scale
            </span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {piece.citations.map((cite) => (
                <a
                  key={cite.label}
                  href={cite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-slate-950 transition-colors"
                >
                  <span>{cite.source}</span>
                  <TbExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
