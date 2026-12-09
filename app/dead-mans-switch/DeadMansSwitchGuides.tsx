// Renders the curated Dead Man's Switch guide links on the /dead-mans-switch hub page.
// Owns internal hub-and-spoke navigation connecting core Dead Man's Switch blog articles.
// Does not fetch dynamic blog posts from Supabase or alter page metadata.

import Link from "next/link";

const DEAD_MANS_SWITCH_GUIDES = [
  {
    title: "What Is a Dead Man's Switch? Meaning & Psychology",
    description: "Understand how dead man's switches originated, what they mean today, and why people rely on them.",
    href: "/blog/the-psychology-behind-dead-mans-switch-2126d63626188038ace7fdc3ef88d16e",
  },
  {
    title: "Step-by-Step Dead Man's Switch Setup Guide",
    description: "Compare software options, choose check-in intervals, and configure your digital fail-safe cleanly.",
    href: "/blog/step-by-step-guide-to-dead-mans-switch-setup-21b6d636261880f49b96ecb548780f09",
  },
  {
    title: "Dead Man's Switch Email Delivery to Trusted Heirs",
    description: "Learn how automated email triggers notify beneficiaries and bypass 2FA lockouts without sharing passwords early.",
    href: "/blog/stop-asset-loss-with-a-dead-mans-switch-that-sends-an-email-to-someone-you-trust-33c6d636261881eca41cfc257ed10073",
  },
  {
    title: "Using a Dead Man's Switch to Trigger a Digital Will",
    description: "Connect encrypted asset instructions to your broader estate plan so loved ones receive clear next steps.",
    href: "/blog/using-a-dead-mans-switch-to-trigger-a-will-24c6d636261880a8839beb8458618972",
  },
  {
    title: "Why Dead Man's Switches Need End-to-End Encryption",
    description: "See why zero-knowledge cascade encryption matters before storing seed phrases, keys, or private files.",
    href: "/blog/why-dead-mans-switch-need-end-to-end-encryption-1fb6d63626188008a410ea6fea4bfaae",
  },
  {
    title: "Offline vs. Online Dead Man's Switch Options",
    description: "Compare automated cloud switches against offline scripts and manual backups across reliability and privacy.",
    href: "/blog/offline-vs-online-dead-mans-switch-options-22a6d636261880e9ac65f7862c2b5c1c",
  },
  {
    title: "Dead Man's Switch vs. Secret Sharing Systems",
    description: "Decide when time-based inactivity triggers beat Shamir secret sharing or multi-party key splitting.",
    href: "/blog/dead-mans-switch-vs-secret-sharing-systems-2596d636261880d09f33c90ea60b2683",
  },
  {
    title: "Why Crypto & Bitcoin Demand a Dead Man's Switch",
    description: "Protect hardware wallets and seed phrases from permanent loss when traditional legal wills fall short.",
    href: "/blog/the-lawyer-cant-save-your-bitcoin-why-crypto-demands-a-dead-mans-switch",
  },
  {
    title: "Dead Man's Switch Setup for Families & Businesses",
    description: "Practical playbooks for household accounts, emergency access, and business continuity.",
    href: "/blog/how-to-set-up-a-dead-man-s-switch-that-actually-works-for-families-2a66d636261881819e0cf02c163da092",
  },
];

export default function DeadMansSwitchGuides() {
  return (
    <section className="px-4 py-16 max-w-5xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 className="font-playfair font-bold text-3xl text-forest">
          Dead Man's Switch Guides
        </h2>
        <p className="text-forest/70 text-sm sm:text-base mt-2 font-medium">
          Explore setup walkthroughs, email trigger best practices, encryption architecture, and real-world use cases.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {DEAD_MANS_SWITCH_GUIDES.map((guide) => (
          <Link
            key={guide.href}
            href={guide.href}
            className="bg-white border border-forest/10 rounded-2xl p-6 shadow-level-1 hover:border-forest/30 transition-colors flex flex-col justify-between"
          >
            <div>
              <h3 className="font-playfair text-xl font-bold text-forest mb-2">
                {guide.title}
              </h3>
              <p className="text-forest/70 text-sm leading-relaxed font-medium">
                {guide.description}
              </p>
            </div>
            <span className="mt-4 text-xs font-mono font-bold uppercase tracking-wider text-primary underline">
              Read Guide
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
