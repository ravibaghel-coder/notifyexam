'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Filter, SortAsc } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider } from '@/lib/auth';
import { ExamCard } from '@/components/notifications/ExamCard';
import { ExamCardSkeleton } from '@/components/shared/Skeleton';
import { SearchBar } from '@/components/shared/SearchBar';
import { Pagination } from '@/components/shared/Pagination';
import { examsAPI } from '@/lib/api';
import { Exam, Category, PaginatedResponse } from '@/types';
import { toast } from 'sonner';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'expired', label: 'Expired' },
];

const SORT_OPTIONS = [
  { value: 'createdAt-desc', label: 'Newest First' },
  { value: 'applicationEnd-asc', label: 'Last Date (Soon)' },
  { value: 'vacancies-desc', label: 'Most Vacancies' },
];

export default function NotificationsPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const [exams, setExams] = useState<Exam[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const search = sp.get('search') || '';
  const category = sp.get('category') || '';
  const status = sp.get('status') || '';
  const sort = sp.get('sort') || 'createdAt-desc';
  const page = parseInt(sp.get('page') || '1');

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(sp.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    if ('search' in updates || 'category' in updates || 'status' in updates) {
      params.set('page', '1');
    }
    router.push(`/notifications?${params.toString()}`);
  };

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const [sortField, sortOrder] = sort.split('-');
      const res = await examsAPI.getAll({ search, category, status, sort: sortField, order: sortOrder, page, limit: 12 });
      const data: PaginatedResponse<Exam> = res.data;
      setExams(data.data);
      setMeta(data.meta);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [search, category, status, sort, page]);

  useEffect(() => {
    fetchExams();
    // Load categories once
    examsAPI.getCategories().then((r) => setCategories(r.data.data)).catch(() => {});
  }, [fetchExams]);

  const handleSave = async (examId: string) => {
    try {
      if (savedIds.has(examId)) {
        await examsAPI.unsave(examId);
        setSavedIds((prev) => { const s = new Set(prev); s.delete(examId); return s; });
        toast.success('Removed from saved');
      } else {
        await examsAPI.save(examId);
        setSavedIds((prev) => new Set(prev).add(examId));
        toast.success('Exam saved!');
      }
    } catch {
      toast.error('Please login to save exams');
    }
  };

  return (
    <AuthProvider>
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-1">Government Job Notifications</h1>
            <p className="text-muted-foreground">
              {meta.total > 0 ? `${meta.total.toLocaleString()} notifications found` : 'Search and filter government job notifications'}
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-4 mb-8">
            <SearchBar
              value={search}
              placeholder="Search SSC CGL, IBPS PO, Railway..."
              onSearch={(q) => updateParams({ search: q })}
            />

            <div className="flex flex-wrap gap-3">
              {/* Category Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={category}
                  onChange={(e) => updateParams({ category: e.target.value })}
                  className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <select
                value={status}
                onChange={(e) => updateParams({ status: e.target.value })}
                className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <SortAsc className="h-4 w-4 text-muted-foreground" />
                <select
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                  className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Exam Grid */}
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 9 }).map((_, i) => <ExamCardSkeleton key={i} />)}
            </div>
          ) : exams.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold mb-1">No notifications found</h3>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {exams.map((exam) => (
                <ExamCard
                  key={exam.id}
                  exam={exam}
                  onSave={handleSave}
                  isSaved={savedIds.has(exam.id)}
                />
              ))}
            </div>
          )}

          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(p) => updateParams({ page: String(p) })}
          />
        </div>
      </MainLayout>
    </AuthProvider>
  );
}
