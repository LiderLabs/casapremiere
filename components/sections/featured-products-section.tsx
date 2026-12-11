"use client";

import Image from "next/image";
import { FadeImage } from "@/components/fade-image";

const features = [
  {
    image: "/images/featured4.jpg",
    darkImage: "/images/featured4-dark.jpg",
    span: "col-span-2 row-span-2", // Large
    alt: "Façade detail, CASA Premier",
  },
  {
    image: "/images/featured2.jpg",
    darkImage: "/images/featured4-dark.jpg",
    span: "col-span-1 row-span-1", // Small
    alt: "Site and landscape study",
  },
  {
    image: "/images/featured3.jpg",
    darkImage: "/images/featured4-dark.jpg",
    span: "col-span-1 row-span-1", // Small
    alt: "Timber and concrete detail",
  },
  {
    image: "/images/featured4.jpg",
    darkImage: "/images/featured4-dark.jpg",
    span: "col-span-1 row-span-2", // Tall
    alt: "Completed living room, CASA Premier",
  },
  {
    image: "/images/side2.jpg",
    darkImage: "/images/height day 5.jpeg",
    span: "col-span-1 row-span-1", // Small
    alt: "Terrace and garden",
  },
  {
    image: "/images/featured1.jpg",
    darkImage: "/images/featured4-dark.jpg",
    span: "col-span-2 row-span-1", // Wide
    alt: "Roof and solar array",
  },
  {
    image: "/images/side1.jpg",
    darkImage: "/images/height day 5.jpeg",
    span: "col-span-1 row-span-1", // Small
    alt: "Model plan drawing",
  },
  {
    image: "/images/herobg2.jpg",
    darkImage: "/images/herobg2-dark.jpg",
    span: "col-span-1 row-span-2", // Tall
    alt: "Joinery detail",
  },
  {
    image: "/images/herobg3.jpg",
    darkImage: "/images/herobg3-dark.jpg",
    span: "col-span-2 row-span-1", // Wide
    alt: "Estate landscape at dusk",
  },
  {
    image: "/images/herobg4.jpg",
    darkImage: "/images/herobg4-dark.jpg",
    span: "col-span-1 row-span-1", // Small
    alt: "Water storage and services",
  },
];

export function FeaturedProductsSection() {
  return (
    <section id="technology" className="relative bg-background py-20 md:py-32">
      <div className="px-4 md:px-12 lg:px-20">
        {/* Bento Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full max-w-7xl mx-auto auto-rows-[180px] md:auto-rows-[220px]">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className={`relative overflow-hidden rounded-lg border border-gray-200 dark:border-border ${feature.span}`}
            >
              {/* Light Mode Image */}
              <Image
                src={feature.image || "/placeholder.svg"}
                alt={feature.alt}
                fill
                className="object-cover dark:hidden"
              />
              
              {/* Dark Mode Image */}
              <Image
                src={feature.darkImage || feature.image || "/placeholder.svg"}
                alt={feature.alt}
                fill
                className="hidden object-cover dark:block"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}