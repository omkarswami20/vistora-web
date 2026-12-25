import { useState } from 'react';

// A listing photo, with a plain placeholder when there is none or the URL is broken.
export function Photo({ url, label, className = '' }: { url?: string; label: string; className?: string }) {
  const [brokenUrl, setBrokenUrl] = useState<string>();

  if (!url || url === brokenUrl) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-line to-paper font-display text-3xl text-ink-soft ${className}`}
        aria-hidden="true"
      >
        {label.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img src={url} alt={label} loading="lazy" onError={() => setBrokenUrl(url)} className={`object-cover ${className}`} />
  );
}
