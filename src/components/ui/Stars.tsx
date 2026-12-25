export function Stars({ value }: { value: number }) {
  return (
    <span className="text-amber-500" role="img" aria-label={`${value} out of 5 stars`}>
      {'★'.repeat(value)}
      <span className="text-line">{'★'.repeat(5 - value)}</span>
    </span>
  );
}

export function Rating({ value, count }: { value?: number | null; count?: number }) {
  if (!value) return <span className="shrink-0 text-xs font-semibold text-forest">New</span>;
  return (
    <span className="shrink-0 text-sm font-semibold">
      <span className="text-amber-500">★</span> {value.toFixed(1)} <span className="font-normal text-ink-soft">({count})</span>
    </span>
  );
}
