/**
 * 管理后台仪表盘：概览统计
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { collectionsApi, categoriesApi, mediaApi } from '@/lib/api';
import AdminLayout from '@/components/AdminLayout';

export default function Dashboard() {
  const lang = useStore((s) => s.lang);
  const [stats, setStats] = useState({ collections: 0, categories: 0, media: 0 });

  useEffect(() => {
    Promise.all([collectionsApi.list(), categoriesApi.list(), mediaApi.list()])
      .then(([c, cat, m]) => {
        setStats({ collections: c.length, categories: cat.length, media: m.length });
      })
      .catch(() => {});
  }, []);

  const cards = [
    { label_zh: '馆藏总数', label_en: 'Collections', value: stats.collections, to: '/admin/collections' },
    { label_zh: '分类数量', label_en: 'Categories', value: stats.categories, to: '/admin/categories' },
    { label_zh: '媒体文件', label_en: 'Media Files', value: stats.media, to: '/admin/media' },
  ];

  return (
    <AdminLayout>
      <h1 className="mb-8 font-serif text-2xl font-medium text-brown-950">
        {lang === 'zh' ? '仪表盘' : 'Dashboard'}
      </h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="block border border-tea-200 bg-tea-50 p-8 transition-colors hover:border-brown-900"
          >
            <p className="font-garamond text-xs tracking-[0.2em] text-tea-500 uppercase">
              {lang === 'zh' ? card.label_zh : card.label_en}
            </p>
            <p className="mt-4 font-serif text-4xl font-medium text-brown-950">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 border border-tea-200 bg-tea-50 p-8">
        <h2 className="mb-4 font-serif text-lg font-medium text-brown-950">
          {lang === 'zh' ? '快速操作' : 'Quick Actions'}
        </h2>
        <div className="flex flex-wrap gap-4">
          <Link
            to="/admin/collections/new"
            className="border border-brown-900 bg-brown-900 px-6 py-3 font-garamond text-sm tracking-wider text-tea-50 uppercase hover:bg-brown-800"
          >
            {lang === 'zh' ? '新建馆藏' : 'New Collection'}
          </Link>
          <Link
            to="/admin/media"
            className="border border-tea-300 bg-tea-50 px-6 py-3 font-garamond text-sm tracking-wider text-brown-900 uppercase hover:border-brown-900"
          >
            {lang === 'zh' ? '上传媒体' : 'Upload Media'}
          </Link>
          <Link
            to="/admin/settings"
            className="border border-tea-300 bg-tea-50 px-6 py-3 font-garamond text-sm tracking-wider text-brown-900 uppercase hover:border-brown-900"
          >
            {lang === 'zh' ? '网站配置' : 'Site Settings'}
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
