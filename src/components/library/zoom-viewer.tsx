"use client";

import { ImageViewer, ImageViewerContent } from "@/components/motion/morphing-lightbox";
import type { ArtItem } from "@/lib/art/types";

export function ZoomViewer({
  items,
  activeId,
  onClose,
}: {
  items: ArtItem[];
  activeId: string | null;
  onClose: () => void;
}) {
  const images = (items.length ? items : []).slice(0, 80).map((item) => ({
    id: item.uid,
    src: item.full || item.thumb,
    alt: item.title || "Artwork",
    width: 1400,
    height: 1000,
    caption: [item.title, item.maker, item.date].filter(Boolean).join(" — "),
  }));
  if (!images.length) return null;
  return (
    <ImageViewer
      images={images}
      value={activeId && images.some((i) => i.id === activeId) ? activeId : null}
      onValueChange={(id) => {
        if (!id) onClose();
      }}
      label="Plate viewer"
    >
      <ImageViewerContent />
    </ImageViewer>
  );
}
