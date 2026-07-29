/**
 * 磁贴可视化编辑器：拖拽添加/移动/缩放磁贴，编辑内容
 * 桌面端优化：顶部工具条 + 全宽画布 + 可折叠属性面板
 */
import { useState, useCallback, useRef } from 'react';
import GridLayout, { WidthProvider, type Layout } from 'react-grid-layout';
import { useStore } from '@/store/useStore';
import type { Tile, TileType, MediaItem } from '../../shared/types';
import TileContent from './TileContent';
import TipTapEditor from './TipTapEditor';
import MediaPicker from './MediaPicker';

const ResponsiveGrid = WidthProvider(GridLayout);

interface Props {
  tiles: Tile[];
  onChange: (tiles: Tile[]) => void;
}

const TILE_LABELS: Record<TileType, { zh: string; en: string }> = {
  text: { zh: '文本', en: 'Text' },
  image: { zh: '图片', en: 'Image' },
  video: { zh: '视频', en: 'Video' },
  quote: { zh: '引言', en: 'Quote' },
};

const DEFAULT_SIZE: Record<TileType, { w: number; h: number }> = {
  text: { w: 6, h: 8 },
  image: { w: 5, h: 7 },
  video: { w: 7, h: 10 },
  quote: { w: 6, h: 5 },
};

export default function TileEditor({ tiles, onChange }: Props) {
  const lang = useStore((s) => s.lang);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editorLang, setEditorLang] = useState<'zh' | 'en'>('zh');
  const [panelOpen, setPanelOpen] = useState(true);
  const nextIdRef = useRef(0);

  const layout: Layout[] = tiles.map((t) => ({
    i: t.id,
    x: t.x,
    y: t.y,
    w: t.w,
    h: t.h,
    minW: 2,
    minH: 3,
  }));

  const onLayoutChange = useCallback((newLayout: Layout[]) => {
    onChange(
      tiles.map((t) => {
        const item = newLayout.find((l) => l.i === t.id);
        return item ? { ...t, x: item.x, y: item.y, w: item.w, h: item.h } : t;
      })
    );
  }, [tiles, onChange]);

  const addTile = (type: TileType) => {
    nextIdRef.current += 1;
    const id = `tile-${Date.now()}-${nextIdRef.current}`;
    const size = DEFAULT_SIZE[type];
    const maxY = tiles.reduce((max, t) => Math.max(max, t.y + t.h), 0);
    const newTile: Tile = {
      id,
      type,
      x: 0,
      y: maxY,
      w: size.w,
      h: size.h,
      content_zh: '',
      content_en: '',
      media_id: null,
      media_url: '',
      caption_zh: '',
      caption_en: '',
    };
    onChange([...tiles, newTile]);
    setSelectedId(id);
    setPanelOpen(true);
  };

  const deleteTile = (id: string) => {
    onChange(tiles.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const updateTile = (id: string, patch: Partial<Tile>) => {
    onChange(tiles.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const selectedTile = tiles.find((t) => t.id === selectedId) || null;

  return (
    <div className="flex flex-col">
      {/* 顶部工具条：组件库 + 操作提示 */}
      <div className="mb-4 flex flex-wrap items-center gap-3 border border-tea-200 bg-tea-100 px-4 py-3">
        <span className="font-garamond text-xs tracking-wider text-tea-500 uppercase">
          {lang === 'zh' ? '添加组件' : 'Add Block'}
        </span>
        <div className="flex gap-2">
          {(Object.keys(TILE_LABELS) as TileType[]).map((type) => (
            <button
              key={type}
              onClick={() => addTile(type)}
              className="border border-tea-300 bg-tea-50 px-4 py-2 font-garamond text-sm text-brown-900 hover:border-brown-900 hover:bg-tea-200"
            >
              {lang === 'zh' ? TILE_LABELS[type].zh : TILE_LABELS[type].en}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="font-garamond text-xs text-tea-500">
            {lang === 'zh' ? '拖拽移动 · 右下角缩放 · 点击编辑' : 'Drag to move · bottom-right to resize · click to edit'}
          </span>
          {selectedTile && (
            <button
              onClick={() => setPanelOpen(!panelOpen)}
              className="border border-tea-300 bg-tea-50 px-3 py-1 font-garamond text-xs text-brown-900 hover:border-brown-900"
            >
              {panelOpen
                ? (lang === 'zh' ? '收起属性' : 'Hide Props')
                : (lang === 'zh' ? '展开属性' : 'Show Props')}
            </button>
          )}
        </div>
      </div>

      {/* 主区域：画布 + 属性面板 */}
      <div className="flex gap-4">
        {/* 画布 */}
        <div className={panelOpen && selectedTile ? 'flex-1' : 'flex-1'}>
          <div className="border border-tea-300 bg-tea-100 p-3" style={{ minHeight: '600px' }}>
            {tiles.length === 0 ? (
              <div className="flex h-96 items-center justify-center text-tea-400">
                {lang === 'zh' ? '从上方添加组件开始编辑' : 'Add blocks from the toolbar above to start'}
              </div>
            ) : (
              <ResponsiveGrid
                className="layout"
                layout={layout}
                cols={12}
                rowHeight={60}
                margin={[8, 8]}
                containerPadding={[4, 4]}
                isDraggable
                isResizable
                compactType="vertical"
                useCSSTransforms
                onLayoutChange={onLayoutChange}
                draggableHandle=".tile-drag-handle"
              >
                {tiles.map((tile) => (
                  <div
                    key={tile.id}
                    className={`relative overflow-hidden border bg-tea-50 ${
                      selectedId === tile.id ? 'border-brown-900 ring-2 ring-brown-900' : 'border-tea-300'
                    }`}
                    onClick={() => setSelectedId(tile.id)}
                  >
                    {/* 拖拽手柄 */}
                    <div className="tile-drag-handle absolute left-0 right-0 top-0 z-20 flex h-7 cursor-move items-center justify-between bg-brown-900/85 px-2 opacity-0 transition-opacity hover:opacity-100">
                      <span className="font-garamond text-xs text-tea-50">
                        {lang === 'zh' ? TILE_LABELS[tile.type].zh : TILE_LABELS[tile.type].en}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteTile(tile.id); }}
                        className="font-garamond text-xs text-tea-50 hover:text-tea-300"
                      >
                        ×
                      </button>
                    </div>
                    {/* 选中标识 */}
                    {selectedId === tile.id && (
                      <div className="absolute right-1 top-1 z-10 bg-brown-900 px-2 py-0.5 font-garamond text-xs text-tea-50">
                        {lang === 'zh' ? '编辑中' : 'Editing'}
                      </div>
                    )}
                    <TileContent tile={tile} editable />
                  </div>
                ))}
              </ResponsiveGrid>
            )}
          </div>
        </div>

        {/* 右侧属性面板 */}
        {panelOpen && selectedTile && (
          <div className="w-80 shrink-0">
            <h3 className="mb-3 font-garamond text-xs tracking-wider text-tea-500 uppercase">
              {lang === 'zh' ? '属性' : 'Properties'}
            </h3>
            <div className="space-y-4 border border-tea-200 bg-tea-50 p-4">
              <p className="font-garamond text-xs tracking-wider text-tea-500 uppercase">
                {lang === 'zh' ? TILE_LABELS[selectedTile.type].zh : TILE_LABELS[selectedTile.type].en}
              </p>

              {/* 文本/引言：编辑器 */}
              {(selectedTile.type === 'text' || selectedTile.type === 'quote') && (
                <div>
                  <div className="mb-2 flex gap-2">
                    <button
                      onClick={() => setEditorLang('zh')}
                      className={`px-3 py-1 font-garamond text-xs ${editorLang === 'zh' ? 'bg-brown-900 text-tea-50' : 'text-tea-600 border border-tea-300'}`}
                    >中文</button>
                    <button
                      onClick={() => setEditorLang('en')}
                      className={`px-3 py-1 font-garamond text-xs ${editorLang === 'en' ? 'bg-brown-900 text-tea-50' : 'text-tea-600 border border-tea-300'}`}
                    >EN</button>
                  </div>
                  {selectedTile.type === 'text' ? (
                    <TipTapEditor
                      content={editorLang === 'zh' ? selectedTile.content_zh || '' : selectedTile.content_en || ''}
                      onChange={(html) => updateTile(selectedTile.id, editorLang === 'zh' ? { content_zh: html } : { content_en: html })}
                      placeholder={editorLang === 'zh' ? '输入中文内容…' : 'Type English content…'}
                    />
                  ) : (
                    <textarea
                      value={editorLang === 'zh' ? selectedTile.content_zh || '' : selectedTile.content_en || ''}
                      onChange={(e) => updateTile(selectedTile.id, editorLang === 'zh' ? { content_zh: e.target.value } : { content_en: e.target.value })}
                      className="h-32 w-full resize-y border border-tea-300 p-2 outline-none focus:border-brown-900"
                      placeholder={editorLang === 'zh' ? '输入引言…' : 'Quote text…'}
                    />
                  )}
                </div>
              )}

              {/* 图片/视频：媒体选择 + 说明 */}
              {(selectedTile.type === 'image' || selectedTile.type === 'video') && (
                <div className="space-y-3">
                  <button
                    onClick={() => setPickerOpen(true)}
                    className="w-full border border-tea-300 bg-tea-100 px-3 py-2 font-garamond text-xs text-brown-900 hover:border-brown-900"
                  >
                    {selectedTile.media_url
                      ? (lang === 'zh' ? '更换媒体' : 'Change Media')
                      : (lang === 'zh' ? '选择媒体' : 'Select Media')}
                  </button>
                  {selectedTile.media_url && (
                    <div className="border border-tea-300 p-1">
                      {selectedTile.type === 'image' ? (
                        <img src={selectedTile.media_url} alt="" className="h-32 w-full object-cover" />
                      ) : (
                        <video src={selectedTile.media_url} className="h-32 w-full object-cover" preload="metadata" controls />
                      )}
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block font-garamond text-xs text-tea-600">{lang === 'zh' ? '说明（中文）' : 'Caption (ZH)'}</label>
                    <input
                      value={selectedTile.caption_zh || ''}
                      onChange={(e) => updateTile(selectedTile.id, { caption_zh: e.target.value })}
                      className="w-full border border-tea-300 px-2 py-1 text-sm outline-none focus:border-brown-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-garamond text-xs text-tea-600">Caption (EN)</label>
                    <input
                      value={selectedTile.caption_en || ''}
                      onChange={(e) => updateTile(selectedTile.id, { caption_en: e.target.value })}
                      className="w-full border border-tea-300 px-2 py-1 text-sm outline-none focus:border-brown-900"
                    />
                  </div>
                </div>
              )}

              {/* 尺寸信息 */}
              <div className="border-t border-tea-200 pt-3">
                <p className="font-garamond text-xs text-tea-500">
                  {lang === 'zh' ? '尺寸' : 'Size'}: {selectedTile.w} × {selectedTile.h}
                </p>
                <p className="mt-1 font-garamond text-xs text-tea-500">
                  {lang === 'zh' ? '位置' : 'Pos'}: ({selectedTile.x}, {selectedTile.y})
                </p>
              </div>

              <button
                onClick={() => deleteTile(selectedTile.id)}
                className="w-full border border-brown-800 px-3 py-2 font-garamond text-xs text-brown-800 uppercase hover:bg-brown-900 hover:text-tea-50"
              >
                {lang === 'zh' ? '删除此磁贴' : 'Delete Tile'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 媒体选择器弹窗 */}
      {pickerOpen && selectedTile && (
        <MediaPicker
          type={selectedTile.type === 'image' ? 'image' : selectedTile.type === 'video' ? 'video' : undefined}
          onSelect={(media: MediaItem) => {
            updateTile(selectedTile.id, { media_id: media.id, media_url: media.url });
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
