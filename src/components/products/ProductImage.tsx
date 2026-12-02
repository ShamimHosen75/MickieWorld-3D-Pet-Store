import { useState } from 'react';
import { PawIcon } from '../ui/Icons';

/** Product image with graceful fallback when an image is missing. */
export function ProductImage({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`grid place-items-center bg-muted text-sage ${className}`} role="img" aria-label={alt}>
        <PawIcon className="size-10" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" width={600} height={600} onError={() => setFailed(true)} className={className} />;
}
