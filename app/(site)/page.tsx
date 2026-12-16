import { Header } from "@/components/header";
import { HeroSection } from "@/components/sections/hero-section";
import { PhilosophySection } from "@/components/sections/philosophy-section";
import { FeaturedProductsSection } from "@/components/sections/featured-products-section";
import { TechnologySection } from "@/components/sections/technology-section";
import { ServicesSection } from "@/components/sections/services-section";
// import { TourSection } from "@/components/sections/tour-section";
import { CollectionSection } from "@/components/sections/collection-section";
import { MortgageProvider } from "@/components/mortgage/mortgage-provider";
import { EditorialSection } from "@/components/sections/editorial-section";
import { ExteriorSection } from "@/components/sections/interior-section";
import { ProcessSection } from "@/components/sections/process-section";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { FooterSection } from "@/components/sections/footer-section";
import { ContactSection } from "@/components/sections/contact-section";
import { BookingProvider } from "@/components/booking/booking-provider";
import { PropertyProvider } from "@/components/property/property-provider";
import { ShortlistProvider } from "@/components/property/shortlist-provider";
import { ShortlistFloat } from "@/components/property/shortlist-float";
import { PROPERTIES } from "@/lib/properties";

// Property content and images live in the repository, so the public site can build
// without a database. Update PROPERTIES to change the catalogue.
export default function Home() {
  return (
    <BookingProvider>
      {/* Outside PropertyProvider so the drawer can open the calculator, inside
          BookingProvider so the calculator can hand over to the booking modal. */}
      <MortgageProvider>
        <PropertyProvider properties={PROPERTIES}>
          {/* Inside both, because the shortlist panel opens the appointment modal
              and the property drawer. */}
          <ShortlistProvider>
            <main className="min-h-screen bg-background">
              <Header />
              <HeroSection />
              <PhilosophySection />
              <FeaturedProductsSection />
              <TechnologySection />
              <ServicesSection />
              {/* <TourSection /> */}
              <CollectionSection />
              <EditorialSection />
              <ExteriorSection />
              <ProcessSection />
              <TestimonialsSection />
              <ContactSection />
              <FooterSection />
              <ShortlistFloat />
            </main>
          </ShortlistProvider>
        </PropertyProvider>
      </MortgageProvider>
    </BookingProvider>
  );
}

