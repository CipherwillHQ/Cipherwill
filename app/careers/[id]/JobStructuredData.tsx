// Renders job posting structured data from the same details shown in the listing.
// Owns schema serialization, not job content or hiring decisions.
import reactElementToJSXString from "react-element-to-jsx-string";
import jobs from "@/components/app/careers/jobs_data";

type Job = (typeof jobs)[number];

export default function JobStructuredData({ job }: { job: Job }) {
  const [locality, country] = job.location.split(", ");
  const description = reactElementToJSXString(
    <div>
      {job.about}
      <h2>Minimum Qualifications</h2>
      <ul>{job.min_qualifications.map((item) => <li key={item}>{item}</li>)}</ul>
      <h2>Preferred Qualifications</h2>
      <ul>{job.preferred_qualifications.map((item) => <li key={item}>{item}</li>)}</ul>
      <h2>Responsibilities</h2>
      <ul>{job.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>,
    { filterProps: ["className"] },
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description,
    datePosted: job.datePosted,
    validThrough: job.validThrough,
    hiringOrganization: {
      "@type": "Organization",
      name: "Cipherwill",
      sameAs: "https://www.cipherwill.com",
      logo: "https://media.cipherwill.com/hq/images/mkLkn23z_ur7AFekgITAL.png",
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: locality,
        addressCountry: country,
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
