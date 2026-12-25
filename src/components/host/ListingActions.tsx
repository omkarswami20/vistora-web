import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDeletePropertyMutation } from '../../store/propertyApi';
import { apiError } from '../../utils/apiError';
import { secondaryButton } from '../ui';
import type { PropertySummary } from '../../types/property.types';

// Edit and delete for the host's own cards. Delete asks first, because it cannot be undone.
export function ListingActions({ property }: { property: PropertySummary }) {
  const [confirming, setConfirming] = useState(false);
  const [deleteProperty, { isLoading, error }] = useDeletePropertyMutation();

  return (
    <div className="mt-2">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink">Delete for good?</span>
          <button
            onClick={() => void deleteProperty(property.id)}
            disabled={isLoading}
            className="rounded-lg bg-error px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {isLoading ? 'Deleting…' : 'Yes, delete'}
          </button>
          <button onClick={() => setConfirming(false)} className={secondaryButton}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          {property.is_active !== false && (
            <Link to={`/host/properties/${property.id}/edit`} className={secondaryButton}>
              Edit
            </Link>
          )}
          <button onClick={() => setConfirming(true)} className={secondaryButton}>
            Delete
          </button>
        </div>
      )}
      {error && <p role="alert" className="mt-1 text-sm text-error">{apiError(error)}</p>}
    </div>
  );
}
