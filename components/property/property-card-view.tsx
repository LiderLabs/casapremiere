"use client";

import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import type { Property } from "@/lib/properties";
import { BOOKING_PHONE_HREF, BOOKING_WHATSAPP_NUMBER } from "@/lib/booking";

// Flip to true to show the prices in priceDisplayMap again.
const SHOW_PRICES = false;

const priceDisplayMap: Record<string, string> = {
  "the-residence": "GH₵ 1,500,000",
  "the-premier-home": "GH₵ 1,200,000",
  "the-heights": "GH₵ 2,000,000",
};

const propertyImageMap: Record<string, { light: string; dark: string }> = {
  "the-heights": {
    light: "/images/hero-bg1.jpg",  // <-- light mode image
    dark: "/images/height day 1.webp",     // <-- dark mode image
  },
  "the-residence": { // <-- Check if your slug is "the-residence" or "residence"
    light: "/images/model1.jpg", // <-- Put the light mode image here
    dark: "/images/bank 10.jpeg",   // <-- Put the dark mode image here
  },
  "the-premier-home": {
    light: "/images/casabuild-day.webp", // <-- Put the light mode image here
    dark: "/images/casabuild.webp",   // <-- Put the dark mode image here
  },
};

export function PropertyCardView({
  property,
  className,
  onOpen,
  overlay,
}: {    property: Property;  className?: string;
  onOpen?: () => void;
  overlay?: ReactNode;
}) {
  
  const pair = propertyImageMap[property.slug];
  const lightImage = pair?.light || property.image || "/placeholder.svg";
  const darkImage = pair?.dark || property.image || "/placeholder.svg";

  return (
    <div className={cn("group relative", className)}>
      {/* Image */}         
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${property.name}`}
        className="relative block aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-2xl bg-secondary"
      >
        {/* Light Mode Image */}
        <Image
          src={lightImage}
          alt={property.name}
          fill
          className="object-cover group-hover:scale-105 dark:hidden"
        />
        {/* Dark Mode Image */}
        <Image
          src={darkImage}
          alt={property.name}
          fill
          className="hidden object-cover group-hover:scale-105 dark:block"
        />
      </button>

      {overlay}

      {/* Content */}
      <div className="py-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-medium leading-snug text-foreground">
              {property.name}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {property.location} · {property.meta}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {property.description}
            </p>
            <button
              type="button"
              onClick={onOpen}
              aria-haspopup="dialog"
              className="mt-4 inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-foreground underline-offset-4 group-hover:underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              View Property
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          {SHOW_PRICES ? (
            <span className="text-lg font-medium text-foreground md:text-2xl">
              {priceDisplayMap[property.slug] || property.price}
            </span>
          ) : (
            <div className="flex shrink-0 flex-col items-end gap-2 text-right">
              <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Price on request
              </span>
              <div className="flex gap-2">
                <a
                  href={BOOKING_PHONE_HREF}
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  Call
                </a>
                <a
                  href={`https://wa.me/${BOOKING_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    `Hello, I'd like to know the price of ${property.name} (${property.location}).`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}