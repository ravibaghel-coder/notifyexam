'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, FileText, BookOpen, Users, TrendingUp, ArrowRight } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { AdminStats } from '@/types';
import { Skeleton } from '@/components/shared/Skeleton';

function StatCard({
  label, value, icon: Icon, color, href,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  href: string;
}) {
  return (
    <Link href={href} className="bg-card border rounded-xl p-6 card-hover group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-3xl font-bold">{value.toLocaleString()}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <div className="flex items-center gap-1 mt-4 text-xs text-muted-foreground group-hover:text-primary transition-colors">
        Manage <ArrowRight className="h-3 w-3" />
      </div>
    </Link>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then((r) => setStats(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  const CARDS = [
    { label: 'Total Users', key: 'users' as const, icon: Users, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400', href: '/admin/users' },
    { label: 'Notifications', key: 'exams' as const, icon: Bell, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400', href: '/admin/notifications' },
    { label: 'Results', key: 'results' as const, icon: FileText, color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400', href: '/admin/results' },
    { label: 'Admit Cards', key: 'admitCards' as const, icon: BookOpen, color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400', href: '/admin/admit-cards' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Manage all content from one place</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border rounded-xl p-6 space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
              </div>
            ))
          : CARDS.map(({ label, key, icon, color, href }) => (
              <StatCard
                key={key}
                label={label}
                value={stats?.[key] ?? 0}
                icon={icon}
                color={color}
                href={href}
              />
            ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="font-semibold text-lg mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { href: '/admin/notifications', label: 'Add Notification', icon: Bell, desc: 'Post a new exam notification' },
            { href: '/admin/results', label: 'Add Result', icon: FileText, desc: 'Publish an exam result' },
            { href: '/admin/admit-cards', label: 'Add Admit Card', icon: BookOpen, desc: 'Upload a new admit card' },
            { href: '/admin/categories', label: 'Manage Categories', icon: Users, desc: 'Add or remove categories' },
          ].map(({ href, label, icon: Icon, desc }) => (
            <Link
              key={href}
              href={href}
              className="bg-card border rounded-xl p-5 card-hover group"
            >
              <Icon className="h-6 w-6 text-primary mb-3" />
              <p className="font-semibold text-sm group-hover:text-primary transition-colors">{label}</p>
              <p className="text-xs text-muted-foreground mt-1">{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
