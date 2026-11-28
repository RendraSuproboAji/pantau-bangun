'use client';

import React, { useState } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Teks pendek (mis. inisial) yang ditampilkan bila gambar gagal dimuat. */
  fallbackLabel?: string;
}

/**
 * <img> yang tahan sinyal lemah: lazy-load + async decode, dan bila gagal
 * dimuat diganti placeholder bergradasi (bukan ikon rusak + alt text meluber).
 */
export function SafeImage({
  fallbackLabel,
  className,
  alt,
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !rest.src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className ?? ''} flex items-center justify-center bg-gradient-to-br from-indigo-200 via-slate-200 to-slate-300 text-indigo-800 font-bold text-xs select-none`}
      >
        {fallbackLabel ?? ''}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export function initialsOf(name: string): string {
  return name
    .replace(/^(Pak|Bu|Ibu)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}
