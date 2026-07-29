/**
 * 馆藏列表管理
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { collectionsApi, categoriesApi } from '@/lib/api';
import AdminLayout from '@/components/AdminLayout';
import type { Collection, Category } from '../../../shared/types';

export default function AdminCollections() {
  const lang = useStore((s) => s.lang);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState<number | null>(null);

  const load = () => {
    collectionsApi.list().then(setCollections);
    categoriesApi.list().then(setCategories);
  };
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm(lang === 'zh' ? '确认删除此馆藏？此操作不可撤销。' : 'Delete this collection? This cannot be undone.')) return;
    await collectionsApi.remove(id);
    load();
  };

  const filtered = filter ? collections.filter((c) => c.category_id === filter) : collections;

  const catName = (id: number | null) => {
    if (!id) return '-';
    const cat = categories.find((c) => c.id === id);
    return cat ? (lang === 'zh' ? cat.name_zh : cat.name_en) : '-';
  };

  return (
    <AdminLayout>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-medium text-brown-950">
          {lang === 'zh' ? '馆藏管理' : 'Collections'}
        </h1>
        <Link
          to="/admin/collections/new"
          className="bg-brown-900 px-6 py-2 font-garamond text-sm tracking-wider text-tea-50 uppercase hover:bg-brown-800"
        >
          {lang === 'zh' ? '新建馆藏' : 'New Collection'}
        </Link>
      </div>

      {/* 筛选 */}
      <div className="mb-6 flex gap-4">
        <button
          onClick={() => setFilter(null)}
          className={`font-garamond text-xs tracking-wider uppercase ${filter === null ? 'text-brown-900' : 'text-tea-400'}`}
        >
          {lang === 'zh' ? '全部' : 'All'}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`font-garamond text-xs tracking-wider uppercase ${filter === cat.id ? 'text-brown-900' : 'text-tea-400'}`}
          >
            {lang === 'zh' ? cat.name_zh : cat.name_en}
          </button>
        ))}
      </div>

      {/* 列表 */}
      <div className="border border-tea-200 bg-tea-50">
        <table className="w-full">
          <thead>
            <tr className="border-b border-tea-200">
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">ID</th>
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">{lang === 'zh' ? '封面' : 'Cover'}</th>
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">{lang === 'zh' ? '标题' : 'Title'}</th>
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">{lang === 'zh' ? '分类' : 'Category'}</th>
              <th className="px-4 py-3 text-left font-garamond text-xs tracking-wider text-tea-500 uppercase">{lang === 'zh' ? '排序' : 'Sort'}</th>
              <th className="px-4 py-3 text-right font-garamond text-xs tracking-wider text-tea-500 uppercase">{lang === 'zh' ? '操作' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((col) => (
              <tr key={col.id} className="border-b border-tea-100 last:border-0">
                <td className="px-4 py-3 font-garamond text-sm text-tea-600">{col.id}</td>
                <td className="px-4 py-3">
                  {col.cover_url ? (
                    <img src={col.cover_url} alt="" className="h-12 w-16 object-cover" />
                  ) : (
                    <div className="flex h-12 w-16 items-center justify-center bg-tea-200 font-serif text-tea-400">
                      {(lang === 'zh' ? col.title_zh : col.title_en).charAt(0)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-serif text-sm text-brown-950">
                  {lang === 'zh' ? col.title_zh : col.title_en}
                </td>
                <td className="px-4 py-3 font-garamond text-sm text-tea-600">{catName(col.category_id)}</td>
                <td className="px-4 py-3 font-garamond text-sm text-tea-600">{col.sort}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/admin/collections/${col.id}/edit`}
                    className="font-garamond text-xs text-tea-600 uppercase hover:text-brown-900"
                  >
                    {lang === 'zh' ? '编辑' : 'Edit'}
                  </Link>
                  <span className="mx-2 text-tea-300">|</span>
                  <button
                    onClick={() => handleDelete(col.id)}
                    className="font-garamond text-xs text-tea-600 uppercase hover:text-brown-900"
                  >
                    {lang === 'zh' ? '删除' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-12 text-center font-garamond text-sm text-tea-400">
            {lang === 'zh' ? '暂无馆藏' : 'No collections'}
          </p>
        )}
      </div>
    </AdminLayout>
  );
}
