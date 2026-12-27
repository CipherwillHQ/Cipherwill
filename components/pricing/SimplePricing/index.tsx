/**
 * SimplePricing/index.tsx
 * What it does: Coordinates the layout ordering of the redesigned pricing sections.
 * What it owns: Sub-component layout ordering from hero through the comparison table.
 * What it does NOT do: Hold asset-selection state, write files, or process checkouts.
 */

import PricingHero from "./PricingHero";
import PricingCards from "./PricingCards";
import ScrollDownButton from "./ScrollDownButton";
import CompareTable from "./CompareTable";

export default function SimplePricing() {
  return (
    <div className="w-full bg-cream text-forest">
      {/* Editorial Header Section */}
      <PricingHero />

      {/* Pricing Cards */}
      <PricingCards />

      {/* Navigation Anchor */}
      <ScrollDownButton />

      {/* Full Feature Grid Layout */}
      <CompareTable />
    </div>
  );
}
