import { Metadata } from 'next';
import { CategoryPage } from '@/components/shared/CategoryPage';

export const metadata: Metadata = {
  title: 'Banking Jobs 2024 – IBPS PO, Clerk, SBI, RBI Notifications',
  description:
    'Latest banking job notifications 2024 – IBPS PO, IBPS Clerk, SBI PO, SBI Clerk, RBI Grade B, RBI Assistant. Check eligibility, vacancies and apply online.',
  keywords: ['banking jobs 2024', 'IBPS PO', 'SBI PO', 'IBPS Clerk', 'RBI Grade B', 'bank jobs'],
  openGraph: {
    title: 'Banking Jobs 2024 – IBPS, SBI, RBI Notifications',
    description: 'All banking exam notifications, results and admit cards.',
  },
};

export default function BankingJobsPage() {
  return (
    <CategoryPage
      categorySlug="banking"
      title="Banking Jobs 2024"
      description="IBPS, SBI, RBI, NABARD – PO, Clerk, Grade B, SO and more"
      icon="🏦"
      color="amber"
      highlights={[
        { label: 'IBPS PO', desc: 'Probationary Officer' },
        { label: 'SBI PO', desc: 'State Bank PO' },
        { label: 'IBPS Clerk', desc: 'Clerical Cadre' },
        { label: 'RBI Grade B', desc: 'Reserve Bank Officer' },
      ]}
    />
  );
}
