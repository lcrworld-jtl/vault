/**
 * Express 应用入口：API 路由 + 静态文件托管
 */
import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

import './db.js';
import { uploadsDir } from './db.js';
import { seoMiddleware, sitemapHandler, robotsHandler } from './seo.js';
import authRoutes from './routes/auth.js';
import collectionsRoutes from './routes/collections.js';
import categoriesRoutes from './routes/categories.js';
import mediaRoutes from './routes/media.js';
import settingsRoutes from './routes/settings.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app: express.Application = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 媒体文件静态服务
app.use('/uploads', express.static(uploadsDir));

/**
 * API 路由
 */
app.use('/api/auth', authRoutes);
app.use('/api/collections', collectionsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/settings', settingsRoutes);

/**
 * 健康检查
 */
app.use('/api/health', (_req: Request, res: Response): void => {
  res.status(200).json({ success: true, message: 'ok' });
});

// SEO：sitemap.xml 和 robots.txt（所有环境可用）
app.get('/sitemap.xml', sitemapHandler);
app.get('/robots.txt', robotsHandler);

/**
 * 生产环境：托管前端构建产物
 */
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(__dirname, '../dist');
  // 静态资源（JS/CSS/图片等），排除 .html（HTML 由 seoMiddleware 动态注入）
  app.use(express.static(clientDist, { extensions: [], index: false }));

  // SPA 回退 + SEO meta 注入：所有非 /api、非 /uploads 的 GET 请求
  // 爬虫抓取时获得含动态 title/meta 的 HTML，浏览器访问时仍正常加载 SPA
  app.get(/^\/(?!api|uploads).*/, seoMiddleware(clientDist));
}

/**
 * 错误处理
 */
app.use((error: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error('Server error:', error.message);
  res.status(500).json({ success: false, error: error.message || 'Server internal error' });
});

/**
 * 404
 */
app.use((_req: Request, res: Response): void => {
  res.status(404).json({ success: false, error: 'Not found' });
});

export default app;
