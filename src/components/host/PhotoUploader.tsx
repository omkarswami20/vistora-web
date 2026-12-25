import { useState } from 'react';
import { Photo } from '../property/Photo';
import { Alert } from '../ui/Feedback';
import { Icon } from '../ui/Icon';
import { useUploadPhotoMutation } from '../../store/propertyApi';
import { apiError } from '../../utils/apiError';

// Phone photos are huge: shrink to at most 1600px wide before sending.
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode'))), 'image/jpeg', 0.84));
}

export function PhotoUploader({ urls, onChange, onBusy }: { urls: string[]; onChange: (urls: string[]) => void; onBusy: (busy: boolean) => void }) {
  const [upload] = useUploadPhotoMutation();
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');

  const add = async (files: File[]) => {
    setError('');
    onBusy(true);
    let next = urls;
    const chosen = files.slice(0, 20 - urls.length);
    try {
      for (const [i, file] of chosen.entries()) {
        setProgress(`Uploading ${i + 1} of ${chosen.length}…`);
        const { url } = await upload(await shrink(file)).unwrap();
        next = [...next, url];
        onChange(next);
      }
    } catch (err) {
      setError(apiError(err, 'That file could not be read as a photo.'));
    } finally {
      setProgress('');
      onBusy(false);
    }
  };

  return (
    <div>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); void add([...e.dataTransfer.files]); }}
        className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-line bg-paper px-4 py-8 text-center transition hover:border-ink"
      >
        <Icon name="upload" className="size-7 text-brand" />
        <span className="mt-2 text-sm font-semibold">{progress || 'Drop photos here or click to choose'}</span>
        <span className="text-xs text-ink-soft">JPEG, PNG or WebP. The first photo is the cover. Up to 20.</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={Boolean(progress)} onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
      </label>
      {error && <div className="mt-2"><Alert>{error}</Alert></div>}
      {urls.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {urls.map((url, i) => (
            <li key={url} className="relative overflow-hidden rounded-xl">
              <Photo url={url} label={`Photo ${i + 1}`} className="aspect-square w-full" />
              {i === 0 ? (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">COVER</span>
              ) : (
                <button type="button" onClick={() => onChange([url, ...urls.filter((u) => u !== url)])} className="absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold">Make cover</button>
              )}
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(urls.filter((u) => u !== url))} className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-white/90"><Icon name="close" className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
