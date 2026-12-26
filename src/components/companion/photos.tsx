import Image from "next/image";
// Serve the original files directly from the public directory under the app's base path.
const starter = { src: "/sourdough/images/rye-starter.webp", width: 1039, height: 1200 };
const dough = { src: "/sourdough/images/folded-dough.webp", width: 1200, height: 900 };
const banneton = { src: "/sourdough/images/dough-in-banneton.webp", width: 1200, height: 900 };
const loaf = { src: "/sourdough/images/baked-loaf.webp", width: 1200, height: 870 };
const crumb = { src: "/sourdough/images/sliced-loaf.webp", width: 1200, height: 860 };
import { cn } from "@/lib/utils";

export function StarterPhoto() {
  return (
    <figure className="sw-figure sw-starter-photo">
      <div className="sw-photo-frame">
        <Image
          src={starter}
          alt="Rye sourdough starter with small bubbles in a glass jar"
          unoptimized
          priority
          className="sw-photo sw-starter-image"
        />
      </div>
      <figcaption className="sw-caption">
        <span>FIG. 01 — ACTIVE RYE STARTER</span>
      </figcaption>
    </figure>
  );
}

export function RecipeLoafPhoto() {
  return (
    <figure className="sw-figure sw-loaf-photo">
      <div className="sw-photo-frame">
        <Image
          src={loaf}
          alt="Freshly baked Sourdough OG loaf with a deep golden crust"
          unoptimized
          className="sw-photo"
        />
      </div>
      <figcaption className="sw-caption">FIG. 02 — BAKED LOAF</figcaption>
    </figure>
  );
}

const PROCESS = [
  { src: dough, alt: "Sourdough folded into a smooth, tight ball on the counter", caption: "FIG. 03 — FOLDED DOUGH" },
  { src: banneton, alt: "Floured sourdough resting seam-side up in a banneton", caption: "FIG. 04 — BANNETON" },
  { src: crumb, alt: "Sliced sourdough showing an airy, open crumb", caption: "FIG. 05 — SLICED LOAF" },
];

export function RecipePhotoGallery() {
  return (
    <section aria-labelledby="recipe-photos-heading" className="sw-gallery-section">
      <div className="sw-section-head">
        <div>
          <p className="micro">Visual reference</p>
          <h2 id="recipe-photos-heading">Dough, proofing, and crumb</h2>
        </div>
        <span className="micro">FIG. 03–05</span>
      </div>
      <div className="sw-gallery">
        {PROCESS.map((photo, index) => (
          <figure key={photo.caption} className={cn("sw-figure", index === 2 && "sw-gallery-last")}>
            <div className="sw-photo-frame">
              <Image
                src={photo.src}
                alt={photo.alt}
                unoptimized
                loading="lazy"
                className="sw-photo"
              />
            </div>
            <figcaption className="sw-caption">{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
