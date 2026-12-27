/**
 * What it does: Renders an individual verified user review card for the Testimonials section.
 * What it owns: Star rating display, review title, quote body, and reviewer attribution footer.
 * What it does NOT do: Does not manage testimonial list state or structured data serialization.
 */

import { BsStarFill } from "react-icons/bs";
import { UserReview } from "@/common/seo/reviewsData";

interface ReviewCardProps {
  review: UserReview;
  className?: string;
}

export default function ReviewCard({ review, className = "" }: ReviewCardProps) {
  return (
    <article
      className={`p-6 sm:p-7 rounded-2xl border border-forest/10 bg-white flex flex-col justify-between h-full transition-shadow duration-200 hover:shadow-sm ${className}`}
    >
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div
            className="flex items-center gap-1 text-sage"
            role="img"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {Array.from({ length: review.rating }).map((_, starIdx) => (
              <BsStarFill key={starIdx} className="w-3.5 h-3.5" />
            ))}
          </div>
          <span className="font-gilroy font-bold text-xs text-forest/80">
            {review.rating}/5
          </span>
        </div>

        <h3 className="font-playfair font-bold text-lg text-forest leading-snug">
          {review.title}
        </h3>

        <p className="font-gilroy font-medium text-xs sm:text-sm text-forest/75 leading-relaxed">
          &ldquo;{review.quote}&rdquo;
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3 pt-4 border-t border-forest/10">
        <div className="h-9 w-9 rounded-full bg-forest text-cream font-gilroy font-bold text-xs flex items-center justify-center shrink-0">
          {review.avatarText}
        </div>
        <div>
          <p className="font-gilroy font-bold text-xs sm:text-sm text-forest leading-tight">
            {review.author}
          </p>
          <p className="font-gilroy font-medium text-[11px] text-forest/80 mt-0.5">
            {review.role}, {review.location}
          </p>
        </div>
      </div>
    </article>
  );
}
