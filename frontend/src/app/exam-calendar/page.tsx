'use client';

import { useState, useEffect } from 'react';
import { Calendar as CalIcon, List, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider } from '@/lib/auth';
import { examsAPI } from '@/lib/api';
import { Exam } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isSameDay, isToday, addMonths, subMonths, getDay,
} from 'date-fns';
import { Skeleton } from '@/components/shared/Skeleton';
import { toast } from 'sonner';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function ExamCalendarPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'calendar' | 'table'>('calendar');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  useEffect(() => {
    const fetchExams = async () => {
      setLoading(true);
      try {
        const res = await examsAPI.getAll({ limit: 100, category: selectedCategory });
        setExams(res.data.data);
      } catch {
        toast.error('Failed to load exam calendar');
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, [selectedCategory]);

  // Filter by selected month
  const filteredExams = exams.filter((e) => {
    if (!selectedMonth) return true;
    const monthIdx = MONTHS.indexOf(selectedMonth);
    const end = new Date(e.applicationEnd);
    return end.getMonth() === monthIdx;
  });

  // Group events by date for calendar view
  const eventsByDate = new Map<string, Exam[]>();
  filteredExams.forEach((exam) => {
    const key = format(new Date(exam.applicationEnd), 'yyyy-MM-dd');
    if (!eventsByDate.has(key)) eventsByDate.set(key, []);
    eventsByDate.get(key)!.push(exam);
  });

  // Calendar grid
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = getDay(monthStart); // 0=Sun

  return (
    <AuthProvider>
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <CalIcon className="h-8 w-8 text-primary" />
                Exam Calendar
              </h1>
              <p className="text-muted-foreground mt-1">Track application deadlines and exam dates</p>
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-2 bg-muted p-1 rounded-lg self-start sm:self-auto">
              <button
                onClick={() => setView('calendar')}
                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  view === 'calendar' ? 'bg-background shadow text-foreground' : 'text-muted-foreground')}
              >
                <CalIcon className="h-4 w-4" /> Calendar
              </button>
              <button
                onClick={() => setView('table')}
                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  view === 'table' ? 'bg-background shadow text-foreground' : 'text-muted-foreground')}
              >
                <List className="h-4 w-4" /> Table
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Categories</option>
              {['ssc','railway','upsc','banking','police','defence'].map((c) => (
                <option key={c} value={c}>{c.toUpperCase()}</option>
              ))}
            </select>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Months</option>
              {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : view === 'calendar' ? (
            /* ── Calendar View ─────────────────────────────────── */
            <div className="bg-card border rounded-xl overflow-hidden">
              {/* Month Nav */}
              <div className="flex items-center justify-between px-6 py-4 border-b">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className="p-2 rounded-md hover:bg-muted transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <h2 className="text-lg font-semibold">
                  {format(currentMonth, 'MMMM yyyy')}
                </h2>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="p-2 rounded-md hover:bg-muted transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 text-center text-xs font-medium text-muted-foreground border-b">
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
                  <div key={d} className="py-3">{d}</div>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7">
                {/* Padding cells */}
                {Array.from({ length: startPadding }).map((_, i) => (
                  <div key={`pad-${i}`} className="min-h-[80px] p-1 border-b border-r bg-muted/20" />
                ))}
                {days.map((day) => {
                  const key = format(day, 'yyyy-MM-dd');
                  const dayExams = eventsByDate.get(key) || [];
                  const today = isToday(day);
                  const inMonth = isSameMonth(day, currentMonth);
                  return (
                    <div
                      key={key}
                      className={cn(
                        'min-h-[80px] p-1 border-b border-r transition-colors',
                        today && 'bg-primary/5',
                        !inMonth && 'opacity-50'
                      )}
                    >
                      <div className={cn(
                        'text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1',
                        today ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                      )}>
                        {format(day, 'd')}
                      </div>
                      {dayExams.slice(0, 2).map((exam) => (
                        <a
                          key={exam.id}
                          href={`/notifications/${exam.slug}`}
                          className="block text-[10px] leading-tight bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded px-1 py-0.5 mb-0.5 truncate hover:opacity-80"
                          title={`${exam.title} — Last Date`}
                        >
                          {exam.title}
                        </a>
                      ))}
                      {dayExams.length > 2 && (
                        <div className="text-[10px] text-muted-foreground pl-1">
                          +{dayExams.length - 2} more
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="px-6 py-3 border-t flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-red-200 dark:bg-red-900/50" />
                  Application deadline
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-primary/20" />
                  Today
                </div>
              </div>
            </div>
          ) : (
            /* ── Table View ─────────────────────────────────────── */
            <div className="bg-card border rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left px-5 py-3 font-semibold">Exam</th>
                      <th className="text-left px-5 py-3 font-semibold">Category</th>
                      <th className="text-left px-5 py-3 font-semibold">Notify Date</th>
                      <th className="text-left px-5 py-3 font-semibold">Last Date</th>
                      <th className="text-left px-5 py-3 font-semibold">Exam Date</th>
                      <th className="text-left px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExams.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-muted-foreground">
                          No exams found
                        </td>
                      </tr>
                    ) : filteredExams.map((exam) => (
                      <tr key={exam.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3">
                          <a href={`/notifications/${exam.slug}`} className="font-medium hover:text-primary transition-colors line-clamp-1">
                            {exam.title}
                          </a>
                          <div className="text-xs text-muted-foreground">{exam.department}</div>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">{exam.category?.name}</td>
                        <td className="px-5 py-3 text-muted-foreground">{formatDate(exam.applicationStart)}</td>
                        <td className="px-5 py-3">
                          <span className="text-red-600 font-medium">{formatDate(exam.applicationEnd)}</span>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {exam.examDate ? formatDate(exam.examDate) : (
                            <span className="flex items-center gap-1 text-xs">
                              <Clock className="h-3 w-3" /> TBA
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded-full font-medium',
                            exam.status === 'ACTIVE' ? 'exam-badge-active' :
                            exam.status === 'UPCOMING' ? 'exam-badge-upcoming' :
                            'exam-badge-expired'
                          )}>
                            {exam.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </MainLayout>
    </AuthProvider>
  );
}
