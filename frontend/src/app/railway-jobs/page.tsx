import { Metadata } from 'next';
import { CategoryPage } from '@/components/shared/CategoryPage';

export const metadata: Metadata = {
  title: 'Railway Jobs 2024 – RRB NTPC, Group D, ALP & RPF Notifications',
  description:
    'Latest Indian Railway job notifications 2024 – RRB NTPC, RRB Group D, ALP, Technician, RPF Constable & SI. Check vacancies, eligibility and apply online.',
  keywords: ['railway jobs', 'RRB NTPC 2024', 'RRB Group D', 'ALP', 'RPF', 'Indian Railways'],
  openGraph: {
    title: 'Railway Jobs 2024 – Latest RRB Notifications',
    description: 'All Indian Railway exam notifications, results and admit cards.',
  },
};

export default function RailwayJobsPage() {
  return (
    <CategoryPage
      categorySlug="railway"
      title="Railway Jobs 2024"
      description="Indian Railways – RRB NTPC, Group D, ALP, Technician, RPF and more"
      icon="🚂"
      color="green"
      highlights={[
        { label: 'RRB NTPC', desc: 'Non-Technical Popular Categories' },
        { label: 'RRB Group D', desc: 'Level 1 posts' },
        { label: 'RRB ALP', desc: 'Assistant Loco Pilot' },
        { label: 'RPF', desc: 'Railway Protection Force' },
      ]}
    />
  );
}
