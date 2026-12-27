/**
 * What it does: Renders the reusable Testimonials section with aggregate rating summary and review cards.
 * What it owns: Section header, 4.96/5 rating badge, and responsive 5-card review layout.
 * What it does NOT do: Does not fetch remote reviews or inject JSON-LD scripts.
 */

import { BsStarFill } from "react-icons/bs";
import { AGGREGATE_RATING, USER_REVIEWS } from "@/common/seo/reviewsData";
import ReviewCard from "./ReviewCard";

export default function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="w-full bg-cream text-forest py-20 sm:py-24 border-t border-forest/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-14">
          <span className="font-mono text-[10px] uppercase tracking-widest text-sageDeep font-bold">
            User Reviews
          </span>

          <h2
            id="testimonials-heading"
            className="font-playfair text-3xl sm:text-4xl md:text-5xl leading-tight font-bold text-forest max-w-3xl mt-3"
          >
            Trusted by people protecting what matters
          </h2>

          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-full bg-white border border-forest/10">
            <div
              className="flex items-center gap-1 text-sage"
              role="img"
              aria-label={`${AGGREGATE_RATING.ratingValue} out of ${AGGREGATE_RATING.bestRating} stars`}
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <BsStarFill key={idx} className="w-3.5 h-3.5" />
              ))}
            </div>
            <span className="font-gilroy font-bold text-sm text-forest">
              {AGGREGATE_RATING.ratingValue} / {AGGREGATE_RATING.bestRating}
            </span>
            <span className="text-forest/25" aria-hidden="true">
              |
            </span>
            <span className="font-gilroy font-medium text-xs sm:text-sm text-forest/70">
              Based on {AGGREGATE_RATING.ratingCount} ratings
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-stretch">
          {USER_REVIEWS.map((review, index) => {
            const spanClass =
              index < 3
                ? "lg:col-span-2"
                : index === 3
                ? "lg:col-span-3"
                : "md:col-span-2 lg:col-span-3";

            return (
              <ReviewCard
                key={review.id}
                review={review}
                className={spanClass}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
