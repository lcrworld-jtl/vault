/**
 * 馆藏详情页：磁贴画布展示
 */
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { collectionsApi } from '@/lib/api';
import LanguageToggle from '@/components/LanguageToggle';
import TileCanvas from '@/components/TileCanvas';
import type { CollectionDetail } from '../../shared/types';

export default function CollectionDetail() {
  const { id } = useParams<{ id: string }>();
  const lang = useStore((s) => s.lang);
  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    collectionsApi
      .get(id)
      .then(setCollection)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-tea-50">
        <p className="font-garamond text-sm tracking-[0.3em] text-tea-400 uppercase">
          {lang === 'zh' ? '加载中' : 'Loading'}
        </p>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-tea-50">
        <p className="font-serif text-lg text-tea-500">
          {lang === 'zh' ? '馆藏不存在' : 'Collection not found'}
        </p>
        <Link to="/" className="mt-4 font-garamond text-sm text-brown-900 underline">
          {lang === 'zh' ? '返回首页' : 'Back to Home'}
        </Link>
      </div>
    );
  }

  const title = lang === 'zh' ? collection.title_zh : collection.title_en;
  const desc = lang === 'zh' ? collection.desc_zh : collection.desc_en;
  const categoryName = collection.category
    ? lang === 'zh' ? collection.category.name_zh : collection.category.name_en
    : '';

  return (
    <div className="min-h-screen bg-tea-50">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-30 border-b border-tea-200 bg-tea-50/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-12">
          <Link
            to="/"
            className="font-garamond text-sm tracking-[0.2em] text-tea-600 uppercase hover:text-brown-900"
          >
            {lang === 'zh' ? '← 返回' : '← Back'}
          </Link>
          <LanguageToggle />
        </div>
      </header>

      {/* 标题区 */}
      <motion.section
        className="mx-auto max-w-7xl px-4 pt-10 pb-8 md:px-12 md:pt-16 md:pb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {categoryName && (
          <p className="mb-4 font-garamond text-xs tracking-[0.3em] text-tea-500 uppercase">
            {categoryName}
          </p>
        )}
        <h1 className="font-serif text-3xl font-medium text-brown-950 md:text-4xl lg:text-5xl">
          {title}
        </h1>
        {desc && (
          <p className="mt-6 max-w-2xl font-garamond text-base leading-relaxed text-tea-700">
            {desc}
          </p>
        )}
        <div className="mt-8 h-px w-16 bg-brown-900" />
      </motion.section>

      {/* 磁贴画布 */}
      <motion.section
        className="mx-auto max-w-7xl px-4 pb-16 md:px-12 md:pb-24"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <TileCanvas tiles={collection.tiles} />
      </motion.section>
    </div>
  );
}
