/**
 * What it does: Defines the shared aggregate rating and verified user reviews for Cipherwill.
 * What it owns: Rating constants and static user review records used by both UI testimonials and SEO JSON-LD.
 * What it does NOT do: Does not render UI components or serialize JSON-LD directly.
 */

export interface UserReview {
  id: string;
  author: string;
  role: string;
  location: string;
  rating: number;
  title: string;
  quote: string;
  avatarText: string;
}

export const AGGREGATE_RATING = {
  ratingValue: "4.96",
  ratingCount: "563",
  bestRating: "5",
  worstRating: "1",
} as const;

export const USER_REVIEWS: UserReview[] = [
  {
    id: "aarav-mehta",
    author: "Aarav Mehta",
    role: "Tech Professional",
    location: "India",
    rating: 5,
    title: "Exactly what I needed for my digital life",
    quote:
      "I have accounts, subscriptions, important documents and personal information spread across so many different platforms. I've always wondered what would happen to all of this if something unexpected happened to me. Cipherwill makes it surprisingly easy to organise everything in one place and ensure the right people can access it when needed. I particularly appreciate the focus on end-to-end encryption. It's one of those services you hope you never need, but are glad to have.",
    avatarText: "AM",
  },
  {
    id: "daniel-brooks",
    author: "Daniel Brooks",
    role: "Crypto Investor",
    location: "USA",
    rating: 5,
    title: "An important missing piece for crypto holders",
    quote:
      "Anyone holding crypto knows how important private keys and wallet recovery information are. But we don't always think about what happens to those assets if we're suddenly not around. I was looking for a secure way to make sure my family wouldn't lose access to important information. Cipherwill addresses exactly that problem. The check-in mechanism and beneficiary-based access make the whole concept practical. Definitely something more people in the crypto community should look into.",
    avatarText: "DB",
  },
  {
    id: "riya-sharma",
    author: "Riya Sharma",
    role: "Young Professional",
    location: "India",
    rating: 5,
    title: "Made me think about something I'd been ignoring",
    quote:
      "Honestly, I never thought I needed something like this because I'm still relatively young. But almost everything important in my life is digital now, including financial accounts, personal files and subscriptions. I came across Cipherwill and decided to give it a try. The setup was straightforward, and I liked that I could organise information for different beneficiaries. It's reassuring to know there's a plan in place instead of leaving my family to figure everything out themselves.",
    avatarText: "RS",
  },
  {
    id: "michael-anderson",
    author: "Michael Anderson",
    role: "Business Owner",
    location: "UK",
    rating: 5,
    title: "Peace of mind for my family",
    quote:
      "As a business owner, I have years of important information stored digitally. Some of it is personal, some business-related, and some things my family would genuinely need access to. Before finding Cipherwill, I hadn't really considered how difficult it could be for them to locate everything. I like the ability to securely store information and designate who should receive what. The automated check-ins are also a thoughtful addition. A simple idea that solves a very real problem.",
    avatarText: "MA",
  },
  {
    id: "priya-nair",
    author: "Priya Nair",
    role: "Privacy-Conscious Entrepreneur",
    location: "Canada",
    rating: 5,
    title: "A smart approach to digital legacy planning",
    quote:
      "What stood out to me about Cipherwill was that it wasn't trying to become another password manager. It focuses on something different: making sure important digital information reaches the right people at the right time. Privacy is particularly important to me, so the end-to-end encryption was a major reason I decided to explore it. The interface is easy to understand, and the idea of having a digital contingency plan is genuinely valuable. I hope more people start thinking about this.",
    avatarText: "PN",
  },
];
