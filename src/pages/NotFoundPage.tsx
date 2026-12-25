import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { EmptyState } from '../components/ui/Feedback';
import { usePageTitle } from '../lib/hooks';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <AppLayout>
      <EmptyState title="We can't find that page" text="The address may be mistyped." action={<Link to="/explore" className="btn-primary">Explore stays</Link>} />
    </AppLayout>
  );
}
