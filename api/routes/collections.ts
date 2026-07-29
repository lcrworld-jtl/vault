/**
 * 馆藏路由：列表 / 详情 / 增删改
 */
import { Router, type Request, type Response } from 'express';
import { db } from '../db.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import type { Tile, CollectionInput } from '../../shared/types.js';

const router = Router();

/**
 * 生成 slug：用 id 保证唯一，标题做 slug 友好处理
 */
function makeSlug(id: number, title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${base || 'item'}-${id}`;
}

/**
 * 查询馆藏列表（含封面 url、分类信息）
 */
function queryCollectionList(categoryId?: number) {
  const stmt = categoryId
    ? db.prepare(`
        SELECT c.*, m.url as cover_url, cat.name_zh as cat_name_zh, cat.name_en as cat_name_en, cat.sort as cat_sort
        FROM collection c
        LEFT JOIN media m ON c.cover_media_id = m.id
        LEFT JOIN category cat ON c.category_id = cat.id
        WHERE c.category_id = ?
        ORDER BY c.sort ASC, c.id DESC
      `)
    : db.prepare(`
        SELECT c.*, m.url as cover_url, cat.name_zh as cat_name_zh, cat.name_en as cat_name_en, cat.sort as cat_sort
        FROM collection c
        LEFT JOIN media m ON c.cover_media_id = m.id
        LEFT JOIN category cat ON c.category_id = cat.id
        ORDER BY c.sort ASC, c.id DESC
      `);
  const rows = (categoryId ? stmt.all(categoryId) : stmt.all()) as any[];

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title_zh: r.title_zh,
    title_en: r.title_en,
    desc_zh: r.desc_zh,
    desc_en: r.desc_en,
    cover_media_id: r.cover_media_id,
    cover_url: r.cover_url || '',
    category_id: r.category_id,
    category: r.category_id ? { id: r.category_id, name_zh: r.cat_name_zh, name_en: r.cat_name_en, sort: r.cat_sort } : null,
    sort: r.sort,
    created_at: r.created_at,
    updated_at: r.updated_at,
  }));
}

/**
 * 查询单个馆藏的磁贴（含媒体 url）
 */
function queryTiles(collectionId: number): Tile[] {
  const rows = db.prepare(`
    SELECT t.*, m.url as media_url, m.thumbnail_url as media_thumbnail_url
    FROM tile t
    LEFT JOIN media m ON t.media_id = m.id
    WHERE t.collection_id = ?
    ORDER BY t.sort ASC, t.y ASC, t.x ASC
  `).all(collectionId) as any[];
  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    x: r.x,
    y: r.y,
    w: r.w,
    h: r.h,
    content_zh: r.content_zh || '',
    content_en: r.content_en || '',
    media_id: r.media_id,
    media_url: r.media_url || '',
    media_thumbnail_url: r.media_thumbnail_url || '',
    caption_zh: r.caption_zh || '',
    caption_en: r.caption_en || '',
  }));
}

/**
 * GET /api/collections?category=
 */
router.get('/', (req: Request, res: Response): void => {
  const categoryId = req.query.category ? Number(req.query.category) : undefined;
  const list = queryCollectionList(categoryId);
  res.json(list);
});

/**
 * GET /api/collections/:id  (支持用 id 或 slug 查询)
 */
router.get('/:idOrSlug', (req: Request, res: Response): void => {
  const { idOrSlug } = req.params;
  const isNumeric = /^\d+$/.test(idOrSlug);
  const where = isNumeric ? 'c.id = ?' : 'c.slug = ?';
  const row = db.prepare(`
    SELECT c.*, m.url as cover_url, cat.name_zh as cat_name_zh, cat.name_en as cat_name_en, cat.sort as cat_sort
    FROM collection c
    LEFT JOIN media m ON c.cover_media_id = m.id
    LEFT JOIN category cat ON c.category_id = cat.id
    WHERE ${where}
  `).get(idOrSlug) as any;

  if (!row) {
    res.status(404).json({ error: '馆藏不存在 / Collection not found' });
    return;
  }

  const tiles = queryTiles(row.id);
  res.json({
    id: row.id,
    slug: row.slug,
    title_zh: row.title_zh,
    title_en: row.title_en,
    desc_zh: row.desc_zh,
    desc_en: row.desc_en,
    cover_media_id: row.cover_media_id,
    cover_url: row.cover_url || '',
    category_id: row.category_id,
    category: row.category_id ? { id: row.category_id, name_zh: row.cat_name_zh, name_en: row.cat_name_en, sort: row.cat_sort } : null,
    sort: row.sort,
    created_at: row.created_at,
    updated_at: row.updated_at,
    tiles,
  });
});

/**
 * POST /api/collections  (需鉴权)
 */
router.post('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const body = req.body as CollectionInput;
  if (!body.title_zh || !body.title_en) {
    res.status(400).json({ error: '标题不可为空 / Title required' });
    return;
  }

  const tx = db.transaction(() => {
    const info = db.prepare(`
      INSERT INTO collection (slug, title_zh, title_en, desc_zh, desc_en, cover_media_id, category_id, sort)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `tmp-${Date.now()}`,
      body.title_zh,
      body.title_en,
      body.desc_zh || '',
      body.desc_en || '',
      body.cover_media_id ?? null,
      body.category_id ?? null,
      body.sort ?? 0
    );
    const id = Number(info.lastInsertRowid);
    const slug = makeSlug(id, body.title_en || body.title_zh);
    db.prepare('UPDATE collection SET slug = ? WHERE id = ?').run(slug, id);

    // 写入磁贴
    const tiles = body.tiles || [];
    const insertTile = db.prepare(`
      INSERT INTO tile (id, collection_id, type, x, y, w, h, content_zh, content_en, media_id, caption_zh, caption_en, sort)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    tiles.forEach((t, i) => {
      insertTile.run(
        t.id, id, t.type, t.x, t.y, t.w, t.h,
        t.content_zh || null, t.content_en || null,
        t.media_id ?? null, t.caption_zh || null, t.caption_en || null, i
      );
    });
    return id;
  });

  const id = tx();
  res.json({ id, slug: makeSlug(id, body.title_en || body.title_zh) });
});

/**
 * PUT /api/collections/:id  (需鉴权)
 */
router.put('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const id = Number(req.params.id);
  const body = req.body as Partial<CollectionInput>;
  const existing = db.prepare('SELECT id FROM collection WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: '馆藏不存在 / Collection not found' });
    return;
  }

  const tx = db.transaction(() => {
    const fields: string[] = [];
    const values: any[] = [];
    if (body.title_zh !== undefined) { fields.push('title_zh = ?'); values.push(body.title_zh); }
    if (body.title_en !== undefined) { fields.push('title_en = ?'); values.push(body.title_en); }
    if (body.desc_zh !== undefined) { fields.push('desc_zh = ?'); values.push(body.desc_zh); }
    if (body.desc_en !== undefined) { fields.push('desc_en = ?'); values.push(body.desc_en); }
    if (body.cover_media_id !== undefined) { fields.push('cover_media_id = ?'); values.push(body.cover_media_id); }
    if (body.category_id !== undefined) { fields.push('category_id = ?'); values.push(body.category_id); }
    if (body.sort !== undefined) { fields.push('sort = ?'); values.push(body.sort); }
    fields.push("updated_at = datetime('now')");
    values.push(id);
    db.prepare(`UPDATE collection SET ${fields.join(', ')} WHERE id = ?`).run(...values);

    // 重置 slug
    if (body.title_en !== undefined) {
      db.prepare('UPDATE collection SET slug = ? WHERE id = ?').run(makeSlug(id, body.title_en), id);
    }

    // 磁贴整体替换
    if (body.tiles !== undefined) {
      db.prepare('DELETE FROM tile WHERE collection_id = ?').run(id);
      const insertTile = db.prepare(`
        INSERT INTO tile (id, collection_id, type, x, y, w, h, content_zh, content_en, media_id, caption_zh, caption_en, sort)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      body.tiles.forEach((t, i) => {
        insertTile.run(
          t.id, id, t.type, t.x, t.y, t.w, t.h,
          t.content_zh || null, t.content_en || null,
          t.media_id ?? null, t.caption_zh || null, t.caption_en || null, i
        );
      });
    }
  });

  tx();
  res.json({ success: true });
});

/**
 * DELETE /api/collections/:id  (需鉴权)
 */
router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM collection WHERE id = ?').run(id);
  res.json({ success: true });
});

export default router;
