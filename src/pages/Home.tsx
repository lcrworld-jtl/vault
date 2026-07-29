/**
 * 首页：开门入场动画 + 滚动淡出 + 馆藏错位磁贴列表
 * - 开门图随手指/滚动逐渐淡出（手势跟随），回拉可恢复
 * - 馆藏按后台 sort 顺序排列，分类仅作标签显示，不提供筛选
 * - 馆藏图片左右错位排列
 */
import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { collectionsApi, categoriesApi, settingsApi } from '@/lib/api';
import LanguageToggle from '@/components/LanguageToggle';
import type { Collection, Category, SiteSettings } from '../../shared/types';

const DEFAULT_DOOR_IMAGE = 'https://aka.doubaocdn.com/s/Gc2H1wlU9m';

export default function Home() {
  const lang = useStore((s) => s.lang);
  const [doorOpen, setDoorOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  // 开门图区域的滚动淡出：基于窗口滚动进度
  // heroRef 用于计算滚动进度
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  // hero 随滚动淡出（仅透明度 + 轻微缩放，文字不模糊）
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 600], [1, 0.96]);
  // 内容区在开门图淡出后浮现
  const contentOpacity = useTransform(scrollY, [300, 700], [0, 1]);
  const contentY = useTransform(scrollY, [300, 700], [40, 0]);

  useEffect(() => {
    const timer = setTimeout(() => setDoorOpen(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    Promise.all([settingsApi.get(), categoriesApi.list(), collectionsApi.list()])
      .then(([s, c, col]) => {
        setSettings(s);
        setCategories(c);
        setCollections(col);
      })
      .finally(() => setLoading(false));
  }, []);

  const title = lang === 'zh' ? settings?.title_zh : settings?.title_en;
  const subtitle = lang === 'zh' ? settings?.subtitle_zh : settings?.subtitle_en;
  const doorImage = settings?.door_image_url || DEFAULT_DOOR_IMAGE;
  const footerText = lang === 'zh' ? settings?.footer_text_zh : settings?.footer_text_en;

  return (
    <div className="min-h-screen bg-tea-50">
      {/* 开门入场动画 - 固定定位，随滚动淡出 */}
      <motion.section
        ref={heroRef}
        className="fixed inset-0 z-20 h-screen w-full overflow-hidden"
        style={{ opacity: heroOpacity, scale: heroScale }}
      >
        {/* 背景图 */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${doorImage})` }}
        />
        <div className="absolute inset-0 bg-brown-950/30" />

        {/* 左门：宽度多 2px，与右门在中央相接处重叠，消除子像素 1px 缝隙（否则会露出背景图+棕色遮罩形成棕色细线） */}
        <motion.div
          className="absolute left-0 top-0 h-full w-[calc(50%+2px)] bg-brown-900"
          initial={{ x: 0 }}
          animate={{ x: doorOpen ? '-100%' : '0%' }}
          transition={{ duration: 1.6, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="flex h-full flex-col items-center justify-center">
            <div className="h-3/4 w-px bg-tea-500/30" />
          </div>
          <div className="absolute right-6 top-1/2 h-12 w-1 -translate-y-1/2 bg-tea-300/40" />
        </motion.div>

        {/* 右门 */}
        <motion.div
          className="absolute right-0 top-0 h-full w-1/2 bg-brown-900"
          initial={{ x: 0 }}
          animate={{ x: doorOpen ? '100%' : '0%' }}
          transition={{ duration: 1.6, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="flex h-full flex-col items-center justify-center">
            <div className="h-3/4 w-px bg-tea-500/30" />
          </div>
          <div className="absolute left-6 top-1/2 h-12 w-1 -translate-y-1/2 bg-tea-300/40" />
        </motion.div>

        {/* 中央标题 */}
        <AnimatePresence>
          {doorOpen && (
            <motion.div
              className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 1.2 }}
            >
              <h1 className="text-center font-serif text-3xl font-medium leading-tight text-tea-50 md:text-5xl lg:text-6xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-4 text-center font-garamond text-sm tracking-[0.3em] text-tea-300 md:text-base">
                  {subtitle}
                </p>
              )}
              <motion.div
                className="absolute bottom-12 flex flex-col items-center"
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="font-garamond text-xs tracking-[0.3em] text-tea-300 uppercase">
                  {lang === 'zh' ? '下拉浏览' : 'Scroll'}
                </span>
                <div className="mt-2 h-8 w-px bg-tea-300/50" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 语言切换 */}
        <div className="absolute right-6 top-6 z-20">
          <LanguageToggle className="text-tea-50" />
        </div>
      </motion.section>

      {/* 占位空间：让页面可滚动（hero 高度） */}
      <div className="h-screen" />

      {/* 馆藏列表 - 随滚动浮现 */}
      <motion.section
        className="relative z-30 mx-auto max-w-7xl px-4 py-12 md:px-12 md:py-20"
        style={{ opacity: contentOpacity, y: contentY }}
      >
        {/* 顶部栏：仅管理入口，无分类筛选 */}
        <div className="mb-12 flex items-center justify-end border-b border-tea-200 pb-4">
          <Link
            to="/admin"
            className="font-garamond text-xs tracking-[0.2em] text-tea-400 uppercase hover:text-brown-900"
          >
            {lang === 'zh' ? '管理' : 'Admin'}
          </Link>
        </div>

        {/* 馆藏磁贴 - 错位排列 */}
        {loading ? (
          <div className="flex h-64 items-center justify-center text-tea-400">
            {lang === 'zh' ? '加载中…' : 'Loading…'}
          </div>
        ) : collections.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-tea-400">
            <p className="font-serif text-lg">{lang === 'zh' ? '馆藏即将上线' : 'Collection coming soon'}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-12 md:gap-20">
            {collections.map((col, idx) => {
              // 错位排列：偶数索引图片在左，奇数索引图片在右
              const imageOnLeft = idx % 2 === 0;
              const title = lang === 'zh' ? col.title_zh : col.title_en;
              const desc = lang === 'zh' ? col.desc_zh : col.desc_en;
              const categoryName = col.category
                ? lang === 'zh' ? col.category.name_zh : col.category.name_en
                : '';

              return (
                <motion.div
                  key={col.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
                  className={`flex flex-col gap-6 md:gap-10 ${
                    imageOnLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                  } md:items-center`}
                >
                  {/* 图片 */}
                  <Link
                    to={`/collection/${col.id}`}
                    className="group relative block aspect-[4/3] w-full overflow-hidden border border-tea-200 bg-tea-100 md:w-1/2"
                  >
                    {col.cover_url ? (
                      <img
                        src={col.cover_url}
                        alt={title}
                        className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-tea-200">
                        <span className="font-serif text-7xl text-tea-400">
                          {title.charAt(0)}
                        </span>
                      </div>
                    )}
                    {categoryName && (
                      <span className="absolute left-0 top-0 bg-brown-900 px-3 py-1 font-garamond text-xs tracking-widest text-tea-50 uppercase">
                        {categoryName}
                      </span>
                    )}
                  </Link>

                  {/* 文字 */}
                  <div className="w-full md:w-1/2">
                    <Link to={`/collection/${col.id}`} className="group block">
                      <h2 className="font-serif text-2xl font-medium text-brown-950 transition-colors group-hover:text-brown-700 md:text-3xl">
                        {title}
                      </h2>
                    </Link>
                    {desc && (
                      <p className="mt-4 max-w-xl font-garamond text-sm leading-relaxed text-tea-700 md:text-base">
                        {desc}
                      </p>
                    )}
                    <Link
                      to={`/collection/${col.id}`}
                      className="mt-6 inline-block border-b border-brown-900 pb-1 font-garamond text-xs tracking-[0.2em] text-brown-900 uppercase transition-all hover:border-tea-500 hover:text-tea-600"
                    >
                      {lang === 'zh' ? '查看详情' : 'View Details'} →
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* 页脚 */}
      <footer className="relative z-30 border-t border-tea-200 py-8 text-center">
        {footerText && (
          <p className="font-garamond text-xs tracking-[0.3em] text-tea-500 uppercase">
            {footerText}
          </p>
        )}
        
      </footer>
    </div>
  );
}
