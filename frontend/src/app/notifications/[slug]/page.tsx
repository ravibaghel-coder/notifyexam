import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Calendar, Users, Briefcase, Globe, FileText,
  GraduationCap, Clock, User, ArrowLeft, Download, ExternalLink,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider } from '@/lib/auth';
import { formatDate, getStatusBadgeClass, cn } from '@/lib/utils';
import { Exam } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function getExam(slug: string): Promise<Exam | null> {
  try {
    const res = await fetch(`${API_URL}/exams/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const exam = await getExam(params.slug);
  if (!exam) return { title: 'Notification Not Found' };

  return {
    title: `${exam.title} – Vacancy, Salary, Last Date`,
    description: `${exam.title} by ${exam.department}. ${exam.vacancies} vacancies, salary ${exam.salary}. Application ends ${formatDate(exam.applicationEnd)}.`,
    openGraph: {
      title: exam.title,
      description: `${exam.vacancies} vacancies | ${exam.salary} | Apply by ${formatDate(exam.applicationEnd)}`,
      type: 'article',
    },
  };
}

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}

function InfoRow({ icon, label, value, highlight }: InfoRowProps) {
  return (
    <div className="flex items-start gap-3 py-3 border-b last:border-0">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className={cn('font-semibold', highlight && 'text-primary')}>{value}</div>
      </div>
    </div>
  );
}

export default async function NotificationDetailPage({ params }: { params: { slug: string } }) {
  const exam = await getExam(params.slug);
  if (!exam) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: exam.title,
    description: exam.description || `${exam.title} by ${exam.department}`,
    hiringOrganization: { '@type': 'Organization', name: exam.department },
    jobLocation: { '@type': 'Place', addressCountry: 'IN' },
    baseSalary: { '@type': 'MonetaryAmount', currency: 'INR', value: exam.salary },
    employmentType: 'FULL_TIME',
    applicationDeadline: exam.applicationEnd,
    datePosted: exam.createdAt,
    totalJobOpenings: exam.vacancies,
  };

  return (
    <AuthProvider>
      <MainLayout>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Breadcrumb */}
          <Link href="/notifications" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Notifications
          </Link>

          {/* Header */}
          <div className="bg-card border rounded-xl p-6 mb-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', getStatusBadgeClass(exam.status))}>
                    {exam.status}
                  </span>
                  <span className="text-sm text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                    {exam.category?.name}
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold mb-1">{exam.title}</h1>
                <p className="text-muted-foreground">{exam.department}</p>
              </div>

              {/* Sticky Apply Button – mobile */}
              <a
                href={exam.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors"
              >
                Apply Now <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="md:col-span-2 space-y-6">
              {/* Key Stats */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Total Vacancies', value: exam.vacancies.toLocaleString(), color: 'text-blue-600' },
                  { label: 'Salary', value: exam.salary, color: 'text-green-600' },
                  { label: 'Age Limit', value: `${exam.ageMin}–${exam.ageMax} Years`, color: 'text-purple-600' },
                  { label: 'Last Date', value: formatDate(exam.applicationEnd), color: 'text-red-600' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-card border rounded-xl p-4">
                    <div className="text-xs text-muted-foreground mb-1">{label}</div>
                    <div className={cn('text-lg font-bold', color)}>{value}</div>
                  </div>
                ))}
              </div>

              {/* Detailed Info */}
              <div className="bg-card border rounded-xl p-6">
                <h2 className="font-semibold text-lg mb-4">Exam Details</h2>
                <InfoRow icon={<GraduationCap className="h-4 w-4" />} label="Qualification" value={exam.qualification} />
                <InfoRow icon={<Users className="h-4 w-4" />} label="Eligible Gender" value={exam.gender} />
                <InfoRow icon={<Calendar className="h-4 w-4" />} label="Application Start" value={formatDate(exam.applicationStart)} />
                <InfoRow icon={<Calendar className="h-4 w-4" />} label="Application End" value={formatDate(exam.applicationEnd)} highlight />
                {exam.examDate && (
                  <InfoRow icon={<Clock className="h-4 w-4" />} label="Exam Date" value={formatDate(exam.examDate)} />
                )}
                <InfoRow icon={<Globe className="h-4 w-4" />} label="Official Website" value={exam.officialWebsite} />
              </div>

              {/* Description */}
              {exam.description && (
                <div className="bg-card border rounded-xl p-6">
                  <h2 className="font-semibold text-lg mb-3">About This Exam</h2>
                  <p className="text-muted-foreground leading-relaxed">{exam.description}</p>
                </div>
              )}

              {/* Results */}
              {exam.results && exam.results.length > 0 && (
                <div className="bg-card border rounded-xl p-6">
                  <h2 className="font-semibold text-lg mb-3">Results</h2>
                  {exam.results.map((r) => (
                    <a
                      key={r.id}
                      href={r.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between py-2.5 border-b last:border-0 hover:text-primary transition-colors"
                    >
                      <span className="text-sm">{r.title}</span>
                      <Download className="h-4 w-4 flex-shrink-0" />
                    </a>
                  ))}
                </div>
              )}

              {/* Admit Cards */}
              {exam.admitCards && exam.admitCards.length > 0 && (
                <div className="bg-card border rounded-xl p-6">
                  <h2 className="font-semibold text-lg mb-3">Admit Cards</h2>
                  {exam.admitCards.map((c) => (
                    <a
                      key={c.id}
                      href={c.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between py-2.5 border-b last:border-0 hover:text-primary transition-colors"
                    >
                      <span className="text-sm">{c.title}</span>
                      <Download className="h-4 w-4 flex-shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Sticky Apply */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 sticky top-20">
                <h3 className="font-semibold mb-3">Quick Apply</h3>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vacancies</span>
                    <span className="font-semibold">{exam.vacancies.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Date</span>
                    <span className="font-semibold text-red-600">{formatDate(exam.applicationEnd)}</span>
                  </div>
                </div>
                <a
                  href={exam.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                >
                  Apply on Official Website <ExternalLink className="h-4 w-4" />
                </a>
                {exam.pdfUrl && (
                  <a
                    href={exam.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 mt-2 border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  >
                    <FileText className="h-4 w-4" /> Download Notification PDF
                  </a>
                )}
              </div>

              {/* Info Cards */}
              <div className="bg-card border rounded-xl p-5">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" /> Age Limit
                </h3>
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {exam.ageMin}–{exam.ageMax}
                </div>
                <p className="text-xs text-muted-foreground">
                  Years (as on application date). Age relaxation applicable for SC/ST/OBC as per govt rules.
                </p>
              </div>

              <div className="bg-card border rounded-xl p-5">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" /> Salary
                </h3>
                <div className="text-lg font-bold text-green-600">{exam.salary}</div>
                <p className="text-xs text-muted-foreground mt-1">Per month (Pay Matrix)</p>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    </AuthProvider>
  );
}
