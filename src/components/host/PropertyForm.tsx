import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useCreatePropertyMutation, useGenerateDescriptionMutation, useGetAmenitiesQuery, useUpdatePropertyMutation } from '../../store/propertyApi';
import { useAppSelector } from '../../store/hooks';
import { Alert } from '../ui/Feedback';
import { Icon } from '../ui/Icon';
import { PhotoUploader } from './PhotoUploader';
import { apiError } from '../../utils/apiError';
import type { PropertyDetails } from '../../types/property.types';

const empty = { title: '', location: '', price: '', guests: '2', highlights: '', description: '', images: [] as string[], amenityIds: [] as number[] };
type Form = typeof empty;

const fromListing = (p: PropertyDetails): Form => ({
  ...empty,
  title: p.title,
  location: p.location,
  price: String(Number(p.price_per_night)),
  guests: String(p.max_guests),
  description: p.description ?? '',
  images: p.images.map((i) => i.url),
  amenityIds: p.amenities.map((a) => a.id),
});

function Section({ step, title, hint, children }: { step: number; title: string; hint: string; children: ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="flex items-center gap-3 text-xl font-semibold"><span className="grid size-7 place-items-center rounded-full bg-brand-soft text-sm text-brand">{step}</span>{title}</h2>
      <p className="mt-1 text-sm text-ink-soft">{hint}</p>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

// Creates a listing, or edits `property` when one is given.
export function PropertyForm({ property, onSaved }: { property?: PropertyDetails; onSaved: () => void }) {
  const userId = useAppSelector((s) => s.auth.user?.id);
  // A new listing is kept as a draft, so leaving the page loses nothing.
  const draftKey = property ? null : `vistora:draft:${userId}`;
  const [form, setForm] = useState<Form>(() => {
    if (property) return fromListing(property);
    const saved = draftKey && localStorage.getItem(draftKey);
    return saved ? { ...empty, ...(JSON.parse(saved) as Partial<Form>) } : empty;
  });
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previous, setPrevious] = useState<string | null>(null);
  const [error, setError] = useState('');

  const amenities = useGetAmenitiesQuery().data?.amenities ?? [];
  const [generate, { isLoading: isGenerating }] = useGenerateDescriptionMutation();
  const [create, { isLoading: isCreating }] = useCreatePropertyMutation();
  const [update, { isLoading: isUpdating }] = useUpdatePropertyMutation();
  const saving = isCreating || isUpdating;

  const set = (changes: Partial<Form>) => {
    setDirty(true);
    setForm((current) => ({ ...current, ...changes }));
  };
  const field = (name: 'title' | 'location' | 'price' | 'guests' | 'highlights' | 'description') => ({
    value: form[name],
    onChange: (e: { target: { value: string } }) => set({ [name]: e.target.value }),
  });

  useEffect(() => {
    if (draftKey && dirty) localStorage.setItem(draftKey, JSON.stringify(form));
  }, [draftKey, dirty, form]);
  useEffect(() => {
    if (!dirty || draftKey) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, draftKey]);

  const discard = () => {
    if (draftKey) localStorage.removeItem(draftKey);
    setForm(property ? fromListing(property) : empty);
    setDirty(false);
  };

  const writeWithAi = async () => {
    setError('');
    try {
      const { description } = await generate({
        title: form.title,
        location: form.location,
        max_guests: Number(form.guests) || undefined,
        amenities: amenities.filter((a) => form.amenityIds.includes(a.id)).map((a) => a.name),
        highlights: form.highlights.trim() || undefined,
      }).unwrap();
      setPrevious(form.description);
      set({ description });
    } catch (err) {
      setError(apiError(err));
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const values = {
      title: form.title,
      location: form.location,
      price_per_night: Number(form.price),
      max_guests: Number(form.guests),
      amenity_ids: form.amenityIds,
      images: form.images,
    };
    const description = form.description.trim();
    try {
      // An edit sends an empty description on purpose: it clears the old one.
      if (property) await update({ id: property.id, ...values, description }).unwrap();
      else await create({ ...values, description: description || undefined }).unwrap();
      if (draftKey) localStorage.removeItem(draftKey);
      onSaved();
    } catch (err) {
      setError(apiError(err));
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{property ? 'Edit listing' : 'List your place'}</h1>
        {!property && JSON.stringify(form) !== JSON.stringify(empty) && <button type="button" onClick={discard} className="btn-ghost btn-sm">Discard draft</button>}
      </div>

      <Section step={1} title="The basics" hint="What it is and where it is.">
        <label className="field">Title<input {...field('title')} required minLength={3} maxLength={100} placeholder="Lake view cottage" className="input" /></label>
        <label className="field">Location<input {...field('location')} required minLength={2} maxLength={150} placeholder="Lonavala, Maharashtra" className="input" /></label>
        <div className="grid grid-cols-2 gap-4">
          <label className="field">Price per night (₹)<input {...field('price')} required type="number" min={100} max={1000000} step="0.01" className="input" /></label>
          <label className="field">Max people<input {...field('guests')} required type="number" min={1} max={50} className="input" /></label>
        </div>
      </Section>

      <Section step={2} title="Photos" hint="Listings with bright, wide photos get noticed.">
        <PhotoUploader urls={form.images} onChange={(images) => set({ images })} onBusy={setUploading} />
      </Section>

      <Section step={3} title="Amenities" hint="Pick everything tourists can use.">
        <div className="flex flex-wrap gap-2">
          {amenities.map((a) => {
            const on = form.amenityIds.includes(a.id);
            return <button key={a.id} type="button" aria-pressed={on} onClick={() => set({ amenityIds: on ? form.amenityIds.filter((id) => id !== a.id) : [...form.amenityIds, a.id] })} className={`chip ${on ? 'chip-on' : ''}`}>{a.name}</button>;
          })}
        </div>
      </Section>

      <Section step={4} title="Description" hint="Write it yourself, or let AI draft it and then check it.">
        <label className="field">Highlights for the AI (optional)<input {...field('highlights')} maxLength={500} placeholder="Two bedrooms, quiet street, sunset terrace" className="input" /></label>
        <button type="button" onClick={() => void writeWithAi()} disabled={form.title.trim().length < 3 || form.location.trim().length < 2 || isGenerating} className="btn-outline">
          <Icon name="sparkle" className="size-4 text-brand" /> {isGenerating ? 'Writing…' : form.description ? 'Rewrite with AI' : 'Write with AI'}
        </button>
        <label className="field">Description<textarea {...field('description')} rows={6} maxLength={2000} className="input" /></label>
        <div className="flex justify-between text-xs text-ink-soft">
          {previous !== null ? <button type="button" onClick={() => { set({ description: previous }); setPrevious(null); }} className="font-semibold text-brand">Undo AI text</button> : <span>AI drafts can be wrong.</span>}
          <span>{form.description.length} / 2000</span>
        </div>
      </Section>

      {error && <Alert>{error}</Alert>}
      <div className="sticky bottom-3 flex justify-end gap-2 rounded-2xl border border-line bg-card/95 p-3 shadow-lift backdrop-blur">
        <button type="submit" disabled={saving || uploading} className="btn-primary px-8">{saving ? 'Saving…' : property ? 'Save changes' : 'Publish listing'}</button>
      </div>
    </form>
  );
}
