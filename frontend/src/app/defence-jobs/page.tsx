import { Metadata } from 'next';
import { CategoryPage } from '@/components/shared/CategoryPage';

export const metadata: Metadata = {
  title: 'Defence Jobs 2024 – Army, Navy, Air Force, NDA & CDS Notifications',
  description:
    'Latest defence job notifications 2024 – Indian Army, Navy, Air Force, NDA, CDS, AFCAT, Agniveer. Check eligibility, medical standards and apply online.',
  keywords: ['defence jobs 2024', 'army recruitment', 'Navy', 'Air Force', 'NDA', 'CDS', 'Agniveer'],
  openGraph: {
    title: 'Defence Jobs 2024 – Army, Navy & Air Force',
    description: 'All defence exam notifications, results and admit cards.',
  },
};

export default function DefenceJobsPage() {
  return (
    <CategoryPage
      categorySlug="defence"
      title="Defence Jobs 2024"
      description="Indian Army, Navy, Air Force – Officer & Soldier entry, NDA, CDS, Agniveer"
      icon="🎖️"
      color="slate"
      highlights={[
        { label: 'NDA', desc: 'National Defence Academy' },
        { label: 'CDS', desc: 'Combined Defence Services' },
        { label: 'AFCAT', desc: 'Air Force Common Admission' },
        { label: 'Agniveer', desc: 'Army/Navy/Air Force' },
      ]}
    />
  );
}
