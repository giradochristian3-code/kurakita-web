"use client";

import { useState } from "react";

interface ProductImageProps {
  src: string | null;
  productName: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  productName,
  priority = false,
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && src !== failedSrc);

  return (
    <div className="product-media">
      {showImage && src ? (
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
