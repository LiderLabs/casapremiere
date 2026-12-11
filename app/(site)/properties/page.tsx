import type { Metadata } from "next";

import { Header } from "@/components/header";
import { ShortlistFloat } from "@/components/property/shortlist-float";
import { FooterSection } from "@/components/sections/footer-section";
import { PropertiesExplorer } from "@/components/sections/properties-explorer";
import { SiteProviders } from "@/components/site-providers";
import { PROPERTIES } from "@/lib/properties";

// The full repository-backed catalogue. Property changes are published with a code deploy.
export const metadata: Metadata = {
  title: "All Properties — CASA Premier",
  description:
    "Every published home at Adjiringanor, Accra — plans, finishes and prices, with a quick view of each residence.",
};

export default function PropertiesPage() {
  return (
    <SiteProviders properties={PROPERTIES}>
      <main className="min-h-screen bg-background">
        <Header />
        {/* No hero above it, so the explorer supplies its own top spacing. */}
        <PropertiesExplorer />
        <FooterSection />
        <ShortlistFloat />
      </main>
    </SiteProviders>
  );
}
