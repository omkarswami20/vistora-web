import { useState } from 'react';
import { imageSrc } from '../../lib/format';

// A listing photo, with a warm placeholder when there is none or the link is broken.
export function Photo({ url, label, className = '' }: { url?: string | null; label: string; className?: string }) {
  const [broken, setBroken] = useState<string>();

  if (!url || url === broken) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-brand-soft via-line to-emerald-100 font-display text-4xl text-forest/60 ${className}`} role="img" aria-label={label}>
        {label.charAt(0).toUpperCase()}
      </div>
    );
  }

  return <img src={imageSrc(url)} alt={label} loading="lazy" onError={() => setBroken(url)} className={`object-cover ${className}`} />;
}
