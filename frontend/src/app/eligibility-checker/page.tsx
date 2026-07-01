'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
  CheckSquare, Users, Briefcase, Calendar,
  Loader2, ArrowRight, CheckCircle2, AlertCircle,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { AuthProvider } from '@/lib/auth';
import { eligibilityAPI } from '@/lib/api';
import { EligibilityResult } from '@/types';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

const schema = z.object({
  age: z.coerce.number().min(16, 'Age must be at least 16').max(60, 'Age cannot exceed 60'),
  qualification: z.enum(['10th','12th','diploma','graduation','post_graduation','phd']),
  category: z.enum(['GEN','OBC','SC','ST','EWS']),
  gender: z.enum(['MALE','FEMALE','OTHER']),
  state: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Delhi','Jammu & Kashmir','Ladakh','Puducherry',
];

export default function EligibilityCheckerPage() {
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { qualification: 'graduation', category: 'GEN', gender: 'MALE' },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await eligibilityAPI.check(data);
      setResult(res.data.data);
    } catch {
      toast.error('Failed to check eligibility. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthProvider>
      <MainLayout>
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex p-4 rounded-2xl bg-primary/10 mb-4">
              <CheckSquare className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Eligibility Checker</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Enter your details and instantly discover all government exams you're eligible for.
              Age relaxation for reserved categories is applied automatically.
            </p>
          </div>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <div className="bg-card border rounded-2xl p-6">
                <h2 className="font-semibold text-lg mb-6">Your Details</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  {/* Age */}
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Age (in years)</label>
                    <input
                      type="number"
                      {...register('age')}
                      placeholder="e.g. 24"
                      className="w-full px-3 py-2.5 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    />
                    {errors.age && <p className="text-xs text-red-500 mt-1">{errors.age.message}</p>}
                  </div>

                  {/* Qualification */}
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Highest Qualification</label>
                    <select
                      {...register('qualification')}
                      className="w-full px-3 py-2.5 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="10th">10th Pass</option>
                      <option value="12th">12th Pass (Intermediate)</option>
                      <option value="diploma">Diploma</option>
                      <option value="graduation">Graduation (Any Stream)</option>
                      <option value="post_graduation">Post Graduation</option>
                      <option value="phd">PhD / Doctorate</option>
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Category</label>
                    <select
                      {...register('category')}
                      className="w-full px-3 py-2.5 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="GEN">General (UR)</option>
                      <option value="EWS">EWS (Economically Weaker Section)</option>
                      <option value="OBC">OBC (Other Backward Class)</option>
                      <option value="SC">SC (Scheduled Caste)</option>
                      <option value="ST">ST (Scheduled Tribe)</option>
                    </select>
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Gender</label>
                    <div className="flex gap-3">
                      {['MALE','FEMALE','OTHER'].map((g) => (
                        <label key={g} className="flex items-center gap-1.5 cursor-pointer">
                          <input type="radio" {...register('gender')} value={g} className="accent-primary" />
                          <span className="text-sm">{g.charAt(0) + g.slice(1).toLowerCase()}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-sm font-medium mb-1.5">State (optional)</label>
                    <select
                      {...register('state')}
                      className="w-full px-3 py-2.5 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="">All India</option>
                      {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckSquare className="h-4 w-4" />}
                    {loading ? 'Checking...' : 'Check Eligibility'}
                  </button>
                </form>

                {/* Info Box */}
                <div className="mt-5 p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-400">
                  <p className="font-medium mb-1">Age Relaxation Applied:</p>
                  <p>OBC: +3 years | SC/ST: +5 years | PwD: +10 years</p>
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              {!result && !loading && (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 text-muted-foreground">
                  <CheckSquare className="h-14 w-14 mb-4 opacity-20" />
                  <h3 className="text-lg font-medium mb-1">Enter your details</h3>
                  <p className="text-sm max-w-xs">
                    Fill in the form and click Check Eligibility to see which government exams you can apply for.
                  </p>
                </div>
              )}

              {loading && (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                  <Loader2 className="h-10 w-10 animate-spin mb-4 text-primary" />
                  <p className="font-medium">Checking eligibility across all exams...</p>
                </div>
              )}

              {result && (
                <div className="space-y-4">
                  {/* Summary Banner */}
                  <div className={`flex items-center gap-4 p-4 rounded-xl border ${
                    result.count > 0
                      ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800'
                      : 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800'
                  }`}>
                    {result.count > 0 ? (
                      <CheckCircle2 className="h-8 w-8 text-green-600 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="h-8 w-8 text-red-600 flex-shrink-0" />
                    )}
                    <div>
                      <p className={`font-semibold text-lg ${result.count > 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        {result.count > 0
                          ? `You're eligible for ${result.count} exam${result.count !== 1 ? 's' : ''}!`
                          : 'No matching exams found'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {result.count > 0
                          ? 'Based on your age, qualification, and category'
                          : 'Try adjusting your qualification or check back later'}
                      </p>
                    </div>
                  </div>

                  {/* Eligible Exams */}
                  {result.exams.map((exam) => (
                    <div key={exam.id} className="bg-card border rounded-xl p-5 card-hover">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <h3 className="font-semibold leading-tight line-clamp-1">{exam.title}</h3>
                          <p className="text-sm text-muted-foreground">{exam.department}</p>
                        </div>
                        <span className="flex-shrink-0 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                          {exam.category}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-3 mb-3 text-sm">
                        <div className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>{exam.vacancies.toLocaleString()} posts</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="truncate">{exam.salary}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-red-600">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{formatDate(exam.applicationEnd)}</span>
                        </div>
                      </div>
                      <Link
                        href={`/notifications/${exam.slug}`}
                        className="flex items-center gap-1.5 text-sm text-primary font-medium hover:gap-2.5 transition-all"
                      >
                        View full details <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </MainLayout>
    </AuthProvider>
  );
}
