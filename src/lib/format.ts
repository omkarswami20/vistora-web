export const formatPrice = (value: string | number) =>
  `₹${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

// Dates travel as YYYY-MM-DD. Format them in UTC so no time zone can shift the day.
export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const today = () => new Date().toLocaleDateString('en-CA');

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10);

export const nightsBetween = (from: string, to: string) =>
  from && to ? Math.round((Date.parse(to) - Date.parse(from)) / 86400000) : 0;

const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '');

// Uploaded photos come as /api/... paths; external links are used as they are.
export const imageSrc = (url: string) => (url.startsWith('/') ? `${API_ORIGIN}${url}` : url);
