/**
 * 2026 research piece: Anthropic, RSA-896, and the November 2026 Cryptography Rumors.
 * Owns timeline events, study metadata, findings, concise analysis sections, FAQs, and citations.
 * Does NOT own scaling math formulas or interactive UI components.
 */

import { ResearchPiece } from "@/types/interfaces";

export interface CryptoTimelineEvent {
  date: string;
  title: string;
  badge: "Verified Flaw" | "Engineering Record" | "Unverified Rumor" | "Official Statement";
  tone: "warn" | "info" | "rumor";
  summary: string;
  impactOnRsa2048: string;
}

export const CRYPTO_RUMOR_TIMELINE: CryptoTimelineEvent[] = [
  {
    date: "July 2026",
    title: "Claude Mythos finds flaw in HAWK",
    badge: "Verified Flaw",
    tone: "warn",
    summary:
      "Anthropic demonstrated that frontier models could spot mathematical weaknesses in HAWK, an experimental post-quantum signature candidate under NIST review.",
    impactOnRsa2048: "None - targeted a new PQC proposal, not RSA or AES.",
  },
  {
    date: "Sept 2026",
    title: "Stephen Weis factors RSA-896 on GPUs",
    badge: "Engineering Record",
    tone: "info",
    summary:
      "Anthropic researcher Stephen A. Weis used Claude to port CADO-NFS to GPUs, factoring 270-digit RSA-896 using up to 2,048 idle GPUs over ~10 days (~30 GPU-years).",
    impactOnRsa2048:
      "No new factoring math. Shows RSA-1024 is exposed, while RSA-2048 remains ~34 billion times harder.",
  },
  {
    date: "Nov 24-26, 2026",
    title: "Scott Aaronson blog rumors on 'Factoring in P'",
    badge: "Unverified Rumor",
    tone: "rumor",
    summary:
      "Aaronson wrote he heard rumors of labs sitting on cryptography 'bombshells,' explicitly cautioning they could be distorted via a 'game of telephone' with no public proof.",
    impactOnRsa2048:
      "Unverified. Neither Anthropic nor OpenAI has published or confirmed any RSA-breaking algorithm.",
  },
  {
    date: "Dec 2, 2026",
    title: "8 tech giants & ONCD/NSA/CISA issue PQC joint statements",
    badge: "Official Statement",
    tone: "info",
    summary:
      "Following Anthropic's Dec 1 lattice papers, Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, and Oracle backed a joint ONCD, NSA, and CISA statement confirming no immediate, widespread threat while urging faster NIST PQC migration.",
    impactOnRsa2048:
      "No practical RSA-2048 break; reinforces accelerating the transition to NIST PQC standards and AES-256.",
  },
];

export const anthropicRsaScale2026: ResearchPiece = {
  slug: "anthropic-rsa-scale",
  title: "Did Anthropic Break RSA? The Math Scale from RSA-896 to AES-256",
  shortTitle: "Did Anthropic Break RSA? RSA-896 to AES-256 Scale (2026)",
  subtitle:
    "Separating the Sept 2026 RSA-896 GPU benchmark and Dec 1-2 lattice and PQC joint statements from RSA-2048 panic - and what it means for multi-decade secrets.",
  metaTitle:
    "Did Anthropic Break RSA? RSA-896 vs RSA-2048 & AES-256 Scale (2026) | Cipherwill Research",
  metaDescription:
    "Interactive breakdown of Anthropic's Sept 2026 RSA-896 factorization, Dec 1 lattice papers, the Dec 2 joint PQC statement with ONCD/NSA/CISA, and the gap to RSA-2048 and AES-256.",
  keywords: [
    "Anthropic RSA 896",
    "did Anthropic break RSA",
    "Anthropic joint statement post-quantum cryptography",
    "RSA-896 vs RSA-2048 GPU years",
    "Harvest Now Decrypt Later digital will",
    "secp256k1 AES-256 post quantum risk",
  ],
  category: "Cryptography & Long-Term Security",
  publishedAt: "2026-11-30",
  updatedAt: "2026-12-03",
  readTime: "5 min read",
  sampleSize: "5 Cryptographic Primitives",
  methodology:
    "We anchored classical General Number Field Sieve (GNFS) complexity scaling L_N[1/3, (64/9)^(1/3)] to Stephen Weis's Sept 2026 RSA-896 benchmark (~30 GPU-years on 2,048 GPUs), and modeled asymmetric vs. symmetric lifespan risk under NIST SP 800-57.",
  keyFindings: [
    {
      value: "30 GPU-yrs",
      label: "RSA-896 real benchmark",
      context:
        "Factored by Stephen Weis in Sept 2026 via Claude-ported CADO-NFS on up to 2,048 idle GPUs.",
    },
    {
      value: "3.4 x 10^10x",
      label: "Gap from RSA-896 to RSA-2048",
      context:
        "Under GNFS scaling, RSA-2048 requires roughly 34 billion times more work than RSA-896.",
    },
    {
      value: "0 Proofs",
      label: "Confirmed RSA-2048 breaks",
      context:
        "CIRG Statement #1 and the Dec 2 ONCD/NSA/CISA + 8-company joint statement confirmed no immediate or widespread threat to deployed encryption.",
    },
    {
      value: "2^128 ops",
      label: "AES-256 post-quantum floor",
      context:
        "Even with Grover's quantum algorithm, symmetric 256-bit encryption resists brute force across decades.",
    },
  ],
  sections: [
    {
      id: "what-actually-happened",
      heading: "1. Engineering Speedup vs. Mathematical Breakthrough",
      summary:
        "Why factoring RSA-896 in September does not mean RSA-2048 is broken in November.",
      paragraphs: [
        "In September 2026, Anthropic security researcher Stephen A. Weis factored RSA-896 (a 270-digit number from the 1991 RSA Factoring Challenge) using Claude to port CADO-NFS to GPUs across up to 2,048 idle cluster GPUs. That milestone proved AI coding agents dramatically reduce the engineering friction of running classical number-field sieves at datacenter scale.",
        "However, porting CADO-NFS to GPUs did not change the underlying GNFS complexity curve. Under sub-exponential GNFS scaling, jumping from 896 bits to 1024 bits is roughly a 30x increase - putting deprecated RSA-1024 in danger - while jumping to RSA-2048 increases the work by roughly 34 billion times (~10^12 GPU-years).",
      ],
    },
    {
      id: "why-long-term-secrets-differ",
      heading: "2. Why 30-Year Secrets Have a Different Threat Model Than HTTPS",
      summary:
        "A TLS session needs secrecy for minutes; a crypto seed backup or digital will needs secrecy for decades.",
      paragraphs: [
        "Even though RSA-2048 and elliptic-curve keys like secp256k1 remain intact against today's GPUs, security engineers evaluate long-lived archives under Harvest Now, Decrypt Later (HNDL): an attacker recording encrypted payloads today in hopes that future quantum hardware or algorithmic breakthroughs will decrypt them in 10–30 years.",
        "Symmetric ciphers like AES-256-GCM remain resilient against both factoring and elliptic-curve attacks, retaining 128-bit security even under Grover's quantum algorithm. That is why long-term zero-knowledge vaults rely on AES-256 for payload encryption and avoid legacy RSA-1024 entirely.",
      ],
      bullets: [
        "Retire any remaining RSA-1024 SSH keys, certificates, or legacy PGP keys immediately.",
        "Do not confuse ephemeral session security (HTTPS) with multi-decade archival storage (seed phrases, estate vaults).",
        "Favor AES-256-GCM payloads with strong client-side key derivation and clean migration paths to post-quantum hybrid key exchange.",
      ],
    },
  ],
  faqs: [
    {
      question: "Did Anthropic break RSA-2048?",
      answer:
        "No. Both Anthropic's Dec 1 lattice papers and the Dec 2 joint statement by ONCD, NSA, CISA, and eight major tech companies (including Anthropic, OpenAI, Google, Apple, and Microsoft) confirmed recent AI advances do not pose an immediate or widespread threat to deployed encryption. Stephen Weis's Sept 2026 milestone factored RSA-896 using standard GNFS math on GPUs.",
    },
    {
      question: "Are Bitcoin or Ethereum (secp256k1) private keys threatened by RSA-896?",
      answer:
        "No. secp256k1 relies on the Elliptic Curve Discrete Logarithm Problem (~2^128 classical operations via Pollard's rho), not integer factorization. Classical GPUs cannot break 256-bit elliptic curves.",
    },
    {
      question: "How is the GPU-year gap between RSA-896 and RSA-2048 calculated?",
      answer:
        "Using the standard General Number Field Sieve (GNFS) asymptotic formula L_N[1/3, (64/9)^(1/3)] anchored to RSA-896 ≈ 30 GPU-years. In real deployments, RAM and sparse-matrix bottlenecks make RSA-2048 even harder than the pure asymptotic curve suggests.",
    },
  ],
  citations: [
    {
      label: "Joint statement on transition to post-quantum cryptography",
      source: "Anthropic, Amazon, Apple, Cloudflare, Google, Microsoft, OpenAI & Oracle (Dec 2, 2026)",
      url: "https://www.anthropic.com/news/joint-statement-post-quantum-cryptography",
    },
    {
      label: "Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities",
      source: "ONCD, NSA & CISA (cisa.gov), Dec 2, 2026",
      url: "https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities",
    },
    {
      label: "Initial Assessment of Anthropic's Findings on Lattice Cryptography",
      source: "CIRG Statement #1 (cirg.org), Nov 30, 2026",
      url: "https://cirg.org/statements/1/",
    },
    {
      label: "Formal Math & Lattice Proofs Repository",
      source: "Anthropic (GitHub formal-math/lattices), Dec 1, 2026",
      url: "https://github.com/anthropics/formal-math/tree/main/lattices",
    },
    {
      label: "Factoring RSA-896 with Claude-ported CADO-NFS",
      source: "Stephen A. Weis (saweis.net), September 2026",
      url: "https://saweis.net",
    },
    {
      label: "Shtetl-Optimized discussion on cryptography rumors",
      source: "Scott Aaronson (scottaaronson.blog), November 2026",
      url: "https://scottaaronson.blog",
    },
  ],
};
