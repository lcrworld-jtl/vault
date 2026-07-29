/**
 * 分类管理：增删改查
 */
import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { categoriesApi } from '@/lib/api';
import AdminLayout from '@/components/AdminLayout';
import type { Category, CategoryInput } from '../../../shared/types';

export default function AdminCategories() {
  const lang = useStore((s) => s.lang);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryInput>({ name_zh: '', name_en: '', sort: 0 });

  const load = () => categoriesApi.list().then(setCategories);
  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ name_zh: '', name_en: '', sort: 0 });
    setEditing(null);
  };

  const handleEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ name_zh: cat.name_zh, name_en: cat.name_en, sort: cat.sort });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await categoriesApi.update(editing.id, form);
    } else {
      await categoriesApi.create(form);
    }
    resetForm();
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === 'zh' ? '确认删除此分类？' : 'Delete this category?')) return;
    await categoriesApi.remove(id);
    load();
  };

  return (
    <AdminLayout>
      <h1 className="mb-8 font-serif text-2xl font-medium text-brown-950">
        {lang === 'zh' ? '分类管理' : 'Categories'}
      </h1>

      {/* 表单 */}
      <form onSubmit={handleSubmit} className="mb-8 border border-tea-200 bg-tea-50 p-6">
        <h2 className="mb-4 font-garamond text-sm tracking-wider text-tea-600 uppercase">
          {editing ? (lang === 'zh' ? '编辑分类' : 'Edit Category') : (lang === 'zh' ? '新建分类' : 'New Category')}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">中文名称</label>
            <input
              value={form.name_zh}
              onChange={(e) => setForm({ ...form, name_zh: e.target.value })}
              className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              required
            />
          </div>
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">English Name</label>
            <input
              value={form.name_en}
              onChange={(e) => setForm({ ...form, name_en: e.target.value })}
              className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              required
            />
          </div>
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">{lang === 'zh' ? '排序' : 'Sort'}</label>
            <input
              type="number"
              value={form.sort}
              onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })}
              className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
            />
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <button type="submit" className="bg-brown-900 px-6 py-2 font-garamond text-sm tracking-wider text-tea-50 uppercase hover:bg-brown-800">
            {lang === 'zh' ? '保存' : 'Save'}
          </button>
          {editing && (
            <button type="button" onClick={resetForm} className="border border-tea-300 px-6 py-2 font-garamond text-sm tracking-wider text-tea-600 uppercase hover:border-brown-900">
              {lang === 'zh' ? '取消' : 'Cancel'}
            </button>
          )}
        </div>
      </form>

      {/* 列表 */}
      <div className="border border-tea-200 bg-tea-50">
        <table className="w-full">
          <thead>
            <tr className="border-b border-tea-200">
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">ID</th>
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">中文</th>
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">English</th>
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">{lang === 'zh' ? '排序' : 'Sort'}</th>
              <th className="px-4 py-3 text-right font-garamond text-xs tracking-wider text-tea-500 uppercase">{lang === 'zh' ? '操作' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="border-b border-tea-100 last:border-0">
                <td className="px-4 py-3 font-garamond text-sm text-tea-600">{cat.id}</td>
                <td className="px-4 py-3 font-serif text-sm text-brown-950">{cat.name_zh}</td>
                <td className="px-4 py-3 font-garamond text-sm text-brown-950">{cat.name_en}</td>
                <td className="px-4 py-3 font-garamond text-sm text-tea-600">{cat.sort}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleEdit(cat)} className="font-garamond text-xs text-tea-600 uppercase hover:text-brown-900">
                    {lang === 'zh' ? '编辑' : 'Edit'}
                  </button>
                  <span className="mx-2 text-tea-300">|</span>
                  <button onClick={() => handleDelete(cat.id)} className="font-garamond text-xs text-tea-600 uppercase hover:text-brown-900">
                    {lang === 'zh' ? '删除' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
