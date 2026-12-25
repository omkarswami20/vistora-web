import { useState, type FormEvent } from 'react';
import {
  useCreatePropertyMutation,
  useGenerateDescriptionMutation,
  useGetAmenitiesQuery,
  useUpdatePropertyMutation,
} from '../../store/propertyApi';
import { apiError } from '../../utils/apiError';
import { inputClass, primaryButton } from '../ui';
import type { PropertyDetails } from '../../types/property.types';

const emptyForm = {
  title: '',
  location: '',
  price: '',
  guests: '2',
  highlights: '',
  description: '',
  images: '',
};

// Creates a listing, or edits `property` when one is given.
export function PropertyForm({
  property: existing,
  onSaved,
}: {
  property?: PropertyDetails;
  onSaved: (id: number) => void;
}) {
  const [form, setForm] = useState(() =>
    existing
      ? {
          title: existing.title,
          location: existing.location,
          price: String(Number(existing.price_per_night)),
          guests: String(existing.max_guests),
          highlights: '',
          description: existing.description ?? '',
          images: existing.images.map((image) => image.url).join('\n'),
        }
      : emptyForm
  );
  const [amenityIds, setAmenityIds] = useState<number[]>(() => existing?.amenities.map((a) => a.id) ?? []);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const { data } = useGetAmenitiesQuery();
  const amenities = data?.amenities ?? [];
  const [generate, { isLoading: isGenerating }] = useGenerateDescriptionMutation();
  const [createProperty, { isLoading: isCreating }] = useCreatePropertyMutation();
  const [updateProperty, { isLoading: isUpdating }] = useUpdatePropertyMutation();
  const isSaving = isCreating || isUpdating;

  const field = (name: keyof typeof emptyForm) => ({
    value: form[name],
    onChange: (e: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [name]: e.target.value })),
  });

  const canGenerate = form.title.trim().length >= 3 && form.location.trim().length >= 2;

  const handleGenerate = async () => {
    setMessage(null);
    try {
      const { description } = await generate({
        title: form.title,
        location: form.location,
        max_guests: Number(form.guests) || undefined,
        amenities: amenities.filter((a) => amenityIds.includes(a.id)).map((a) => a.name),
        highlights: form.highlights.trim() || undefined,
      }).unwrap();
      setForm((current) => ({ ...current, description }));
    } catch (error) {
      setMessage({ text: apiError(error), isError: true });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const images = form.images.split('\n').map((line) => line.trim()).filter(Boolean);
    if (images.some((url) => !/^https?:\/\//i.test(url) || url.length > 500)) {
      setMessage({ text: 'Each image must be an http(s) link of up to 500 characters.', isError: true });
      return;
    }
    try {
      const values = {
        title: form.title,
        location: form.location,
        price_per_night: Number(form.price),
        max_guests: Number(form.guests),
        amenity_ids: amenityIds,
        images,
      };
      const description = form.description.trim();
      // An edit sends an empty description on purpose: it clears the old one.
      const { property } = existing
        ? await updateProperty({ id: existing.id, ...values, description }).unwrap()
        : await createProperty({ ...values, description: description || undefined }).unwrap();
      onSaved(property.id);
    } catch (error) {
      setMessage({ text: apiError(error), isError: true });
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 rounded-xl border border-line bg-card p-5">
      <h2 className="font-display text-lg font-semibold text-ink">{existing ? 'Edit listing' : 'List a property'}</h2>

      <label className="block text-sm text-ink-soft">
        Title
        <input {...field('title')} required minLength={3} maxLength={150} className={inputClass} />
      </label>
      <label className="block text-sm text-ink-soft">
        Location
        <input {...field('location')} required minLength={2} maxLength={150} className={inputClass} />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block text-sm text-ink-soft">
          Price per night (₹)
          <input {...field('price')} required type="number" min="1" step="any" className={inputClass} />
        </label>
        <label className="block text-sm text-ink-soft">
          Max guests
          <input {...field('guests')} required type="number" min="1" max="100" className={inputClass} />
        </label>
      </div>

      <label className="block text-sm text-ink-soft">
        Photo links, one per line (optional)
        <textarea {...field('images')} rows={3} placeholder="https://…" className={inputClass} />
      </label>

      <fieldset className="text-sm text-ink-soft">
        <legend>Amenities</legend>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
          {amenities.map((a) => (
            <label key={a.id} className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={amenityIds.includes(a.id)}
                onChange={(e) =>
                  setAmenityIds((ids) => (e.target.checked ? [...ids, a.id] : ids.filter((id) => id !== a.id)))
                }
              />
              {a.name}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm text-ink-soft">
        Highlights for the AI (optional)
        <input {...field('highlights')} maxLength={500} placeholder="e.g. 2 bedrooms, quiet street" className={inputClass} />
      </label>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="description" className="text-sm text-ink-soft">
            Description
          </label>
          <button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={!canGenerate || isGenerating}
            className="rounded-lg border border-brass px-3 py-1.5 text-sm font-medium text-brass-dark disabled:opacity-50"
          >
            {isGenerating ? 'Writing…' : 'Generate with AI'}
          </button>
        </div>
        <textarea id="description" {...field('description')} rows={6} maxLength={2000} className={inputClass} />
        <p className="mt-1 text-xs text-ink-soft">AI drafts can be wrong. Check the text before saving.</p>
      </div>

      {message && (
        <p role="status" className={`text-sm ${message.isError ? 'text-error' : 'text-ink'}`}>
          {message.text}
        </p>
      )}

      <button type="submit" disabled={isSaving} className={primaryButton}>
        {isSaving ? 'Saving…' : existing ? 'Save changes' : 'Save listing'}
      </button>
    </form>
  );
}
