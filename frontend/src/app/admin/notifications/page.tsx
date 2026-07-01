'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus, Pencil, Trash2, X, Loader2, Upload, Search,
} from 'lucide-react';
import { adminAPI, examsAPI } from '@/lib/api';
import { Exam, Category } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Skeleton } from '@/components/shared/Skeleton';

const schema = z.object({
  title: z.string().min(3),
  department: z.string().min(2),
  categoryId: z.string().min(1, 'Select a category'),
  vacancies: z.coerce.number().min(1),
  salary: z.string().min(1),
  qualification: z.string().min(1),
  ageMin: z.coerce.number().min(16),
  ageMax: z.coerce.number().max(65),
  gender: z.enum(['ALL','MALE','FEMALE']),
  applicationStart: z.string().min(1),
  applicationEnd: z.string().min(1),
  examDate: z.string().optional(),
  officialWebsite: z.string().url(),
  pdfUrl: z.string().optional(),
  status: z.enum(['ACTIVE','UPCOMING','EXPIRED','CLOSED']),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function ExamFormModal({
  exam, categories, onClose, onSave,
}: {
  exam: Exam | null;
  categories: Category[];
  onClose: () => void;
  onSave: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: exam ? {
      ...exam,
      applicationStart: exam.applicationStart.slice(0, 10),
      applicationEnd: exam.applicationEnd.slice(0, 10),
      examDate: exam.examDate ? exam.examDate.slice(0, 10) : '',
    } : { gender: 'ALL', status: 'ACTIVE' },
  });

  const handlePDFUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminAPI.uploadPDF(file);
      setValue('pdfUrl', res.data.data.url);
      toast.success('PDF uploaded');
    } catch {
      toast.error('PDF upload failed');
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (exam) {
        await adminAPI.updateExam(exam.id, data);
        toast.success('Notification updated');
      } else {
        await adminAPI.createExam(data);
        toast.success('Notification created');
      }
      onSave();
      onClose();
    } catch {
      toast.error('Failed to save notification');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-sm overflow-y-auto py-8 px-4">
      <div className="bg-background rounded-2xl w-full max-w-2xl shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-semibold text-lg">{exam ? 'Edit Notification' : 'Add Notification'}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Exam Title *</label>
              <input {...register('title')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. SSC CGL 2024" />
              {errors.title && <p className="text-xs text-red-500 mt-0.5">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Department *</label>
              <input {...register('department')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. Staff Selection Commission" />
              {errors.department && <p className="text-xs text-red-500 mt-0.5">{errors.department.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Category *</label>
              <select {...register('categoryId')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {errors.categoryId && <p className="text-xs text-red-500 mt-0.5">{errors.categoryId.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Vacancies *</label>
              <input type="number" {...register('vacancies')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
              {errors.vacancies && <p className="text-xs text-red-500 mt-0.5">{errors.vacancies.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Salary *</label>
              <input {...register('salary')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. ₹25,500 – ₹81,100" />
              {errors.salary && <p className="text-xs text-red-500 mt-0.5">{errors.salary.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Qualification *</label>
              <select {...register('qualification')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="10th">10th Pass</option>
                <option value="12th">12th Pass</option>
                <option value="diploma">Diploma</option>
                <option value="graduation">Graduation</option>
                <option value="post_graduation">Post Graduation</option>
                <option value="phd">PhD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Min Age *</label>
              <input type="number" {...register('ageMin')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Max Age *</label>
              <input type="number" {...register('ageMax')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Gender</label>
              <select {...register('gender')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="ALL">All</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Status *</label>
              <select {...register('status')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="ACTIVE">Active</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="EXPIRED">Expired</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Application Start *</label>
              <input type="date" {...register('applicationStart')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Application End *</label>
              <input type="date" {...register('applicationEnd')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Exam Date</label>
              <input type="date" {...register('examDate')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Official Website *</label>
              <input type="url" {...register('officialWebsite')} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="https://..." />
              {errors.officialWebsite && <p className="text-xs text-red-500 mt-0.5">{errors.officialWebsite.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Notification PDF</label>
              <div className="flex gap-2">
                <input {...register('pdfUrl')} placeholder="PDF URL or upload below" className="flex-1 px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
                <label className={cn(
                  'flex items-center gap-1.5 px-3 py-2 border rounded-lg text-sm cursor-pointer hover:bg-muted transition-colors',
                  uploading && 'opacity-50 pointer-events-none'
                )}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  Upload
                  <input type="file" accept=".pdf" onChange={handlePDFUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea {...register('description')} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none" placeholder="Brief description of the exam..." />
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border rounded-xl text-sm font-medium hover:bg-muted transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {exam ? 'Save Changes' : 'Create Notification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminNotificationsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editExam, setEditExam] = useState<Exam | null>(null);
  const [search, setSearch] = useState('');

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const [exRes, catRes] = await Promise.all([
        adminAPI.getExams({ search, limit: 50 }),
        examsAPI.getCategories(),
      ]);
      setExams(exRes.data.data);
      setCategories(catRes.data.data);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchExams(); }, [fetchExams]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteExam(id);
      toast.success('Notification deleted');
      fetchExams();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{exams.length} total notifications</p>
        </div>
        <button
          onClick={() => { setEditExam(null); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Notification
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notifications..."
          className="w-full pl-9 pr-4 py-2.5 border rounded-xl text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Table */}
      <div className="bg-card border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left px-5 py-3 font-semibold">Title</th>
                <th className="text-left px-5 py-3 font-semibold hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Vacancies</th>
                <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Last Date</th>
                <th className="text-left px-5 py-3 font-semibold">Status</th>
                <th className="text-right px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b">
                      {Array.from({ length: 6 }).map((__, j) => (
                        <td key={j} className="px-5 py-3">
                          <Skeleton className="h-4 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                : exams.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-muted-foreground">
                      No notifications found
                    </td>
                  </tr>
                ) : exams.map((exam) => (
                  <tr key={exam.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-medium line-clamp-1">{exam.title}</div>
                      <div className="text-xs text-muted-foreground">{exam.department}</div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell text-muted-foreground">
                      {exam.category?.name}
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell font-medium">
                      {exam.vacancies.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell text-muted-foreground">
                      {formatDate(exam.applicationEnd)}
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
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setEditExam(exam); setShowModal(true); }}
                          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(exam.id, exam.title)}
                          className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950 text-muted-foreground hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <ExamFormModal
          exam={editExam}
          categories={categories}
          onClose={() => { setShowModal(false); setEditExam(null); }}
          onSave={fetchExams}
        />
      )}
    </div>
  );
}
