/**
 * 磁贴内容渲染：根据磁贴类型显示文本/图片/视频/引言
 * - 图片/视频：点击查看大图（前台查看模式）
 */
import { useState } from 'react';
import type { Tile } from '../../shared/types';
import { useStore } from '@/store/useStore';
import Lightbox from './Lightbox';

interface Props {
  tile: Tile;
  editable?: boolean;
}

export default function TileContent({ tile, editable }: Props) {
  const lang = useStore((s) => s.lang);
  const content = lang === 'zh' ? tile.content_zh : tile.content_en;
  const caption = lang === 'zh' ? tile.caption_zh : tile.caption_en;
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (tile.type === 'text') {
    return (
      <div
        className="tiptap-content h-full overflow-auto p-4 text-brown-950 md:p-6"
        style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
        dangerouslySetInnerHTML={{ __html: content || '' }}
      />
    );
  }

  if (tile.type === 'quote') {
    return (
      <div className="flex h-full items-center justify-center p-6 md:p-8">
        <blockquote
          className="text-center font-serif text-lg italic leading-relaxed text-brown-900 md:text-2xl"
          style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
        >
          {content || ''}
        </blockquote>
      </div>
    );
  }

  if (tile.type === 'image') {
    return (
      <>
        <div
          className={`relative h-full w-full overflow-hidden bg-tea-100 ${
            !editable && tile.media_url ? 'cursor-zoom-in' : ''
          }`}
          onClick={!editable && tile.media_url ? () => setLightboxOpen(true) : undefined}
        >
          {tile.media_url ? (
            <img
              src={tile.media_url}
              alt={caption || ''}
              className="h-full w-full object-contain"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center text-tea-400">
              {lang === 'zh' ? '无图片' : 'No image'}
            </div>
          )}
          {/* 提示 - 仅前台查看模式，移动端常显 */}
          {!editable && tile.media_url && (
            <div className="pointer-events-none absolute right-2 top-2 bg-brown-950/70 px-2 py-1 font-garamond text-xs text-tea-50 opacity-70 md:opacity-0 md:hover:opacity-100">
              {lang === 'zh' ? '点击查看大图' : 'Click to enlarge'}
            </div>
          )}
          {caption && (
            <div
              className="absolute bottom-0 left-0 right-0 bg-brown-950/70 px-3 py-2 font-garamond text-xs text-tea-50"
              style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
            >
              {caption}
            </div>
          )}
        </div>
        {lightboxOpen && (
          <Lightbox
            type="image"
            src={tile.media_url}
            caption={caption || undefined}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </>
    );
  }

  if (tile.type === 'video') {
    return (
      <>
        <div className="relative h-full w-full overflow-hidden bg-brown-950">
          {tile.media_url ? (
            <>
              {/* 编辑模式：直接加载视频带 controls */}
              {editable ? (
                <video
                  src={tile.media_url}
                  controls
                  className="h-full w-full object-contain"
                  preload="metadata"
                />
              ) : (
                <>
                  {/* 前台模式：先显示预览图，点击后才加载视频 */}
                  {tile.media_thumbnail_url && (
                    <img
                      src={tile.media_thumbnail_url}
                      alt={caption || ''}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  )}
                  {/* 轻提示这是一个视频 + 播放按钮覆盖层 */}
                  <div
                    className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 bg-brown-950/20 transition-colors hover:bg-brown-950/40"
                    onClick={() => setLightboxOpen(true)}
                  >
                    <div
                      className="flex h-14 w-14 items-center justify-center bg-brown-950/70 text-tea-50"
                      style={{ borderRadius: '50%' }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
                        <polygon points="8,5 19,12 8,19" />
                      </svg>
                    </div>
                    <span className="font-garamond text-xs tracking-[0.3em] text-tea-50 uppercase">
                      {lang === 'zh' ? '视频 · 点击播放' : 'Video · Click to play'}
                    </span>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center text-tea-400">
              {lang === 'zh' ? '无视频' : 'No video'}
            </div>
          )}
          {caption && (
            <div
              className="pointer-events-none absolute bottom-0 left-0 right-0 bg-brown-950/70 px-3 py-2 font-garamond text-xs text-tea-50"
              style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
            >
              {caption}
            </div>
          )}
        </div>
        {lightboxOpen && (
          <Lightbox
            type="video"
            src={tile.media_url}
            caption={caption || undefined}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </>
    );
  }

  return null;
}
