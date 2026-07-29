/**
 * 媒体路由：列表 / 上传 / 删除 / 批量生成视频预览图
 */
import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { execFileSync } from 'child_process';
import { db, uploadsDir } from '../db.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';

const router = Router();

// multer 存储配置
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB，支持视频
  fileFilter: (_req, file, cb) => {
    const isImage = file.mimetype.startsWith('image/');
    const isVideo = file.mimetype.startsWith('video/');
    if (!isImage && !isVideo) {
      cb(new Error('仅支持图片或视频 / Only image or video allowed'));
      return;
    }
    cb(null, true);
  },
});

/**
 * 用 ffmpeg 为视频生成高质量预览图（jpg）
 * - 取第 1 秒（避开黑屏开头），缩放到宽度 1280 保持比例，质量 q=2
 * @returns 生成文件的文件名（不含目录），失败返回空串
 */
function generateVideoThumbnail(videoPath: string, baseName: string): string {
  const thumbName = `${baseName}-thumb.jpg`;
  const thumbPath = path.resolve(uploadsDir, thumbName);
  try {
    // -ss 1 跳过开头 1 秒；-frames:v 1 单帧；-vf scale=1280:-2 保持比例偶数对齐；-q:v 2 高质量
    execFileSync('ffmpeg', [
      '-y', '-ss', '1', '-i', videoPath,
      '-frames:v', '1',
      '-vf', 'scale=1280:-2',
      '-q:v', '2',
      thumbPath,
    ], { stdio: 'ignore', timeout: 30000 });
    if (fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 0) {
      return thumbName;
    }
    return '';
  } catch {
    // 第 1 秒失败则尝试第 0 秒（视频短于 1 秒）
    try {
      execFileSync('ffmpeg', [
        '-y', '-i', videoPath,
        '-frames:v', '1',
        '-vf', 'scale=1280:-2',
        '-q:v', '2',
        thumbPath,
      ], { stdio: 'ignore', timeout: 30000 });
      if (fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 0) {
        return thumbName;
      }
    } catch {
      // 忽略
    }
    return '';
  }
}

/**
 * GET /api/media  (需鉴权)
 */
router.get('/', authMiddleware, (_req: AuthRequest, res: Response): void => {
  const rows = db.prepare('SELECT * FROM media ORDER BY created_at DESC').all() as any[];
  res.json(rows.map((r) => ({
    id: r.id,
    type: r.type,
    filename: r.filename,
    url: r.url,
    thumbnail_url: r.thumbnail_url || '',
    size: r.size,
    mime_type: r.mime_type,
    created_at: r.created_at,
  })));
});

/**
 * POST /api/media/upload  (需鉴权, multipart/form-data, field: file)
 */
router.post('/upload', authMiddleware, upload.single('file'), (req: AuthRequest, res: Response): void => {
  if (!req.file) {
    res.status(400).json({ error: '未收到文件 / No file uploaded' });
    return;
  }
  const type = req.file.mimetype.startsWith('image/') ? 'image' : 'video';
  const url = `/uploads/${req.file.filename}`;
  // 视频自动生成预览图
  let thumbnailUrl = '';
  if (type === 'video') {
    const baseName = path.parse(req.file.filename).name;
    const thumbName = generateVideoThumbnail(req.file.path, baseName);
    if (thumbName) {
      thumbnailUrl = `/uploads/${thumbName}`;
    }
  }
  const info = db.prepare(`
    INSERT INTO media (type, filename, url, thumbnail_url, size, mime_type) VALUES (?, ?, ?, ?, ?, ?)
  `).run(type, req.file.filename, url, thumbnailUrl, req.file.size, req.file.mimetype);

  res.json({
    id: Number(info.lastInsertRowid),
    type,
    filename: req.file.filename,
    url,
    thumbnail_url: thumbnailUrl,
    size: req.file.size,
    mime_type: req.file.mimetype,
    created_at: new Date().toISOString(),
  });
});

/**
 * POST /api/media/regenerate-thumbnails  (需鉴权)
 * 为所有缺少 thumbnail_url 的视频补生成预览图
 */
router.post('/regenerate-thumbnails', authMiddleware, (_req: AuthRequest, res: Response): void => {
  const videos = db.prepare("SELECT id, filename, url FROM media WHERE type='video' AND (thumbnail_url IS NULL OR thumbnail_url = '')").all() as any[];
  let success = 0;
  let failed = 0;
  for (const v of videos) {
    const videoPath = path.resolve(uploadsDir, v.filename);
    if (!fs.existsSync(videoPath)) {
      failed++;
      continue;
    }
    const baseName = path.parse(v.filename).name;
    const thumbName = generateVideoThumbnail(videoPath, baseName);
    if (thumbName) {
      db.prepare('UPDATE media SET thumbnail_url = ? WHERE id = ?').run(`/uploads/${thumbName}`, v.id);
      success++;
    } else {
      failed++;
    }
  }
  res.json({ total: videos.length, success, failed });
});

/**
 * DELETE /api/media/:id  (需鉴权)
 */
router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT filename, thumbnail_url FROM media WHERE id = ?').get(id) as { filename: string; thumbnail_url?: string } | undefined;
  if (row) {
    const filePath = path.resolve(uploadsDir, row.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    // 删除预览图
    if (row.thumbnail_url) {
      const thumbName = path.basename(row.thumbnail_url);
      const thumbPath = path.resolve(uploadsDir, thumbName);
      if (fs.existsSync(thumbPath)) {
        fs.unlinkSync(thumbPath);
      }
    }
    db.prepare('DELETE FROM media WHERE id = ?').run(id);
  }
  res.json({ success: true });
});

export default router;
