import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDeletePropertyMutation, useUpdatePropertyMutation } from '../../store/propertyApi';
import { Alert, Confirm } from '../ui/Feedback';
import { GuideEditor } from './GuideEditor';
import { apiError } from '../../utils/apiError';
import type { PropertySummary } from '../../types/property.types';

export function ListingActions({ property }: { property: PropertySummary }) {
  const [confirming, setConfirming] = useState(false);
  const [guide, setGuide] = useState(false);
  const [remove, deleting] = useDeletePropertyMutation();
  const [update, updating] = useUpdatePropertyMutation();
  const paused = property.is_active === false;
  const error = deleting.error ?? updating.error;

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        <Link to={`/owner/properties/${property.id}/edit`} className="btn-outline btn-sm">Edit</Link>
        <button onClick={() => void update({ id: property.id, is_active: paused })} disabled={updating.isLoading} className="btn-outline btn-sm">{paused ? 'Publish' : 'Pause'}</button>
        <button onClick={() => setGuide(true)} className="btn-outline btn-sm">Arrival guide</button>
        <button onClick={() => setConfirming(true)} className="btn-ghost btn-sm">Delete</button>
      </div>
      {error && <div className="mt-2"><Alert>{apiError(error)}</Alert></div>}
      {guide && <GuideEditor propertyId={property.id} onClose={() => setGuide(false)} />}
      {confirming && (
        <Confirm
          title="Delete this listing?"
          message={`"${property.title}" is removed from the site and open requests are declined. This cannot be undone.`}
          action="Delete listing"
          busy={deleting.isLoading}
          onClose={() => setConfirming(false)}
          onConfirm={() => void remove(property.id).then(() => setConfirming(false))}
        />
      )}
    </div>
  );
}
