import { Metadata } from 'next';
import { CategoryPage } from '@/components/shared/CategoryPage';

export const metadata: Metadata = {
  title: 'Police Jobs 2024 – Constable, SI, Inspector & State Police Notifications',
  description:
    'Latest police job notifications 2024 – SSC GD Constable, CISF, BSF, CRPF, State Police SI, Inspector. Check eligibility, physical standards and apply.',
  keywords: ['police jobs 2024', 'constable vacancy', 'SI recruitment', 'CRPF', 'BSF', 'CISF'],
  openGraph: {
    title: 'Police Jobs 2024 – Constable & SI Notifications',
    description: 'All police exam notifications, results and admit cards.',
  },
};

export default function PoliceJobsPage() {
  return (
    <CategoryPage
      categorySlug="police"
      title="Police Jobs 2024"
      description="Central & State Police – Constable, Sub-Inspector, Inspector and more"
      icon="👮"
      color="red"
      highlights={[
        { label: 'SSC GD', desc: 'GD Constable in CAPFs' },
        { label: 'CRPF', desc: 'Central Reserve Police Force' },
        { label: 'BSF', desc: 'Border Security Force' },
        { label: 'State Police', desc: 'SI & Constable' },
      ]}
    />
  );
}
