/**
 * 全屏查看大图/视频组件
 * - 点击任意位置或 ESC 关闭
 * - caption 位于媒体下方，不遮挡媒体
 * - 外层滚动 + 内层 min-h 居中，解决移动端 flex+overflow 顶部不可见问题
 * - 使用 dvh 适配移动端浏览器地址栏
 * - 通过 Portal 渲染到 body，脱离磁贴的 transform/overflow 祖先
 *   （CSS 规范：transform/filter 祖先会捕获 fixed 后代，导致 Lightbox 被磁贴裁切）
 */
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store/useStore';

interface Props {
  type: 'image' | 'video';
  src: string;
  caption?: string;
  onClose: () => void;
}

export default function Lightbox({ type, src, caption, onClose }: Props) {
  const lang = useStore((s) => s.lang);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 overflow-y-auto bg-brown-950/95"
        style={{ height: '100dvh' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      >
        {/* 右上角关闭按钮 - 固定定位 */}
        <button
          type="button"
          onClick={onClose}
          aria-label="close"
          className="fixed right-4 top-4 z-20 flex h-11 w-11 items-center justify-center bg-brown-950/70 text-tea-50 hover:bg-brown-950"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>

        {/* 提示文字 - 固定定位 */}
        <div className="pointer-events-none fixed left-4 top-4 z-20 font-garamond text-xs tracking-[0.3em] text-tea-300 uppercase">
          ESC · {lang === 'zh' ? '点击关闭' : 'Click to close'}
        </div>

        {/* 内容容器：min-h 撑满视口，flex 居中；超高时外层滚动可到达顶部 */}
        <div
          className="flex min-h-full flex-col items-center justify-center px-4 py-16"
          onClick={onClose}
        >
          <motion.div
            className="relative flex max-w-full flex-col items-center"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {type === 'image' ? (
              <img
                src={src}
                alt={caption || ''}
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />
            ) : (
              <video
                src={src}
                controls
                autoPlay
                className="max-h-[72vh] w-auto max-w-full"
                preload="auto"
              />
            )}
            {caption && (
              <div
                className="mt-4 max-w-full bg-brown-950/70 px-4 py-2 text-center font-garamond text-sm text-tea-50"
                style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
              >
                {caption}
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
