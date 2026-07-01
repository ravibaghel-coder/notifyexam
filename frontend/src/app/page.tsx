import Link from 'next/link';
import { Metadata } from 'next';
import {
  Bell, BookOpen, Calendar, CheckSquare, FileText,
  ArrowRight, TrendingUp, Users, Briefcase, Shield
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'NotifyExam – Government Job Notifications, Results & Admit Cards',
  description: 'Stay updated with latest SSC, Railway, UPSC, Banking government job notifications, results, admit cards. Free alerts for all government exams.',
};

const CATEGORY_CARDS = [
  { href: '/ssc-jobs', label: 'SSC', icon: '📋', color: 'bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800', desc: 'Combined Graduate Level & more' },
  { href: '/railway-jobs', label: 'Railway', icon: '🚂', color: 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800', desc: 'RRB NTPC, Group D & more' },
  { href: '/upsc-jobs', label: 'UPSC', icon: '🏛️', color: 'bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800', desc: 'IAS, IPS, IFS & more' },
  { href: '/banking-jobs', label: 'Banking', icon: '🏦', color: 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800', desc: 'IBPS, SBI, RBI & more' },
  { href: '/police-jobs', label: 'Police', icon: '👮', color: 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800', desc: 'State & Central Police' },
  { href: '/defence-jobs', label: 'Defence', icon: '🎖️', color: 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700', desc: 'Army, Navy, Air Force' },
];

const STATS = [
  { label: 'Active Notifications', value: '500+', icon: Bell },
  { label: 'Registered Users', value: '50K+', icon: Users },
  { label: 'Vacancies Listed', value: '2L+', icon: Briefcase },
  { label: 'Exam Categories', value: '20+', icon: TrendingUp },
];

const FEATURES = [
  { icon: Bell, title: 'Instant Alerts', desc: 'Get notified the moment a new government job is posted.' },
  { icon: Calendar, title: 'Exam Calendar', desc: 'Never miss exam dates with our comprehensive calendar.' },
  { icon: CheckSquare, title: 'Eligibility Checker', desc: 'Check which exams you qualify for instantly.' },
  { icon: Shield, title: 'Verified Data', desc: 'All notifications verified from official sources.' },
];

export default function HomePage() {
  return (
    <AuthProvider>
      <MainLayout>
        {/* ─── Hero ─────────────────────────────────────────────────────── */}
        <section className="gradient-brand text-white">
          <div className="container mx-auto px-4 py-20 text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm font-medium mb-6 backdrop-blur-sm">
              <Bell className="h-3.5 w-3.5" />
              500+ Active Government Job Notifications
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Find Your{' '}
              <span className="text-amber-400">Dream Govt Job</span>
              <br />
              Never Miss a Notification
            </h1>
            <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
              One platform for all government exam notifications — SSC, Railway, UPSC, Banking, 
              Police, Defence and more.
            </p>

            {/* Search */}
            <div className="max-w-2xl mx-auto mb-8">
              <form action="/notifications" method="get" className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    name="search"
                    type="text"
                    placeholder="Search SSC CGL, IBPS PO, RRB NTPC..."
                    className="w-full px-5 py-4 rounded-xl text-foreground bg-white dark:bg-slate-800 shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-4 bg-amber-500 hover:bg-amber-400 text-white font-semibold rounded-xl transition-colors shadow-lg"
                >
                  Search
                </button>
              </form>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {['SSC CGL', 'RRB NTPC', 'IBPS PO', 'UPSC CSE', 'SBI Clerk'].map((tag) => (
                <Link
                  key={tag}
                  href={`/notifications?search=${encodeURIComponent(tag)}`}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-sm transition-colors backdrop-blur-sm"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Stats ────────────────────────────────────────────────────── */}
        <section className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {STATS.map(({ label, value, icon: Icon }) => (
                <div key={label} className="text-center">
                  <div className="inline-flex p-3 rounded-xl bg-primary/10 mb-3">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-primary">{value}</div>
                  <div className="text-sm text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Category Grid ────────────────────────────────────────────── */}
        <section className="container mx-auto px-4 py-14">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Browse by Category</h2>
            <p className="text-muted-foreground">Find government jobs by your preferred sector</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORY_CARDS.map(({ href, label, icon, color, desc }) => (
              <Link
                key={href}
                href={href}
                className={`${color} border rounded-xl p-5 text-center card-hover group`}
              >
                <div className="text-3xl mb-2">{icon}</div>
                <div className="font-semibold text-sm group-hover:text-primary transition-colors">{label}</div>
                <div className="text-xs text-muted-foreground mt-1 hidden sm:block">{desc}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* ─── Quick Access Sections ────────────────────────────────────── */}
        <section className="bg-muted/20 border-y">
          <div className="container mx-auto px-4 py-14">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Notifications */}
              <div className="bg-card border rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Latest Notifications
                  </h3>
                  <Link href="/notifications" className="text-sm text-primary flex items-center gap-1 hover:gap-2 transition-all">
                    All <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="space-y-3">
                  {['SSC CGL 2024 – 17,727 Vacancies', 'RRB NTPC 2024 – 11,558 Posts', 'IBPS PO 2024 – 4,455 Posts', 'SSC CHSL 2024 – Open'].map((item) => (
                    <Link key={item} href="/notifications" className="block text-sm py-2 border-b last:border-0 hover:text-primary transition-colors truncate">
                      {item}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Results */}
              <div className="bg-card border rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    Latest Results
                  </h3>
                  <Link href="/results" className="text-sm text-primary flex items-center gap-1 hover:gap-2 transition-all">
                    All <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="space-y-3">
                  {['SSC CGL 2023 Tier 1 Result', 'RRB Group D 2023 Result', 'IBPS PO 2023 Final Result', 'UPSC CSE 2023 Prelims'].map((item) => (
                    <Link key={item} href="/results" className="block text-sm py-2 border-b last:border-0 hover:text-primary transition-colors truncate">
                      {item}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Admit Cards */}
              <div className="bg-card border rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-amber-600" />
                    Admit Cards
                  </h3>
                  <Link href="/admit-cards" className="text-sm text-primary flex items-center gap-1 hover:gap-2 transition-all">
                    All <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="space-y-3">
                  {['RRB NTPC 2024 Admit Card', 'SSC MTS 2024 Admit Card', 'IBPS PO 2024 Call Letter', 'UPSC CAPF 2024 Card'].map((item) => (
                    <Link key={item} href="/admit-cards" className="block text-sm py-2 border-b last:border-0 hover:text-primary transition-colors truncate">
                      {item}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Features ─────────────────────────────────────────────────── */}
        <section className="container mx-auto px-4 py-14">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Why NotifyExam?</h2>
            <p className="text-muted-foreground">Everything you need to prepare for government exams</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-6 rounded-xl border bg-card card-hover">
                <div className="inline-flex p-4 rounded-xl bg-primary/10 mb-4">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Eligibility CTA ─────────────────────────────────────────── */}
        <section className="bg-primary/5 border-y">
          <div className="container mx-auto px-4 py-14 text-center">
            <div className="max-w-2xl mx-auto">
              <CheckSquare className="h-12 w-12 text-primary mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-3">Check Your Eligibility</h2>
              <p className="text-muted-foreground mb-8">
                Enter your age, qualification, and category to instantly discover all government 
                exams you're eligible for.
              </p>
              <Link
                href="/eligibility-checker"
                className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors text-lg"
              >
                Check Eligibility Now <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>
      </MainLayout>
    </AuthProvider>
  );
}
