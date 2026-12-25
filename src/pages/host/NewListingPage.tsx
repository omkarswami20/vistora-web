import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { PropertyForm } from '../../components/host/PropertyForm';

export default function NewListingPage() {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <PropertyForm onCreated={(id) => navigate(`/properties/${id}`)} />
      </div>
    </AppLayout>
  );
}
