import { Metadata } from 'next';
import { CategoryPage } from '@/components/shared/CategoryPage';

export const metadata: Metadata = {
  title: 'SSC Jobs 2024 – Latest SSC Notifications, Vacancy & Results',
  description:
    'Get latest SSC job notifications 2024 – SSC CGL, CHSL, MTS, GD Constable, CPO, Stenographer. Check eligibility, vacancies, salary and apply online.',
  keywords: ['SSC jobs', 'SSC CGL 2024', 'SSC CHSL', 'SSC MTS', 'sarkari naukri SSC'],
  openGraph: {
    title: 'SSC Jobs 2024 – Latest Notifications',
    description: 'All SSC exam notifications, results and admit cards in one place.',
  },
};

export default function SSCJobsPage() {
  return (
    <CategoryPage
      categorySlug="ssc"
      title="SSC Jobs 2024"
      description="Staff Selection Commission – CGL, CHSL, MTS, GD Constable, CPO and more"
      icon="📋"
      color="blue"
      highlights={[
        { label: 'SSC CGL', desc: 'Group B & C posts' },
        { label: 'SSC CHSL', desc: '10+2 level posts' },
        { label: 'SSC MTS', desc: 'Multi Tasking Staff' },
        { label: 'SSC GD', desc: 'GD Constable' },
      ]}
    />
  );
}
