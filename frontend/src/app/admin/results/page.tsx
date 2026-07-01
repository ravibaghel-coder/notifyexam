'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Loader2, FileText } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { Result, Exam } from '@/types';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { Skeleton } from '@/components/shared/Skeleton';

function AddResultModal({
  exams, onClose, onSave,
}: { exams: Exam[]; onClose: () => void; onSave: () => void }) {
  const [examId, setExamId] = useState('');
  const [title, setTitle] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examId || !title || !pdfUrl) { toast.error('All fields required'); return; }
    setSubmitting(true);
    try {
      await adminAPI.createResult({ examId, title, pdfUrl });
      toast.success('Result added');
      onSave(); onClose();
    } catch { toast.error('Failed to add result'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-background border rounded-2xl w-full max-w-md shadow-xl p-6">
        <h2 className="font-semibold text-lg mb-5">Add Result</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Exam *</label>
            <select value={examId} onChange={(e) => setExamId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Select exam</option>
              {exams.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Result Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. SSC CGL 2024 Tier 1 Result"
              className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">PDF URL *</label>
            <input value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border rounded-xl text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-60">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Add Result
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminResultsPage() {
  const [results, setResults] = useState<Result[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, eRes] = await Promise.all([
        adminAPI.getStats().then(() => import('@/lib/api').then(m => m.resultsAPI.getAll({ limit: 100 }))),
        import('@/lib/api').then(m => m.examsAPI.getAll({ limit: 200 })),
      ]);
      setResults(rRes.data.data);
      setExams(eRes.data.data);
    } catch { toast.error('Failed to load results'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this result?')) return;
    try {
      await adminAPI.deleteResult(id);
      toast.success('Result deleted');
      fetchData();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-green-600" /> Results
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">{results.length} results published</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="h-4 w-4" /> Add Result
        </button>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-left px-5 py-3 font-semibold">Title</th>
              <th className="text-left px-5 py-3 font-semibold hidden md:table-cell">Exam</th>
              <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Published</th>
              <th className="text-right px-5 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b">
                {[1,2,3,4].map(j => <td key={j} className="px-5 py-3"><Skeleton className="h-4 w-full" /></td>)}
              </tr>
            )) : results.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-12 text-muted-foreground">No results yet</td></tr>
            ) : results.map((r) => (
              <tr key={r.id} className="border-b last:border-0 hover:bg-muted/20">
                <td className="px-5 py-3 font-medium">{r.title}</td>
                <td className="px-5 py-3 hidden md:table-cell text-muted-foreground">{r.exam?.title ?? '—'}</td>
                <td className="px-5 py-3 hidden lg:table-cell text-muted-foreground">{formatDate(r.publishedAt)}</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => handleDelete(r.id)}
                    className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950 text-muted-foreground hover:text-red-600 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <AddResultModal exams={exams} onClose={() => setShowModal(false)} onSave={fetchData} />}
    </div>
  );
}
