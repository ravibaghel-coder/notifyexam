'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider } from '@/lib/auth';
import { ExamCard } from '@/components/notifications/ExamCard';
import { ExamCardSkeleton } from '@/components/shared/Skeleton';
import { SearchBar } from '@/components/shared/SearchBar';
import { Pagination } from '@/components/shared/Pagination';
import { examsAPI } from '@/lib/api';
import { Exam } from '@/types';
import { toast } from 'sonner';

const COLOR_MAP: Record<string, string> = {
  blue:   'from-blue-600 to-blue-800',
  green:  'from-green-600 to-green-800',
  purple: 'from-purple-600 to-purple-800',
  amber:  'from-amber-500 to-amber-700',
  red:    'from-red-600 to-red-800',
  slate:  'from-slate-600 to-slate-800',
};

const BADGE_MAP: Record<string, string> = {
  blue:   'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
  green:  'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
  purple: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300',
  amber:  'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
  red:    'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
  slate:  'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
};

interface Highlight { label: string; desc: string; }

interface CategoryPageProps {
  categorySlug: string;
  title: string;
  description: string;
  icon: string;
  color?: string;
  highlights?: Highlight[];
}

export function CategoryPage({
  categorySlug, title, description, icon,
  color = 'blue', highlights = [],
}: CategoryPageProps) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage]     = useState(1);
  const [meta, setMeta]     = useState({ totalPages: 1, total: 0 });

  useEffect(() => {
    let cancelled = false;
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await examsAPI.getAll({
          category: categorySlug, search, page, limit: 12,
        });
        if (!cancelled) {
          setExams(res.data.data);
          setMeta(res.data.meta);
        }
      } catch {
        toast.error('Failed to load exams');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetch();
    return () => { cancelled = true; };
  }, [categorySlug, search, page]);

  const gradient  = COLOR_MAP[color]  ?? COLOR_MAP.blue;
  const badgeClass = BADGE_MAP[color] ?? BADGE_MAP.blue;

  return (
    <AuthProvider>
      <MainLayout>
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className={`bg-gradient-to-br ${gradient} text-white`}>
          <div className="container mx-auto px-4 py-14">
            <div className="flex items-start gap-5 mb-6">
              <span className="text-6xl flex-shrink-0">{icon}</span>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-2">{title}</h1>
                <p className="text-white/80 text-lg">{description}</p>
                {meta.total > 0 && (
                  <p className="mt-3 text-white/60 text-sm">
                    {meta.total.toLocaleString()} notifications found
                  </p>
                )}
              </div>
            </div>

            {/* Highlight badges */}
            {highlights.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {highlights.map(({ label, desc }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm"
                  >
                    <span className="font-semibold">{label}</span>
                    <span className="text-white/70 hidden sm:inline">·</span>
                    <span className="text-white/70 hidden sm:inline">{desc}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── Content ──────────────────────────────────────────── */}
        <div className="container mx-auto px-4 py-8">
          {/* Search */}
          <SearchBar
            value={search}
            placeholder={`Search ${title}...`}
            onSearch={(q) => { setSearch(q); setPage(1); }}
            className="mb-6 max-w-xl"
          />

          {/* Highlight quick-links */}
          {highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {highlights.map(({ label }) => (
                <button
                  key={label}
                  onClick={() => { setSearch(label); setPage(1); }}
                  className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors hover:opacity-80 ${badgeClass}`}
                >
                  {label}
                </button>
              ))}
              {search && (
                <button
                  onClick={() => { setSearch(''); setPage(1); }}
                  className="text-xs font-medium px-3 py-1.5 rounded-full border text-muted-foreground hover:bg-muted transition-colors"
                >
                  Clear filter
                </button>
              )}
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 9 }).map((_, i) => <ExamCardSkeleton key={i} />)}
            </div>
          ) : exams.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <span className="text-6xl block mb-4">{icon}</span>
              <h3 className="text-lg font-semibold mb-1">No {title} notifications right now</h3>
              <p className="text-sm mb-6">Check back soon — new notifications are added daily.</p>
              <Link
                href="/notifications"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Browse all notifications <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {exams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
          />
        </div>
      </MainLayout>
    </AuthProvider>
  );
}
