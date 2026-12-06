"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * An image on its mount. Collection hosts sometimes refuse a direct hotlink
 * from the page; the second attempt goes through Artylott's own relay.
 */
export function Plate({
  src,
  alt,
  className,
  imgClassName,
  contain = true,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  contain?: boolean;
  priority?: boolean;
}) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [loaded, setLoaded] = useState(false);
  const [seen, setSeen] = useState(src);
  const ref = useRef<HTMLImageElement>(null);

  // A new source image resets the mount; adjusting during render is the
  // supported alternative to a resetting effect.
  if (seen !== src) {
    setSeen(src);
    setStep(0);
    setLoaded(false);
  }

  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, [step, src]);

  const current = step === 0 ? src : step === 1 ? `/api/image?u=${encodeURIComponent(src)}` : "";

  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden bg-mount", className)}>
      {!loaded && step < 2 && (
        <span className="absolute inset-0 animate-pulse bg-[linear-gradient(110deg,var(--mount),var(--secondary),var(--mount))] opacity-70" />
      )}
      {step === 2 ? (
        <span className="label-mono px-3 text-center leading-relaxed">
          image withheld
          <br />
          at the source
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={current}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setStep((s) => (s === 0 && src ? 1 : 2))}
          className={cn(
            "max-h-full max-w-full transition-opacity duration-500",
            contain ? "object-contain" : "h-full w-full object-cover",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
