'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Tag } from 'lucide-react';
import { adminAPI, examsAPI } from '@/lib/api';
import { Category } from '@/types';
import { toast } from 'sonner';
import { Skeleton } from '@/components/shared/Skeleton';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await examsAPI.getCategories();
      setCategories(res.data.data);
    } catch { toast.error('Failed to load categories'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Category name required'); return; }
    setAdding(true);
    try {
      await adminAPI.createCategory({ name: name.trim(), icon: icon.trim() || undefined });
      toast.success('Category created');
      setName(''); setIcon('');
      fetchCategories();
    } catch { toast.error('Failed to create category'); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Delete category "${catName}"? All exams in this category will be affected.`)) return;
    try {
      await adminAPI.deleteCategory(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch { toast.error('Failed to delete category'); }
  };

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Tag className="h-6 w-6 text-primary" /> Categories
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage exam categories</p>
      </div>

      {/* Add Form */}
      <div className="bg-card border rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Add Category</h2>
        <form onSubmit={handleAdd} className="flex gap-3 flex-wrap">
          <input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="Icon (emoji) e.g. 📋"
            className="w-20 px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary text-center"
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name e.g. SSC"
            className="flex-1 min-w-[160px] px-3 py-2 border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={adding}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>
      </div>

      {/* Categories List */}
      <div className="bg-card border rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No categories yet</div>
        ) : (
          <ul>
            {categories.map((cat, idx) => (
              <li
                key={cat.id}
                className={`flex items-center justify-between px-5 py-4 ${idx < categories.length - 1 ? 'border-b' : ''} hover:bg-muted/20 transition-colors`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl w-8 text-center">{cat.icon || '📂'}</span>
                  <div>
                    <p className="font-medium">{cat.name}</p>
                    <p className="text-xs text-muted-foreground">/{cat.slug}</p>
                  </div>
                  {cat._count && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {cat._count.exams} exams
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(cat.id, cat.name)}
                  className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950 text-muted-foreground hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
