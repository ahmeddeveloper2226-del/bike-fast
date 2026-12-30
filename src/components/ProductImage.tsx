import { useEffect, useRef, useState } from 'react';
import { uploadedImageId } from '../data/catalog';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  onError?: () => void;
}

/** An <img> that also understands photos uploaded from the admin panel, loading them as they scroll near. */
export function ProductImage({ src, alt, className = '', onError }: ProductImageProps) {
  const uploadId = uploadedImageId(src);
  const [resolved, setResolved] = useState<{ id: string; url: string } | null>(null);
  const placeholder = useRef<HTMLDivElement>(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (!uploadId) return;
    let active = true;
    const load = () =>
      import('../lib/productImages')
        .then((m) => m.loadProductImage(uploadId))
        .then((url) => active && setResolved({ id: uploadId, url }))
        .catch(() => active && onErrorRef.current?.());

    const el = placeholder.current;
    if (!el || !('IntersectionObserver' in window)) {
      load();
      return () => {
        active = false;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(el);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [uploadId]);

  const url = uploadId ? (resolved?.id === uploadId ? resolved.url : null) : src;
  if (!url) {
    return <div ref={placeholder} role="img" aria-label={alt} className={`${className} bg-[#16233A]/60 animate-pulse`} />;
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={onError}
      className={className}
    />
  );
}
