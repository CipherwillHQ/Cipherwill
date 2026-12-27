// Verifies Cipherwill's JSON-LD Organization and review author Person fields.
// Owns unit assertions for Organization metadata and review author jobTitle behavior.
// Does not render React pages or validate external schema endpoints.
import assert from "node:assert/strict";
import { test } from "node:test";
import structuredData from "./cipherwillStructuredData";
import { USER_REVIEWS } from "./reviewsData";

test("includes recommended Organization logo, description, and contactPoint", () => {
  const org = structuredData["@graph"].find((node) => node["@type"] === "Organization");
  assert.ok(org, "Organization node should exist");
  assert.deepEqual(org.logo, {
    "@type": "ImageObject",
    url: "https://www.cipherwill.com/android-chrome-512x512.png",
    width: 512,
    height: 512,
  });
  assert.equal(
    org.description,
    "A dead man's switch for securing digital assets and transferring critical information to beneficiaries.",
  );
  assert.deepEqual(org.contactPoint, {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: "support@cipherwill.com",
    url: "https://www.cipherwill.com/support",
  });
});

test("sets Person jobTitle from review role and keeps url and sameAs unset", () => {
  const app = structuredData["@graph"].find((node) => node["@type"] === "WebApplication");
  assert.ok(app, "WebApplication node should exist");
  const reviews = app.review;
  assert.ok(reviews, "WebApplication review should exist");
  assert.equal(reviews.length, USER_REVIEWS.length);

  reviews.forEach((review, index) => {
    const author = review.author as Record<string, unknown>;
    assert.equal(author["@type"], "Person");
    assert.equal(author.name, USER_REVIEWS[index].author);
    assert.equal(author.jobTitle, USER_REVIEWS[index].role);
    assert.equal("url" in author, false);
    assert.equal("sameAs" in author, false);
  });
});
