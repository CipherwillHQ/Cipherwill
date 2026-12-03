/**
 * Interactive app-centric data for the Anthropic RSA visual explainer.
 * Maps everyday apps and wallets (Chrome/Banks, Apple/Gmail, Bitcoin/ETH, Cipherwill) to real cryptographic timelines.
 * Does NOT own React UI components, icon rendering, or Next.js route metadata.
 */

export type AppTargetId =
  | "puzzle-1991"
  | "legacy-1990s"
  | "banks-https"
  | "apple-gmail"
  | "bitcoin-crypto"
  | "cipherwill-vault";

export type SecrecyHorizon = "today" | "30yr";

export interface AppTargetSpec {
  id: AppTargetId;
  title: string;
  examples: string;
  techTag: string;
  timeScale: string;
  barPct: number;
  tone: "cracked" | "warn" | "safe" | "fortress";
  badge: string;
  todayVerdict: string;
  todayDetail: string;
  thirtyYrVerdict: string;
  thirtyYrDetail: string;
}

export const APP_TARGETS: AppTargetSpec[] = [
  {
    id: "puzzle-1991",
    title: "1991 Math Puzzle",
    examples: "Academic Challenge Only",
    techTag: "RSA-896",
    timeScale: "1 second",
    barPct: 6,
    tone: "cracked",
    badge: "Solved by Claude",
    todayVerdict: "Cracked in 10 days on 2,048 GPUs",
    todayDetail:
      "Anthropic engineer Stephen Weis used Claude to speed up GPU code and solve this 1991 puzzle. No live bank, phone, or wallet uses keys this small.",
    thirtyYrVerdict: "Broken - never use sub-1024-bit keys",
    thirtyYrDetail:
      "Already solved publicly in Sept 2026. Only historical test challenges ever used 896-bit RSA.",
  },
  {
    id: "legacy-1990s",
    title: "Old 1990s Keys",
    examples: "Legacy SSH / Vintage PGP",
    techTag: "RSA-1024",
    timeScale: "31 seconds",
    barPct: 16,
    tone: "warn",
    badge: "Retire Now",
    todayVerdict: "Only 31x harder than the 1991 puzzle",
    todayDetail:
      "Well-funded server clusters can reach old 1024-bit keys today. Upgrade any legacy server or email keys immediately.",
    thirtyYrVerdict: "Not safe for long-term storage",
    thirtyYrDetail:
      "If big GPU clusters can threaten 1024-bit keys now, secrets locked with them will not survive decades.",
  },
  {
    id: "banks-https",
    title: "Banks & Chrome HTTPS",
    examples: "Chase, Stripe, HTTPS Websites",
    techTag: "RSA-2048",
    timeScale: "1,077 years",
    barPct: 58,
    tone: "safe",
    badge: "Safe Today",
    todayVerdict: "34 billion times harder - completely safe",
    todayDetail:
      "If cracking Anthropic's 1991 puzzle took 1 second, cracking your bank's HTTPS key at that exact speed would take 1,077 years.",
    thirtyYrVerdict: "Safe now - migrate long archives later",
    thirtyYrDetail:
      "HTTPS sessions only need to stay secret for minutes. Only files stored untouched for 20-30 years worry about future quantum hardware.",
  },
  {
    id: "apple-gmail",
    title: "iPhone, Gmail & Passkeys",
    examples: "Apple iCloud, Google, Signal",
    techTag: "ECC-256",
    timeScale: "10M+ years",
    barPct: 76,
    tone: "safe",
    badge: "Safe Today",
    todayVerdict: "Modern curve math - untouched by GPU factoring",
    todayDetail:
      "Apple, Google, and Signal rely on elliptic-curve math rather than RSA-896 factoring. Classical GPUs cannot touch it.",
    thirtyYrVerdict: "Safe today - watch quantum horizon",
    thirtyYrDetail:
      "Major platforms are already rolling out post-quantum upgrades for data that has to stay private for decades.",
  },
  {
    id: "bitcoin-crypto",
    title: "Bitcoin & Ethereum",
    examples: "BTC, ETH, Hardware Wallets",
    techTag: "secp256k1",
    timeScale: "10M+ years",
    barPct: 78,
    tone: "safe",
    badge: "Untouched",
    todayVerdict: "Uses elliptic curves, not RSA factoring",
    todayDetail:
      "Anthropic's RSA-896 test has zero effect on Bitcoin or Ethereum private keys. Your wallet math is completely separate.",
    thirtyYrVerdict: "Biggest 30-yr risk: losing your seed phrase",
    thirtyYrDetail:
      "Over 30 years, families lose far more crypto to missing seed phrases and locked accounts than to cryptography breaks.",
  },
  {
    id: "cipherwill-vault",
    title: "Cipherwill Vault",
    examples: "30-Year Digital Legacy",
    techTag: "AES-256",
    timeScale: "Universe+",
    barPct: 100,
    tone: "fortress",
    badge: "30-Yr Fortress",
    todayVerdict: "Immune to RSA factoring breakthroughs",
    todayDetail:
      "Cipherwill locks your vault inside your browser using AES-256-GCM before anything touches a server.",
    thirtyYrVerdict: "Built to outlast 30+ years",
    thirtyYrDetail:
      "Even future quantum computers leave 256-bit symmetric AES practically unbreakable - protecting your family's inheritance for decades.",
  },
];

export interface PanicStep {
  id: string;
  month: string;
  title: string;
  tag: string;
  source: "puzzle" | "blog" | "elon" | "dec1" | "dec2";
  summary: string;
  takeaway: string;
}

export const PANIC_TIMELINE: PanicStep[] = [
  {
    id: "sep",
    month: "STEP 1 · SEPT 2026",
    title: "Anthropic solved a 1991 puzzle",
    tag: "Real Test (RSA-896)",
    source: "puzzle",
    summary:
      "Anthropic engineer Stephen Weis used Claude + 2,048 graphics cards to crack an old 1991 challenge puzzle (RSA-896). It was a GPU coding speedup, not a new way to break the internet.",
    takeaway: "Modern bank and web encryption (RSA-2048) is 34 billion times harder and was untouched.",
  },
  {
    id: "nov-blog",
    month: "STEP 2 · NOV 24, 2026",
    title: "A scientist mentioned lab rumors",
    tag: "Scott Aaronson",
    source: "blog",
    summary:
      "On Nov 16, Anthropic privately shared draft math papers with cryptographers. On Nov 24, Scott Aaronson mentioned hearing rumors of lab 'bombshells' - warning it could be a 'game of telephone.'",
    takeaway: "He clarified no deployed encryption was in imminent danger.",
  },
  {
    id: "nov-x",
    month: "STEP 3 · LATE NOV 2026",
    title: "Elon Musk's reply on X went viral",
    tag: "RSA Panic",
    source: "elon",
    summary:
      "When a post on X claimed an AI lab cracked RSA-2048, Elon Musk replied he had 'heard from a few people.' Millions saw it, turning private lattice rumors into RSA panic.",
    takeaway: "Zero proofs against RSA-2048 existed, and Bitcoin doesn't even use RSA.",
  },
  {
    id: "dec-1",
    month: "STEP 4 · DEC 1, 2026",
    title: "Anthropic released the real papers",
    tag: "Official Reveal",
    source: "dec1",
    summary:
      "Anthropic and CIRG published the 4 papers: theoretical quantum math on future 'lattice' standards (ML-KEM & ML-DSA) that only applies at impossibly huge ('galactic') key sizes - while raising confidence in unstructured lattices.",
    takeaway: "Not RSA, not Bitcoin, and zero practical impact on today's security systems.",
  },
  {
    id: "dec-2",
    month: "STEP 5 · DEC 2, 2026",
    title: "8 tech giants & US agencies back PQC",
    tag: "Joint Statement",
    source: "dec2",
    summary:
      "Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, and Oracle backed a joint ONCD, NSA, and CISA statement confirming recent AI math advances pose no immediate, widespread threat while urging faster migration to NIST post-quantum standards.",
    takeaway: "Today's encryption holds, and long-term data should migrate early to AES-256 and NIST PQC.",
  },
];
