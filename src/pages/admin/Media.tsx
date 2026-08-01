/**
 * 媒体库：上传 / 查看 / 删除
 */
import { useEffect, useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useStore } from '@/store/useStore';
import { mediaApi } from '@/lib/api';
import AdminLayout from '@/components/AdminLayout';
import type { MediaItem } from '../../../shared/types';

export default function AdminMedia() {
  const lang = useStore((s) => s.lang);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const copyLink = async (m: MediaItem) => {
    const fullUrl = window.location.origin + m.url;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // fallback
      const input = document.createElement('input');
      input.value = fullUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const load = () => mediaApi.list().then(setMedia);
  useEffect(() => { load(); }, []);

  const handleRegenThumbs = async () => {
    setRegenerating(true);
    try {
      const r = await mediaApi.regenerateThumbnails();
      alert(lang === 'zh'
        ? `完成：共 ${r.total} 个，成功 ${r.success}，失败 ${r.failed}`
        : `Done: total ${r.total}, success ${r.success}, failed ${r.failed}`);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
    setRegenerating(false);
  };

  const onDrop = useCallback(async (files: File[]) => {
    setUploading(true);
    for (const file of files) {
      try {
        await mediaApi.upload(file);
      } catch (e) {
        alert((e as Error).message);
      }
    }
    setUploading(false);
    load();
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: true,
  });

  const handleDelete = async (id: number) => {
    if (!confirm(lang === 'zh' ? '确认删除此文件？' : 'Delete this file?')) return;
    await mediaApi.remove(id);
    load();
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <AdminLayout>
      <h1 className="mb-8 font-serif text-2xl font-medium text-brown-950">
        {lang === 'zh' ? '媒体库' : 'Media Library'}
      </h1>

      <div className="mb-6 flex justify-end">
        <button
          onClick={handleRegenThumbs}
          disabled={regenerating}
          className="border border-tea-300 px-4 py-2 font-garamond text-xs tracking-wider text-tea-600 uppercase hover:border-brown-900 hover:text-brown-900 disabled:opacity-50"
        >
          {regenerating
            ? (lang === 'zh' ? '生成中…' : 'Generating…')
            : (lang === 'zh' ? '补生成视频预览图' : 'Regenerate video thumbnails')}
        </button>
      </div>

      {/* 上传区 */}
      <div
        {...getRootProps()}
        className={`mb-8 cursor-pointer border-2 border-dashed p-12 text-center transition-colors ${
          isDragActive ? 'border-brown-900 bg-tea-100' : 'border-tea-300 bg-tea-50 hover:border-tea-500'
        }`}
      >
        <input {...getInputProps()} />
        <p className="font-garamond text-sm tracking-wider text-tea-600 uppercase">
          {uploading
            ? (lang === 'zh' ? '上传中…' : 'Uploading…')
            : isDragActive
            ? (lang === 'zh' ? '拖放文件到此处' : 'Drop files here')
            : (lang === 'zh' ? '点击或拖放图片/视频到此处上传' : 'Click or drag images/videos here to upload')}
        </p>
      </div>

      {/* 媒体网格 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {media.map((m) => (
          <div key={m.id} className="group border border-tea-200 bg-tea-50">
            <div className="relative aspect-square overflow-hidden bg-tea-100">
              {m.type === 'image' ? (
                <img src={m.url} alt={m.filename} className="h-full w-full object-cover" />
              ) : m.thumbnail_url ? (
                <img src={m.thumbnail_url} alt={m.filename} className="h-full w-full object-cover" />
              ) : (
                <video src={m.url} className="h-full w-full object-cover" preload="metadata" />
              )}
              <button
                onClick={() => handleDelete(m.id)}
                className="absolute right-2 top-2 bg-brown-900/80 px-2 py-1 font-garamond text-xs text-tea-50 opacity-0 transition-opacity group-hover:opacity-100"
              >
                {lang === 'zh' ? '删除' : 'Del'}
              </button>
              <button
                onClick={() => copyLink(m)}
                className="absolute left-2 top-2 bg-brown-900/80 px-2 py-1 font-garamond text-xs text-tea-50 opacity-0 transition-opacity group-hover:opacity-100"
              >
                {copiedId === m.id
                  ? (lang === 'zh' ? '已复制 ✓' : 'Copied ✓')
                  : (lang === 'zh' ? '复制链接' : 'Copy link')}
              </button>
            </div>
            <div className="p-2">
              <p className="truncate font-garamond text-xs text-tea-600">{m.filename}</p>
              <p className="font-garamond text-xs text-tea-400">{formatSize(m.size)}</p>
            </div>
          </div>
        ))}
      </div>

      {media.length === 0 && (
        <p className="py-12 text-center font-garamond text-sm text-tea-400">
          {lang === 'zh' ? '暂无媒体文件' : 'No media files'}
        </p>
      )}
    </AdminLayout>
  );
}
