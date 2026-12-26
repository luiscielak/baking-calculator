import Image from "next/image";
import starter from "../../../public/images/rye-starter.webp";
import dough from "../../../public/images/folded-dough.webp";
import banneton from "../../../public/images/dough-in-banneton.webp";
import loaf from "../../../public/images/baked-loaf.webp";
import crumb from "../../../public/images/sliced-loaf.webp";
import { cn } from "@/lib/utils";

export function StarterPhoto() {
  return (
    <figure className="mb-5 flex items-center gap-4 overflow-hidden rounded-2xl border border-hairline bg-card p-2 lg:mb-7 lg:p-3">
      <Image
        src={starter}
        alt="Rye sourdough starter with small bubbles in a glass jar marked with a rubber band"
        unoptimized
        className="h-28 w-28 shrink-0 rounded-xl object-cover object-[center_75%] lg:h-40 lg:w-40"
      />
      <figcaption className="min-w-0 pr-2">
        <p className="micro mb-1">From my kitchen</p>
        <p className="serif-title text-xl lg:text-2xl">A little starter goes a long way.</p>
        <p className="mt-1 text-sm leading-relaxed text-secondary-text">My rye starter, with a rubber band to keep an eye on its rise.</p>
      </figcaption>
    </figure>
  );
}

export function RecipeLoafPhoto() {
  return (
    <figure className="shrink-0">
      <Image
        src={loaf}
        alt="Freshly baked Sourdough OG loaf with a deep golden crust"
        unoptimized
        className="h-24 w-24 rounded-2xl border border-hairline object-cover lg:h-32 lg:w-44"
      />
    </figure>
  );
}

const PROCESS = [
  { src: dough, alt: "Sourdough folded into a smooth, tight ball on the counter", caption: "Folded into a tight ball" },
  { src: banneton, alt: "Floured sourdough resting seam-side up in a banneton", caption: "Resting in the banneton" },
  { src: crumb, alt: "Sliced sourdough showing an airy, open crumb", caption: "Cut open to see the crumb" },
];

export function RecipePhotoGallery() {
  return (
    <section aria-labelledby="recipe-photos-heading" className="mt-6 lg:mt-10">
      <p className="micro mb-1">From my kitchen</p>
      <h2 id="recipe-photos-heading" className="serif-title mb-4 text-[28px]">From dough to first slice</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
        {PROCESS.map((photo, index) => (
          <figure key={photo.caption} className={cn("min-w-0 overflow-hidden rounded-2xl border border-hairline bg-card", index === 2 && "col-span-2 lg:col-span-1")}>
            <Image
              src={photo.src}
              alt={photo.alt}
              unoptimized
              loading="lazy"
              className={cn("w-full object-cover", index === 2 ? "aspect-[16/10] lg:aspect-[4/3]" : "aspect-[4/3]")}
            />
            <figcaption className="px-3 py-2.5 text-sm text-secondary-text">{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
