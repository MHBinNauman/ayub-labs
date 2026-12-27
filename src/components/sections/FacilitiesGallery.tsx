import { Section, SectionHeading } from "@/components/ui";
import { facilitiesGallery, media } from "@/data/site-data";
import { mediaProps } from "@/lib/media";
import { FacilitiesLightbox, type GalleryTile } from "./FacilitiesLightbox";

/**
 * A three-photo bento of the client's own facility photos
 * (site-data `facilitiesGallery`): one wide, one tall, one regular. Each
 * opens larger in a lightbox.
 */
export function FacilitiesGallery() {
  const tiles: GalleryTile[] = facilitiesGallery.map((tile) => ({
    ...mediaProps(media.real[tile.photo]),
    caption: tile.caption,
    layout: tile.layout,
  }));
  if (tiles.length === 0) return null;

  return (
    <Section
      spacing="lg"
      background="surface"
      aria-labelledby="facilities-heading"
    >
      <SectionHeading
        id="facilities-heading"
        eyebrow="Facilities"
        title="Inside Ayyub Labs"
      />
      <FacilitiesLightbox tiles={tiles} />
    </Section>
  );
}
