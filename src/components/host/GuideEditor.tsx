import { useState, type FormEvent } from 'react';
import { Alert, Modal } from '../ui/Feedback';
import { useGetGuideQuery, useSaveGuideMutation } from '../../store/bookingApi';
import { apiError } from '../../utils/apiError';
import type { Guide } from '../../types/booking.types';

function GuideForm({ propertyId, guide, onClose }: { propertyId: number; guide: Guide | null; onClose: () => void }) {
  const [form, setForm] = useState({
    address: guide?.address ?? '',
    check_in_time: guide?.check_in_time ?? '14:00',
    check_out_time: guide?.check_out_time ?? '11:00',
    wifi: guide?.wifi ?? '',
    house_rules: guide?.house_rules ?? '',
  });
  const [save, { isLoading, error }] = useSaveGuideMutation();
  const field = (name: keyof typeof form) => ({
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await save({ propertyId, ...form });
    if (!('error' in result)) onClose();
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-3">
      <p className="text-sm text-ink-soft">Only tourists with a confirmed stay see this.</p>
      <label className="field">Exact address<textarea {...field('address')} required minLength={5} maxLength={300} rows={2} className="input" /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="field">Check-in from<input type="time" {...field('check_in_time')} required className="input" /></label>
        <label className="field">Check-out by<input type="time" {...field('check_out_time')} required className="input" /></label>
      </div>
      <label className="field">Wi-Fi name and password<input {...field('wifi')} maxLength={150} className="input" /></label>
      <label className="field">House rules<textarea {...field('house_rules')} maxLength={1000} rows={3} className="input" /></label>
      {error && <Alert>{apiError(error)}</Alert>}
      <button type="submit" disabled={isLoading} className="btn-primary w-full">{isLoading ? 'Saving…' : 'Save guide'}</button>
    </form>
  );
}

export function GuideEditor({ propertyId, onClose }: { propertyId: number; onClose: () => void }) {
  const { data, error } = useGetGuideQuery(propertyId, { refetchOnMountOrArgChange: true });

  return (
    <Modal title="Arrival guide" onClose={onClose}>
      {error && <Alert>{apiError(error)}</Alert>}
      {data ? <GuideForm propertyId={propertyId} guide={data.guide} onClose={onClose} /> : !error && <div className="skeleton h-48" />}
    </Modal>
  );
}
