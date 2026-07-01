'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { BookOpen, Download, Calendar, Building2 } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider } from '@/lib/auth';
import { SearchBar } from '@/components/shared/SearchBar';
import { Pagination } from '@/components/shared/Pagination';
import { Skeleton } from '@/components/shared/Skeleton';
import { admitCardsAPI } from '@/lib/api';
import { AdmitCard } from '@/types';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

function AdmitCardItem({ card }: { card: AdmitCard }) {
  return (
    <div className="bg-card border rounded-xl p-5 card-hover flex items-start justify-between gap-4">
      <div className="flex items-start gap-4 min-w-0">
        <div className="flex-shrink-0 p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/30">
          <BookOpen className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold leading-tight line-clamp-2 mb-1">{card.title}</h3>
          {card.exam && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2">
              <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{card.exam.department}</span>
            </div>
          )}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              Released: {formatDate(card.publishedAt)}
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium">
              Available
            </span>
          </div>
        </div>
      </div>
      <a
        href={card.pdfUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition-colors"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Download</span>
      </a>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="bg-card border rounded-xl p-5 flex items-start gap-4">
      <Skeleton className="h-10 w-10 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
      <Skeleton className="h-9 w-24 flex-shrink-0" />
    </div>
  );
}

export default function AdmitCardsPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const [cards, setCards] = useState<AdmitCard[]>([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const search = sp.get('search') || '';
  const page = parseInt(sp.get('page') || '1');

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(sp.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    if ('search' in updates) params.set('page', '1');
    router.push(`/admit-cards?${params.toString()}`);
  };

  const fetchCards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await admitCardsAPI.getAll({ search, page, limit: 15 });
      setCards(res.data.data);
      setMeta(res.data.meta);
    } catch {
      toast.error('Failed to load admit cards');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => { fetchCards(); }, [fetchCards]);

  return (
    <AuthProvider>
      <MainLayout>
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/30">
                <BookOpen className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <h1 className="text-3xl font-bold">Admit Cards</h1>
            </div>
            <p className="text-muted-foreground">
              {meta.total > 0
                ? `${meta.total.toLocaleString()} admit cards available`
                : 'Download your government exam admit cards / hall tickets'}
            </p>
          </div>

          <SearchBar
            value={search}
            placeholder="Search RRB NTPC Admit Card, SSC MTS Hall Ticket..."
            onSearch={(q) => updateParams({ search: q })}
            className="mb-8"
          />

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : cards.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <div className="text-5xl mb-4">🎫</div>
              <h3 className="text-lg font-semibold mb-1">No admit cards found</h3>
              <p className="text-sm">Try a different search term</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cards.map((card) => (
                <AdmitCardItem key={card.id} card={card} />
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
