/**
 * 网站配置：标题、副标题、开门图、页脚
 */
import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { settingsApi, mediaApi } from '@/lib/api';
import AdminLayout from '@/components/AdminLayout';
import type { SiteSettings, MediaItem } from '../../../shared/types';

const DEFAULT_DOOR_IMAGE = 'https://aka.doubaocdn.com/s/Gc2H1wlU9m';

export default function AdminSettings() {
  const lang = useStore((s) => s.lang);
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    settingsApi.get().then(setForm);
    mediaApi.list().then(setMedia);
  }, []);

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await settingsApi.update(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <AdminLayout>
        <p className="text-tea-400">{lang === 'zh' ? '加载中…' : 'Loading…'}</p>
      </AdminLayout>
    );
  }

  const imageMedia = media.filter((m) => m.type === 'image');

  return (
    <AdminLayout>
      <h1 className="mb-8 font-serif text-2xl font-medium text-brown-950">
        {lang === 'zh' ? '网站配置' : 'Site Settings'}
      </h1>

      <div className="max-w-2xl space-y-6">
        {/* 标题 */}
        <div className="border border-tea-200 bg-tea-50 p-6">
          <h2 className="mb-4 font-garamond text-sm tracking-wider text-tea-600 uppercase">
            {lang === 'zh' ? '网站标题' : 'Site Title'}
          </h2>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-garamond text-xs text-tea-600">中文</label>
              <input
                value={form.title_zh}
                onChange={(e) => setForm({ ...form, title_zh: e.target.value })}
                className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              />
            </div>
            <div>
              <label className="mb-1 block font-garamond text-xs text-tea-600">English</label>
              <input
                value={form.title_en}
                onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              />
            </div>
          </div>
        </div>

        {/* 副标题 */}
        <div className="border border-tea-200 bg-tea-50 p-6">
          <h2 className="mb-4 font-garamond text-sm tracking-wider text-tea-600 uppercase">
            {lang === 'zh' ? '副标题' : 'Subtitle'}
          </h2>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-garamond text-xs text-tea-600">中文</label>
              <input
                value={form.subtitle_zh}
                onChange={(e) => setForm({ ...form, subtitle_zh: e.target.value })}
                className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              />
            </div>
            <div>
              <label className="mb-1 block font-garamond text-xs text-tea-600">English</label>
              <input
                value={form.subtitle_en}
                onChange={(e) => setForm({ ...form, subtitle_en: e.target.value })}
                className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              />
            </div>
          </div>
        </div>

        {/* 开门图 */}
        <div className="border border-tea-200 bg-tea-50 p-6">
          <h2 className="mb-4 font-garamond text-sm tracking-wider text-tea-600 uppercase">
            {lang === 'zh' ? '开门图' : 'Door Image'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="h-24 w-32 overflow-hidden border border-tea-300 bg-tea-100">
              <img
                src={form.door_image_url || DEFAULT_DOOR_IMAGE}
                alt="door"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1">
              <input
                value={form.door_image_url}
                onChange={(e) => setForm({ ...form, door_image_url: e.target.value })}
                placeholder={lang === 'zh' ? '图片 URL（留空使用默认）' : 'Image URL (empty for default)'}
                className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              />
              <button
                onClick={() => setShowPicker(!showPicker)}
                className="mt-2 font-garamond text-xs text-tea-600 uppercase hover:text-brown-900"
              >
                {lang === 'zh' ? '从媒体库选择' : 'Pick from media library'}
              </button>
            </div>
          </div>
          {showPicker && (
            <div className="mt-4 grid grid-cols-4 gap-2 border-t border-tea-200 pt-4">
              <button
                onClick={() => { setForm({ ...form, door_image_url: '' }); setShowPicker(false); }}
                className="border border-tea-300 p-2 text-xs text-tea-600 hover:border-brown-900"
              >
                {lang === 'zh' ? '默认' : 'Default'}
              </button>
              {imageMedia.map((m) => (
                <button
                  key={m.id}
                  onClick={() => { setForm({ ...form, door_image_url: m.url }); setShowPicker(false); }}
                  className="border border-tea-300 hover:border-brown-900"
                >
                  <img src={m.url} alt="" className="aspect-video w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 页脚 */}
        <div className="border border-tea-200 bg-tea-50 p-6">
          <h2 className="mb-4 font-garamond text-sm tracking-wider text-tea-600 uppercase">
            {lang === 'zh' ? '页脚文字' : 'Footer Text'}
          </h2>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-garamond text-xs text-tea-600">中文</label>
              <input
                value={form.footer_text_zh}
                onChange={(e) => setForm({ ...form, footer_text_zh: e.target.value })}
                className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              />
            </div>
            <div>
              <label className="mb-1 block font-garamond text-xs text-tea-600">English</label>
              <input
                value={form.footer_text_en}
                onChange={(e) => setForm({ ...form, footer_text_en: e.target.value })}
                className="w-full border border-tea-300 px-3 py-2 outline-none focus:border-brown-900"
              />
            </div>
          </div>
        </div>

        {/* 保存 */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-brown-900 px-8 py-3 font-garamond text-sm tracking-wider text-tea-50 uppercase hover:bg-brown-800 disabled:opacity-50"
          >
            {saving ? (lang === 'zh' ? '保存中…' : 'Saving…') : (lang === 'zh' ? '保存' : 'Save')}
          </button>
          {saved && (
            <span className="font-garamond text-sm text-tea-600">
              {lang === 'zh' ? '已保存' : 'Saved'}
            </span>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
