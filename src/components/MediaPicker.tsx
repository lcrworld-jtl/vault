/**
 * 媒体选择器：从媒体库选取图片或视频
 */
import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { mediaApi } from '@/lib/api';
import type { MediaItem } from '../../shared/types';

interface Props {
  type?: 'image' | 'video';
  onSelect: (media: MediaItem) => void;
  onClose: () => void;
}

export default function MediaPicker({ type, onSelect, onClose }: Props) {
  const lang = useStore((s) => s.lang);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mediaApi.list().then((m) => {
      setMedia(type ? m.filter((item) => item.type === type) : m);
      setLoading(false);
    });
  }, [type]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brown-950/60" onClick={onClose}>
      <div
        className="max-h-[80vh] w-full max-w-3xl overflow-auto border border-tea-300 bg-tea-50 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-lg font-medium text-brown-950">
            {lang === 'zh' ? '选择媒体' : 'Select Media'}
          </h2>
          <button onClick={onClose} className="font-garamond text-sm text-tea-600 hover:text-brown-900">
            {lang === 'zh' ? '关闭' : 'Close'}
          </button>
        </div>
        {loading ? (
          <p className="py-8 text-center text-tea-400">{lang === 'zh' ? '加载中…' : 'Loading…'}</p>
        ) : media.length === 0 ? (
          <p className="py-8 text-center text-tea-400">
            {lang === 'zh' ? '暂无媒体，请先到媒体库上传' : 'No media found. Please upload in Media Library first.'}
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {media.map((m) => (
              <button
                key={m.id}
                onClick={() => onSelect(m)}
                className="border border-tea-300 hover:border-brown-900"
              >
                <div className="aspect-square overflow-hidden bg-tea-100">
                  {m.type === 'image' ? (
                    <img src={m.url} alt={m.filename} className="h-full w-full object-cover" />
                  ) : (
                    <video src={m.url} className="h-full w-full object-cover" preload="metadata" />
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
