/**
 * 分类路由：列表 / 增删改
 */
import { Router, type Request, type Response } from 'express';
import { db } from '../db.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import type { CategoryInput } from '../../shared/types.js';

const router = Router();

/**
 * GET /api/categories
 */
router.get('/', (_req: Request, res: Response): void => {
  const rows = db.prepare('SELECT * FROM category ORDER BY sort ASC, id ASC').all() as any[];
  res.json(rows.map((r) => ({
    id: r.id,
    name_zh: r.name_zh,
    name_en: r.name_en,
    sort: r.sort,
  })));
});

/**
 * POST /api/categories  (需鉴权)
 */
router.post('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const body = req.body as CategoryInput;
  if (!body.name_zh || !body.name_en) {
    res.status(400).json({ error: '名称不可为空 / Name required' });
    return;
  }
  const info = db.prepare('INSERT INTO category (name_zh, name_en, sort) VALUES (?, ?, ?)').run(
    body.name_zh, body.name_en, body.sort ?? 0
  );
  res.json({ id: Number(info.lastInsertRowid) });
});

/**
 * PUT /api/categories/:id  (需鉴权)
 */
router.put('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const id = Number(req.params.id);
  const body = req.body as Partial<CategoryInput>;
  const fields: string[] = [];
  const values: any[] = [];
  if (body.name_zh !== undefined) { fields.push('name_zh = ?'); values.push(body.name_zh); }
  if (body.name_en !== undefined) { fields.push('name_en = ?'); values.push(body.name_en); }
  if (body.sort !== undefined) { fields.push('sort = ?'); values.push(body.sort); }
  if (fields.length === 0) {
    res.json({ success: true });
    return;
  }
  values.push(id);
  db.prepare(`UPDATE category SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  res.json({ success: true });
});

/**
 * DELETE /api/categories/:id  (需鉴权)
 */
router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM category WHERE id = ?').run(id);
  res.json({ success: true });
});

export default router;
