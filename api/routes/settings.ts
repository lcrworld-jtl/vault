/**
 * 网站配置路由：读取 / 更新
 */
import { Router, type Request, type Response } from 'express';
import { db } from '../db.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import type { SiteSettings } from '../../shared/types.js';

const router = Router();

function getSettings(): SiteSettings {
  const row = db.prepare('SELECT * FROM settings WHERE id = 1').get() as any;
  if (!row) {
    return {
      title_zh: '井天乐的个人收藏馆',
      title_en: "Jing Tianle's Personal Collection",
      subtitle_zh: '私人典藏 · 数字陈列',
      subtitle_en: 'A Private Digital Archive',
      door_image_url: '',
      footer_text_zh: '井天乐 · 谨藏',
      footer_text_en: 'Curated by Jing Tianle',
    };
  }
  return {
    title_zh: row.title_zh,
    title_en: row.title_en,
    subtitle_zh: row.subtitle_zh,
    subtitle_en: row.subtitle_en,
    door_image_url: row.door_image_url,
    footer_text_zh: row.footer_text_zh,
    footer_text_en: row.footer_text_en,
  };
}

/**
 * GET /api/settings
 */
router.get('/', (_req: Request, res: Response): void => {
  res.json(getSettings());
});

/**
 * PUT /api/settings  (需鉴权)
 */
router.put('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const body = req.body as Partial<SiteSettings>;
  const current = getSettings();
  const merged = { ...current, ...body };
  db.prepare(`
    UPDATE settings SET
      title_zh = ?, title_en = ?,
      subtitle_zh = ?, subtitle_en = ?,
      door_image_url = ?,
      footer_text_zh = ?, footer_text_en = ?
    WHERE id = 1
  `).run(
    merged.title_zh, merged.title_en,
    merged.subtitle_zh, merged.subtitle_en,
    merged.door_image_url,
    merged.footer_text_zh, merged.footer_text_en
  );
  res.json(merged);
});

export default router;
