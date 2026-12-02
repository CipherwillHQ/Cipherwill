// Defines Cipherwill's public organization, website, and application graph.
// Owns the shared plan offers, aggregate rating, and review graph, not visible UI.
import { AGGREGATE_RATING, USER_REVIEWS } from "./reviewsData";

const siteUrl = "https://www.cipherwill.com";
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Cipherwill",
      url: `${siteUrl}/`,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/android-chrome-512x512.png`,
        width: 512,
        height: 512,
      },
      description:
        "A dead man's switch for securing digital assets and transferring critical information to beneficiaries.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@cipherwill.com",
        url: `${siteUrl}/support`,
      },
      sameAs: [
        "https://github.com/CipherwillHQ/Cipherwill",
        "https://x.com/CipherwillHQ",
        "https://www.youtube.com/@CipherwillHQ",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Cipherwill",
      url: `${siteUrl}/`,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "WebApplication",
      "@id": `${siteUrl}/#application`,
      name: "Cipherwill",
      url: `${siteUrl}/`,
      applicationCategory: "SecurityApplication",
      operatingSystem: "Web",
      description: "A dead man's switch for securing digital assets and transferring critical information to beneficiaries.",
      provider: { "@id": `${siteUrl}/#organization` },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: AGGREGATE_RATING.ratingValue,
        ratingCount: AGGREGATE_RATING.ratingCount,
        bestRating: AGGREGATE_RATING.bestRating,
        worstRating: AGGREGATE_RATING.worstRating,
      },
      review: USER_REVIEWS.map((item) => ({
        "@type": "Review",
        name: item.title,
        reviewBody: item.quote,
        author: {
          "@type": "Person",
          name: item.author,
          jobTitle: item.role,
        },
        reviewRating: {
          "@type": "Rating",
          ratingValue: String(item.rating),
          bestRating: AGGREGATE_RATING.bestRating,
          worstRating: AGGREGATE_RATING.worstRating,
        },
      })),
      offers: [
        {
          "@type": "Offer",
          name: "Lifetime Free",
          url: `${siteUrl}/pricing`,
          price: "0",
          priceCurrency: "USD",
        },
        {
          "@type": "Offer",
          name: "Premium Plan",
          url: `${siteUrl}/pricing`,
          price: "40",
          priceCurrency: "USD",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "40",
            priceCurrency: "USD",
            unitCode: "ANN",
          },
        },
      ],
    },
  ],
};

export default structuredData;
