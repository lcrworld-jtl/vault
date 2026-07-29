/**
 * 磁贴画布展示（前台只读）：
 * - 桌面端：使用 react-grid-layout 呈现磁贴布局
 * - 移动端：垂直堆叠，每个磁贴占满宽度，保证可读性
 */
import { useState, useEffect, useMemo } from 'react';
import GridLayout, { WidthProvider, type Layout } from 'react-grid-layout';
import type { Tile } from '../../shared/types';
import TileContent from './TileContent';

const ResponsiveGrid = WidthProvider(GridLayout);

interface Props {
  tiles: Tile[];
}

// 移动端断点
const MOBILE_BREAKPOINT = 768;

export default function TileCanvas({ tiles }: Props) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const layout = useMemo<Layout[]>(
    () =>
      tiles.map((t) => ({
        i: t.id,
        x: t.x,
        y: t.y,
        w: t.w,
        h: t.h,
        static: true,
      })),
    [tiles]
  );

  if (tiles.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-tea-400">
        暂无内容
      </div>
    );
  }

  // 移动端：垂直堆叠，按 y 坐标排序
  if (isMobile) {
    const sorted = [...tiles].sort((a, b) => a.y - b.y || a.x - b.x);
    return (
      <div className="flex flex-col gap-3">
        {sorted.map((tile) => {
          // 根据磁贴类型决定高度
          let minHeight = '200px';
          if (tile.type === 'text') minHeight = `${Math.max(200, tile.h * 30)}px`;
          else if (tile.type === 'quote') minHeight = '180px';
          else if (tile.type === 'image') minHeight = `${Math.max(240, tile.h * 40)}px`;
          else if (tile.type === 'video') minHeight = `${Math.max(240, tile.h * 40)}px`;
          return (
            <div
              key={tile.id}
              className="fade-in-only overflow-hidden border border-tea-200 bg-tea-50"
              style={{ minHeight }}
            >
              <TileContent tile={tile} />
            </div>
          );
        })}
      </div>
    );
  }

  // 桌面端：react-grid-layout
  return (
    <div className="w-full">
      <ResponsiveGrid
        className="layout"
        layout={layout}
        cols={12}
        rowHeight={60}
        margin={[6, 6]}
        containerPadding={[0, 0]}
        isDraggable={false}
        isResizable={false}
        compactType="vertical"
        useCSSTransforms
      >
        {tiles.map((tile) => (
          <div
            key={tile.id}
            className="fade-in-only overflow-hidden border border-tea-200 bg-tea-50"
          >
            <TileContent tile={tile} />
          </div>
        ))}
      </ResponsiveGrid>
    </div>
  );
}
