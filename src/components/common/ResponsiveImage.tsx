import type { ImgHTMLAttributes } from 'react';

export function responsiveSources(src?: string): string | undefined {
  if (!src) return undefined;
  try {
    const url = new URL(src);
    // Apenas o provedor das fotos públicas; URLs do upload permanecem intactas.
    if (url.protocol !== 'https:' || url.hostname !== 'images.unsplash.com') return undefined;
    return [240, 480, 768, 1200, 1600, 2000].map(width => {
      const variant = new URL(url);
      variant.searchParams.set('w', String(width));
      variant.searchParams.set('q', '75');
      return `${variant.href} ${width}w`;
    }).join(', ');
  } catch { return undefined; }
}

export function ResponsiveImage({ src, sizes = '(max-width: 767px) 100vw, 50vw', loading = 'lazy', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img {...props} src={src} srcSet={responsiveSources(src)} sizes={sizes} loading={loading} decoding="async" />;
}
