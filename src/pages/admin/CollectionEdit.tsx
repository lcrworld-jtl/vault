/**
 * 馆藏编辑：基础信息 + 磁贴可视化编辑器
 * - 10 秒自动保存（仅编辑已存在馆藏，有改动时触发）
 */
import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { collectionsApi, categoriesApi, mediaApi } from '@/lib/api';
import AdminLayout from '@/components/AdminLayout';
import TileEditor from '@/components/TileEditor';
import MediaPicker from '@/components/MediaPicker';
import type { Tile, Category, MediaItem, CollectionInput } from '../../../shared/types';

interface FormData {
  title_zh: string;
  title_en: string;
  desc_zh: string;
  desc_en: string;
  cover_media_id: number | null;
  category_id: number | null;
  sort: number;
  tiles: Tile[];
}

const emptyForm: FormData = {
  title_zh: '',
  title_en: '',
  desc_zh: '',
  desc_en: '',
  cover_media_id: null,
  category_id: null,
  sort: 0,
  tiles: [],
};

export default function CollectionEdit() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const lang = useStore((s) => s.lang);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coverUrl, setCoverUrl] = useState('');
  const [coverPickerOpen, setCoverPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [autoSaveText, setAutoSaveText] = useState('');

  // 自动保存：跟踪上次保存的快照与当前 form 是否有差异
  const lastSavedRef = useRef<string>('');
  const formRef = useRef<FormData>(form);
  formRef.current = form;

  // 深比较序列化（含 tiles 数组）
  const serialize = (f: FormData) => JSON.stringify(f);

  useEffect(() => {
    categoriesApi.list().then(setCategories);
    if (!isNew && id) {
      collectionsApi
        .get(id)
        .then((col) => {
          const next: FormData = {
            title_zh: col.title_zh,
            title_en: col.title_en,
            desc_zh: col.desc_zh,
            desc_en: col.desc_en,
            cover_media_id: col.cover_media_id,
            category_id: col.category_id,
            sort: col.sort,
            tiles: col.tiles,
          };
          setForm(next);
          setCoverUrl(col.cover_url);
          // 记录初始快照
          lastSavedRef.current = serialize(next);
        })
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const handleSave = useCallback(async (silent = false) => {
    const f = formRef.current;
    if (!f.title_zh || !f.title_en) {
      if (!silent) alert(lang === 'zh' ? '请填写中英文标题' : 'Title (zh/en) required');
      return;
    }
    setSaving(true);
    const payload: CollectionInput = { ...f };
    try {
      if (isNew) {
        const res = await collectionsApi.create(payload);
        lastSavedRef.current = serialize(f);
        navigate(`/admin/collections/${res.id}/edit`);
      } else if (id) {
        await collectionsApi.update(Number(id), payload);
        lastSavedRef.current = serialize(f);
        if (silent) {
          setAutoSaveText(lang === 'zh' ? '已自动保存 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) : 'Auto-saved ' + new Date().toLocaleTimeString());
          setTimeout(() => setAutoSaveText(''), 3000);
        } else {
          alert(lang === 'zh' ? '已保存' : 'Saved');
        }
      }
    } catch (e) {
      if (!silent) alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  }, [id, isNew, lang, navigate]);

  // 自动保存：10 秒定时器，仅编辑已存在馆藏且有改动时触发
  useEffect(() => {
    if (isNew || loading) return;
    const timer = setInterval(() => {
      const current = serialize(formRef.current);
      if (current !== lastSavedRef.current && formRef.current.title_zh && formRef.current.title_en) {
        handleSave(true);
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [isNew, loading, handleSave]);

  // 离开页面前若有未保存改动则提示
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (serialize(formRef.current) !== lastSavedRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <p className="text-tea-400">{lang === 'zh' ? '加载中…' : 'Loading…'}</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-medium text-brown-950">
          {isNew ? (lang === 'zh' ? '新建馆藏' : 'New Collection') : (lang === 'zh' ? '编辑馆藏' : 'Edit Collection')}
        </h1>
        <div className="flex items-center gap-3">
          {autoSaveText && (
            <span className="font-garamond text-xs text-tea-500">{autoSaveText}</span>
          )}
          <button
            onClick={() => navigate('/admin/collections')}
            className="border border-tea-300 px-6 py-2 font-garamond text-sm tracking-wider text-tea-600 uppercase hover:border-brown-900"
          >
            {lang === 'zh' ? '返回' : 'Back'}
          </button>
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="bg-brown-900 px-6 py-2 font-garamond text-sm tracking-wider text-tea-50 uppercase hover:bg-brown-800 disabled:opacity-50"
          >
            {saving ? (lang === 'zh' ? '保存中…' : 'Saving…') : (lang === 'zh' ? '保存' : 'Save')}
          </button>
        </div>
      </div>

      {/* 基础信息 */}
      <div className="mb-8 border border-tea-200 bg-tea-50 p-6">
        <h2 className="mb-4 font-garamond text-sm tracking-wider text-tea-600 uppercase">
          {lang === 'zh' ? '基础信息' : 'Basic Info'}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">标题（中文）</label>
            <input
              value={form.title_zh}
              onChange={(e) => setForm({ ...form, title_zh: e.target.value })}
              className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">Title (EN)</label>
            <input
              value={form.title_en}
              onChange={(e) => setForm({ ...form, title_en: e.target.value })}
              className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">简介（中文）</label>
            <textarea
              value={form.desc_zh}
              onChange={(e) => setForm({ ...form, desc_zh: e.target.value })}
              className="h-20 w-full resize-none border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">Description (EN)</label>
            <textarea
              value={form.desc_en}
              onChange={(e) => setForm({ ...form, desc_en: e.target.value })}
              className="h-20 w-full resize-none border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-garamond text-xs text-tea-600">{lang === 'zh' ? '分类' : 'Category'}</label>
            <select
              value={form.category_id ?? ''}
              onChange={(e) => setForm({ ...form, category_id: e.target.value ? Number(e.target.value) : null })}
              className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
            >
              <option value="">{lang === 'zh' ? '无分类' : 'None'}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'zh' ? cat.name_zh : cat.name_en}
                </option>
              ))}
            </select>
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

        {/* 封面选择 */}
        <div className="mt-4">
          <label className="mb-1 block font-garamond text-xs text-tea-600">{lang === 'zh' ? '封面图' : 'Cover Image'}</label>
          <div className="flex items-center gap-4">
            <div className="h-20 w-28 overflow-hidden border border-tea-300 bg-tea-100">
              {coverUrl ? (
                <img src={coverUrl} alt="cover" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-tea-400 text-xs">无</div>
              )}
            </div>
            <button
              onClick={() => setCoverPickerOpen(true)}
              className="border border-tea-300 px-4 py-2 font-garamond text-xs text-brown-900 uppercase hover:border-brown-900"
            >
              {lang === 'zh' ? '选择封面' : 'Select Cover'}
            </button>
            {coverUrl && (
              <button
                onClick={() => { setCoverUrl(''); setForm({ ...form, cover_media_id: null }); }}
                className="font-garamond text-xs text-tea-600 uppercase hover:text-brown-900"
              >
                {lang === 'zh' ? '清除' : 'Clear'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 磁贴编辑器 - 全宽，无内边距限制 */}
      <div className="border border-tea-200 bg-tea-50 p-4">
        <h2 className="mb-4 font-garamond text-sm tracking-wider text-tea-600 uppercase">
          {lang === 'zh' ? '磁贴内容' : 'Tile Content'}
        </h2>
        <TileEditor tiles={form.tiles} onChange={(tiles) => setForm({ ...form, tiles })} />
      </div>

      {/* 封面选择器 */}
      {coverPickerOpen && (
        <MediaPicker
          type="image"
          onSelect={(media: MediaItem) => {
            setCoverUrl(media.url);
            setForm({ ...form, cover_media_id: media.id });
            setCoverPickerOpen(false);
          }}
          onClose={() => setCoverPickerOpen(false)}
        />
      )}
    </AdminLayout>
  );
}
