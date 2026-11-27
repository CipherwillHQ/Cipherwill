// Renders structured data for published articles and guides.
// Owns the shared publisher identity, not article content or metadata.
type ArticleStructuredDataProps = {
  type: "Article" | "BlogPosting";
  url: string;
  headline: string;
  description: string;
  image: string;
  datePublished?: string;
  dateModified?: string;
};

export default function ArticleStructuredData({ type, url, headline, description, image, datePublished, dateModified }: ArticleStructuredDataProps) {
  const data = {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#article`,
    headline,
    description,
    image,
    mainEntityOfPage: url,
    datePublished,
    dateModified,
    publisher: {
      "@type": "Organization",
      "@id": "https://www.cipherwill.com/#organization",
      name: "Cipherwill",
      url: "https://www.cipherwill.com/",
    },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
