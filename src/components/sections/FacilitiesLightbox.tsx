"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaProps } from "@/lib/media";
import { cn } from "@/lib/cn";

export type GalleryTile = MediaProps & {
  caption: string;
  layout: "wide" | "tall" | "regular";
};

/** Bento placement from md up; stacked with a fixed aspect below. */
const layouts: Record<GalleryTile["layout"], string> = {
  wide: "aspect-[16/9] md:col-span-2 md:aspect-auto",
  tall: "aspect-[4/5] md:col-start-3 md:row-span-2 md:row-start-1 md:aspect-auto",
  regular: "aspect-[16/9] md:col-span-2 md:aspect-auto",
};

/**
 * The gallery grid and its lightbox: a native <dialog> opened with
 * showModal(), so Esc closes it, the page behind is inert and focus stays
 * inside. Arrow keys step through the photos; on close, focus returns to the
 * tile that opened it. The open fade is CSS (.lightbox in globals.css), off
 * under reduced motion.
 */
export function FacilitiesLightbox({ tiles }: { tiles: GalleryTile[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const openedFrom = useRef(0);

  const open = (i: number) => {
    openedFrom.current = i;
    setIndex(i);
    dialogRef.current?.showModal();
  };

  const isOpen = index !== null;

  // Keep the page behind from scrolling while the lightbox is open.
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [isOpen]);

  const close = useCallback(() => dialogRef.current?.close(), []);

  const step = useCallback(
    (by: number) =>
      setIndex((i) =>
        i === null ? i : (i + by + tiles.length) % tiles.length,
      ),
    [tiles.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setIndex(null);
      triggers.current[openedFrom.current]?.focus();
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  const current = index === null ? null : tiles[index];

  return (
    <>
      <ul className="mt-10 grid gap-4 md:h-[34rem] md:grid-cols-3 md:grid-rows-2">
        {tiles.map((tile, i) => (
          <li
            key={tile.src}
            data-reveal
            className={cn(
              "card-hover overflow-hidden rounded-2xl bg-tint shadow-card",
              layouts[tile.layout],
            )}
          >
            <figure className="relative size-full">
              <button
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                type="button"
                aria-haspopup="dialog"
                onClick={() => open(i)}
                className="absolute inset-0 block size-full cursor-zoom-in rounded-2xl"
              >
                <span className="sr-only">Open larger photo: </span>
                <span
                  data-card-media
                  className="absolute inset-0 overflow-hidden"
                >
                  <Image
                    src={tile.src}
                    alt={tile.alt}
                    fill
                    sizes={
                      tile.layout === "tall"
                        ? "(min-width: 48rem) 33vw, calc(100vw - 2rem)"
                        : "(min-width: 80rem) 805px, (min-width: 48rem) 66vw, calc(100vw - 2rem)"
                    }
                    placeholder="blur"
                    blurDataURL={tile.blurDataURL}
                    className="object-cover"
                  />
                </span>
              </button>
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-navy/85 to-transparent px-5 pt-10 pb-4 text-sm font-semibold text-white">
                {tile.caption}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={current ? current.caption : "Photo"}
        className="lightbox m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-navy/85"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        onClick={(event) => {
          // A click on the backdrop lands on the dialog element itself.
          if (event.target === event.currentTarget) close();
        }}
      >
        {current && (
          <div className="flex w-[min(92vw,72rem)] flex-col items-center gap-4 p-4">
            <figure className="flex flex-col items-center">
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                sizes="92vw"
                // Rendered only while open, so load now; and size the box from
                // the photo's ratio, or it is 0×0 until loaded (and never loads).
                loading="eager"
                placeholder="blur"
                blurDataURL={current.blurDataURL}
                style={{
                  aspectRatio: `${current.width} / ${current.height}`,
                  height: `min(78vh, ${current.height}px)`,
                }}
                className="w-auto max-w-full rounded-xl object-contain"
              />
              <figcaption className="mt-3 text-center font-semibold text-white">
                {current.caption}
                <span className="ml-2 font-normal text-white/80">
                  {index! + 1} / {tiles.length}
                </span>
              </figcaption>
            </figure>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => step(-1)}
                className="grid size-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
                <span className="sr-only">Previous photo</span>
              </button>
              <button
                type="button"
                autoFocus
                onClick={close}
                className="grid size-11 place-items-center rounded-full bg-white text-navy hover:bg-pale-blue"
              >
                <X aria-hidden="true" className="size-5" />
                <span className="sr-only">Close</span>
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="grid size-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight aria-hidden="true" className="size-5" />
                <span className="sr-only">Next photo</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
