'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Loader2, BookOpen } from 'lucide-react';
import { adminAPI, examsAPI, admitCardsAPI } from '@/lib/api';
import { AdmitCard, Exam } from '@/types';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { Skeleton } from '@/components/shared/Skeleton';

function AddCardModal({ exams, onClose, onSave }: { exams: Exam[]; onClose: () => void; onSave: () => void }) {
  const [examId, setExamId] = useState('');
  const [title, setTitle] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examId || !title || !pdfUrl) { toast.error('All fields required'); return; }
    setSubmitting(true);
    try {
      await adminAPI.createAdmitCard({ examId, title, pdfUrl });
      toast.success('Admit card added');
      onSave(); onClose();
    } catch { toast.error('Failed to add admit card'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-background border rounded-2xl w-full max-w-md shadow-xl p-6">
        <h2 className="font-semibold text-lg mb-5">Add Admit Card</h2>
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
            <label className="block text-sm font-medium mb-1">Admit Card Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. RRB NTPC 2024 Admit Card"
              className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">PDF / Download URL *</label>
            <input value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border rounded-xl text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-60">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Add Admit Card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminAdmitCardsPage() {
  const [cards, setCards] = useState<AdmitCard[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, eRes] = await Promise.all([
        admitCardsAPI.getAll({ limit: 100 }),
        examsAPI.getAll({ limit: 200 }),
      ]);
      setCards(cRes.data.data);
      setExams(eRes.data.data);
    } catch { toast.error('Failed to load admit cards'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this admit card?')) return;
    try {
      await adminAPI.deleteAdmitCard(id);
      toast.success('Admit card deleted');
      fetchData();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-amber-600" /> Admit Cards
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">{cards.length} admit cards available</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="h-4 w-4" /> Add Admit Card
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
            )) : cards.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-12 text-muted-foreground">No admit cards yet</td></tr>
            ) : cards.map((c) => (
              <tr key={c.id} className="border-b last:border-0 hover:bg-muted/20">
                <td className="px-5 py-3 font-medium">{c.title}</td>
                <td className="px-5 py-3 hidden md:table-cell text-muted-foreground">{c.exam?.title ?? '—'}</td>
                <td className="px-5 py-3 hidden lg:table-cell text-muted-foreground">{formatDate(c.publishedAt)}</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => handleDelete(c.id)}
                    className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950 text-muted-foreground hover:text-red-600 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <AddCardModal exams={exams} onClose={() => setShowModal(false)} onSave={fetchData} />}
    </div>
  );
}
