// Defines Cipherwill’s public organization, website, and application graph.
// Owns the shared plan offers, not the visible pricing page.
const siteUrl = "https://www.cipherwill.com";
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Cipherwill",
      url: `${siteUrl}/`,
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
