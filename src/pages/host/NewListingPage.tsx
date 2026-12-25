import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { PropertyForm } from '../../components/host/PropertyForm';
import { usePageTitle } from '../../lib/hooks';

export default function NewListingPage() {
  usePageTitle('New listing');
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl">
        <PropertyForm onSaved={() => navigate('/owner')} />
      </div>
    </AppLayout>
  );
}
