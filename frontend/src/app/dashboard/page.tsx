'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bookmark, User, Bell, Settings, LogOut,
  Loader2, Calendar, Briefcase, ExternalLink,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider, useAuth } from '@/lib/auth';
import { examsAPI } from '@/lib/api';
import { Exam } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Skeleton } from '@/components/shared/Skeleton';

type Tab = 'saved' | 'profile' | 'settings';

function DashboardContent() {
  const router = useRouter();
  const { user, logout, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('saved');
  const [savedExams, setSavedExams] = useState<Exam[]>([]);
  const [loadingExams, setLoadingExams] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!user) return;
    examsAPI.getSaved()
      .then((r) => setSavedExams(r.data.data))
      .catch(() => toast.error('Failed to load saved exams'))
      .finally(() => setLoadingExams(false));
  }, [user]);

  const handleUnsave = async (examId: string) => {
    try {
      await examsAPI.unsave(examId);
      setSavedExams((prev) => prev.filter((e) => e.id !== examId));
      toast.success('Removed from saved');
    } catch {
      toast.error('Failed to remove exam');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const TABS = [
    { id: 'saved' as Tab, label: 'Saved Exams', icon: Bookmark, count: savedExams.length },
    { id: 'profile' as Tab, label: 'Profile', icon: User },
    { id: 'settings' as Tab, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground text-xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground text-sm">{user.email}</p>
            {user.role === 'ADMIN' && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium mt-1 inline-block">
                Admin
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => { logout(); router.push('/'); }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm text-muted-foreground hover:bg-muted transition-colors"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl mb-8 w-fit">
        {TABS.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === id
                ? 'bg-background shadow text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
            {count !== undefined && (
              <span className={cn(
                'text-xs px-1.5 py-0.5 rounded-full',
                activeTab === id ? 'bg-primary/10 text-primary' : 'bg-muted-foreground/20 text-muted-foreground'
              )}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Saved Exams Tab ──────────────────────────────────── */}
      {activeTab === 'saved' && (
        <div>
          {loadingExams ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-card border rounded-xl p-5 flex gap-4">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                  <Skeleton className="h-9 w-20 flex-shrink-0" />
                </div>
              ))}
            </div>
          ) : savedExams.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Bookmark className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-semibold mb-1">No saved exams</h3>
              <p className="text-sm mb-6">Save exams from the notifications page to track them here.</p>
              <Link
                href="/notifications"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors"
              >
                Browse Notifications
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {savedExams.map((exam) => (
                <div key={exam.id} className="bg-card border rounded-xl p-5 flex items-start gap-4 card-hover">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {exam.category?.name}
                      </span>
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        exam.status === 'ACTIVE' ? 'exam-badge-active' : 'exam-badge-expired'
                      )}>
                        {exam.status}
                      </span>
                    </div>
                    <h3 className="font-semibold line-clamp-1">{exam.title}</h3>
                    <p className="text-sm text-muted-foreground">{exam.department}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5" />
                        {exam.vacancies.toLocaleString()} posts
                      </span>
                      <span className="flex items-center gap-1 text-red-600">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(exam.applicationEnd)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Link
                      href={`/notifications/${exam.slug}`}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-lg hover:bg-muted transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View
                    </Link>
                    <button
                      onClick={() => handleUnsave(exam.id)}
                      className="px-3 py-1.5 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Profile Tab ──────────────────────────────────────── */}
      {activeTab === 'profile' && (
        <div className="bg-card border rounded-2xl p-6 max-w-lg">
          <h2 className="font-semibold text-lg mb-6">Profile Information</h2>
          <div className="space-y-4">
            {[
              { label: 'Full Name', value: user.name },
              { label: 'Email', value: user.email },
              { label: 'Role', value: user.role },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-muted-foreground">
              To update your profile information, contact support at support@notifyexam.com
            </p>
          </div>
        </div>
      )}

      {/* ── Settings Tab ─────────────────────────────────────── */}
      {activeTab === 'settings' && (
        <div className="bg-card border rounded-2xl p-6 max-w-lg">
          <h2 className="font-semibold text-lg mb-6">Notification Preferences</h2>
          <div className="space-y-4">
            {[
              { label: 'New exam notifications', desc: 'Get notified when a new exam is posted' },
              { label: 'Result alerts', desc: 'Notify me when results are published' },
              { label: 'Admit card reminders', desc: 'Remind me when admit cards are available' },
              { label: 'Last date reminders', desc: 'Alert 3 days before application deadline' },
            ].map(({ label, desc }) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-9 h-5 bg-muted rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                </label>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t">
            <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-4 w-4" /> Email notifications: Coming soon
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthProvider>
      <MainLayout>
        <DashboardContent />
      </MainLayout>
    </AuthProvider>
  );
}
