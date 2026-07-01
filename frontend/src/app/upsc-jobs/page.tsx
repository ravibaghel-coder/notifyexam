import { Metadata } from 'next';
import { CategoryPage } from '@/components/shared/CategoryPage';

export const metadata: Metadata = {
  title: 'UPSC Jobs 2024 – CSE, CDS, NDA, CAPF & ESE Notifications',
  description:
    'Latest UPSC exam notifications 2024 – IAS, IPS, IFS Civil Services, CDS, NDA, CAPF, ESE. Check syllabus, eligibility, dates and apply online.',
  keywords: ['UPSC 2024', 'IAS exam', 'Civil Services', 'UPSC CSE', 'CDS', 'NDA', 'CAPF'],
  openGraph: {
    title: 'UPSC Jobs 2024 – Civil Services & More',
    description: 'All UPSC exam notifications, results and admit cards in one place.',
  },
};

export default function UPSCJobsPage() {
  return (
    <CategoryPage
      categorySlug="upsc"
      title="UPSC Jobs 2024"
      description="Union Public Service Commission – IAS, IPS, IFS, CDS, NDA, CAPF, ESE"
      icon="🏛️"
      color="purple"
      highlights={[
        { label: 'UPSC CSE', desc: 'Civil Services (IAS/IPS/IFS)' },
        { label: 'CDS', desc: 'Combined Defence Services' },
        { label: 'NDA', desc: 'National Defence Academy' },
        { label: 'CAPF', desc: 'Central Armed Police Forces' },
      ]}
    />
  );
}
