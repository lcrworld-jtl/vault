/**
 * 页面转场动画组件：类似 PPT 平滑切换效果
 * - 进入：淡入 + 轻微位移 + 模糊到清晰
 * - 退出：反向
 * - 持续时间 0.4s，缓动曲线平滑
 */
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** 唯一 key，路由切换时变化触发动画 */
  pageKey: string;
}

const variants = {
  initial: {
    opacity: 0,
    filter: 'blur(6px)',
  },
  enter: {
    opacity: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] },
  },
  exit: {
    opacity: 0,
    filter: 'blur(6px)',
    transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
  },
};

export default function PageTransition({ children, pageKey }: Props) {
  return (
    <motion.div
      key={pageKey}
      variants={variants}
      initial="initial"
      animate="enter"
      exit="exit"
      style={{ minHeight: '100vh' }}
    >
      {children}
    </motion.div>
  );
}
