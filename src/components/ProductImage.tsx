"use client";

import { useState } from "react";
import Image from "next/image";

interface ProductImageProps {
  src: string | null;
  productName: string;
  priority?: boolean;
  sizes?: string;
}

export function ProductImage({
  src,
  productName,
  priority = false,
  sizes = "(max-width: 1023px) 50vw, 33vw",
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && src !== failedSrc);

  return (
    <div className="product-media">
      {showImage && src?.startsWith("/") && !src.startsWith("//") && !src.includes("?") ? (
        <Image
          src={src}
          alt={`Foto ${productName}`}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setFailedSrc(src)}
        />
      ) : showImage && src ? (
        // Allowed external image hosts are configured at runtime via ALLOWED_IMAGE_HOSTS.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`Foto ${productName}`}
          width={800}
          height={600}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div
          className="image-placeholder"
          role="img"
          aria-label={`Foto belum tersedia untuk ${productName}`}
        >
          <span className="image-placeholder-title">Foto belum tersedia</span>
          <span className="image-placeholder-name">{productName}</span>
        </div>
      )}
    </div>
  );
}
