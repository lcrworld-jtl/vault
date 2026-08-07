/**
 * SEO 模块：动态 meta 注入 + sitemap.xml + robots.txt
 * - 服务端根据请求路径查询数据库，向 index.html 注入 title / meta / JSON-LD
 * - 爬虫抓取时即可获得完整元数据，无需执行 JS
 */
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { db } from './db.js';

// ESM 中模块 import 先于 app.js 的 dotenv.config() 执行，这里需自行加载 .env，确保 SITE_ORIGIN 正确
dotenv.config();

const SITE_ORIGIN = process.env.SITE_ORIGIN || 'http://localhost:3010';

interface SeoMeta {
  title: string;
  description: string;
  ogType: 'website' | 'article';
  ogImage?: string;
  canonicalPath: string;
  jsonLd?: object;
}

/** 把相对 URL 转成绝对 URL；已是绝对的直接返回 */
function toAbsoluteUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return SITE_ORIGIN + (url.startsWith('/') ? url : '/' + url);
}

/** 仅当 URL 是本站资源时转绝对，外部 URL 返回 undefined（用于 og:image，确保图片可被爬虫抓到） */
function toLocalAbsoluteUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://')) {
    // 外部 URL：仅当指向本站时才用
    try {
      const u = new URL(url);
      const origin = new URL(SITE_ORIGIN);
      if (u.hostname === origin.hostname) return url;
      return undefined;
    } catch {
      return undefined;
    }
  }
  return SITE_ORIGIN + (url.startsWith('/') ? url : '/' + url);
}

/** 站点默认分享图：取第一个有封面的馆藏封面 */
function getFallbackImage(): string | undefined {
  const row = db.prepare(`
    SELECT m.url FROM collection c
    JOIN media m ON c.cover_media_id = m.id
    WHERE m.url IS NOT NULL AND m.url != ''
    ORDER BY c.sort ASC, c.id DESC
    LIMIT 1
  `).get() as { url: string } | undefined;
  return row ? toAbsoluteUrl(row.url) : undefined;
}

/** 读取首页 SEO 元数据 */
function getHomeMeta(): SeoMeta {
  const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get() as any;
  const title = settings?.title_zh
    ? `${settings.title_zh} · ${settings.title_en}`
    : "Vault Collection";
  const desc = settings?.subtitle_zh
    ? `${settings.subtitle_zh} / ${settings.subtitle_en}`
    : '私人典藏 · 数字陈列 · A Private Digital Archive';
  // 开门图优先（仅本站资源）；不可用时回退到第一个有封面的馆藏
  const ogImage = toLocalAbsoluteUrl(settings?.door_image_url) || getFallbackImage();
  return {
    title,
    description: desc,
    ogType: 'website',
    ogImage,
    canonicalPath: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: title,
      description: desc,
      url: SITE_ORIGIN,
      image: ogImage,
      inLanguage: ['zh-CN', 'en'],
    },
  };
}

/** 读取馆藏详情页 SEO 元数据 */
function getCollectionMeta(idOrSlug: string): SeoMeta | null {
  const isNumeric = /^\d+$/.test(idOrSlug);
  const where = isNumeric ? 'c.id = ?' : 'c.slug = ?';
  const row = db.prepare(`
    SELECT c.id, c.slug, c.title_zh, c.title_en, c.desc_zh, c.desc_en, c.cover_media_id,
           m.url as cover_url, cat.name_zh as cat_name_zh, cat.name_en as cat_name_en
    FROM collection c
    LEFT JOIN media m ON c.cover_media_id = m.id
    LEFT JOIN category cat ON c.category_id = cat.id
    WHERE ${where}
  `).get(idOrSlug) as any;
  if (!row) return null;

  const title = `${row.title_zh} · ${row.title_en} | Vault Collection`;
  const desc = (row.desc_zh || row.desc_en || row.title_zh).slice(0, 160);
  // 封面优先；无封面时回退到站点默认图
  const ogImage = toLocalAbsoluteUrl(row.cover_url) || getFallbackImage();
  return {
    title,
    description: desc,
    ogType: 'article',
    ogImage,
    canonicalPath: `/collection/${row.slug}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: `${row.title_zh} / ${row.title_en}`,
      description: desc,
      image: ogImage,
      url: `${SITE_ORIGIN}/collection/${row.slug}`,
      author: { '@type': 'Person', name: 'Vault Collection' },
      publisher: { '@type': 'Person', name: 'Vault Collection' },
      inLanguage: ['zh-CN', 'en'],
      articleSection: row.cat_name_zh || undefined,
    },
  };
}

/** 转义 HTML 特殊字符 */
function esc(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 把 SeoMeta 注入到 index.html 模板（替换占位符） */
function renderHtmlWithMeta(html: string, meta: SeoMeta): string {
  const jsonLdStr = meta.jsonLd ? JSON.stringify(meta.jsonLd) : '';
  const ogImageTags = meta.ogImage
    ? `<meta property="og:image" content="${esc(meta.ogImage)}" />
    <meta property="og:image:secure_url" content="${esc(meta.ogImage)}" />
    <meta name="twitter:image" content="${esc(meta.ogImage)}" />`
    : '';

  const injection = `<title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <link rel="canonical" href="${SITE_ORIGIN}${esc(meta.canonicalPath)}" />
    <meta property="og:type" content="${meta.ogType}" />
    <meta property="og:title" content="${esc(meta.title)}" />
    <meta property="og:description" content="${esc(meta.description)}" />
    <meta property="og:url" content="${SITE_ORIGIN}${esc(meta.canonicalPath)}" />
    <meta property="og:site_name" content="Vault Collection" />
    <meta property="og:locale" content="zh_CN" />
    <meta property="og:locale:alternate" content="en_US" />
    ${ogImageTags}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(meta.title)}" />
    <meta name="twitter:description" content="${esc(meta.description)}" />
    ${jsonLdStr ? `<script type="application/ld+json">${jsonLdStr}</script>` : ''}`.trim();

  // 替换占位符（构建后的 dist/index.html 里会保留这个注释）
  if (html.includes('SEO_TITLE_PLACEHOLDER')) {
    return html.replace('<!-- SEO_TITLE_PLACEHOLDER -->', injection);
  }
  // 兜底：若占位符不存在，插入到 </head> 之前
  return html.replace('</head>', `${injection}\n  </head>`);
}

let cachedHtml: string | null = null;

/** 读取并缓存 dist/index.html */
function getIndexHtml(clientDist: string): string {
  if (cachedHtml) return cachedHtml;
  const htmlPath = path.resolve(clientDist, 'index.html');
  cachedHtml = fs.readFileSync(htmlPath, 'utf-8');
  return cachedHtml;
}

/**
 * SEO 中间件：拦截非 /api、非 /uploads 的 GET 请求
 * - /collection/:id 注入馆藏元数据
 * - 其他页面注入首页元数据
 * - 对所有 GET 请求返回 HTML，不受 Accept header 影响
 */
export function seoMiddleware(clientDist: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.method !== 'GET') return next();

    let meta: SeoMeta;
    // 匹配 /collection/:id
    const collectionMatch = req.path.match(/^\/collection\/([^/]+)$/);
    if (collectionMatch) {
      const m = getCollectionMeta(collectionMatch[1]);
      meta = m || getHomeMeta();
    } else {
      meta = getHomeMeta();
    }

    const html = getIndexHtml(clientDist);
    const htmlWithMeta = renderHtmlWithMeta(html, meta);
    // HTML 不缓存，确保浏览器每次都获取最新版本（避免部署后仍加载旧 JS/CSS hash）
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.type('html').send(htmlWithMeta);
  };
}

/**
 * GET /sitemap.xml
 */
export function sitemapHandler(_req: Request, res: Response): void {
  const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get() as any;
  const siteName = settings?.title_zh || 'Vault Collection';
  const collections = db.prepare(`
    SELECT slug, updated_at FROM collection ORDER BY sort ASC, id DESC
  `).all() as { slug: string; updated_at: string }[];

  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `  <url>
    <loc>${SITE_ORIGIN}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`,
    ...collections.map(c => `  <url>
    <loc>${SITE_ORIGIN}/collection/${c.slug}</loc>
    <lastmod>${c.updated_at}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`),
  ].join('\n');

  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`);
}

/**
 * GET /robots.txt
 * - 允许所有爬虫抓取首页和馆藏详情页
 * - 禁止抓取后台、API、上传接口（上传文件本身允许）
 * - 针对主流搜索引擎单独配置 Crawl-delay
 */
export function robotsHandler(_req: Request, res: Response): void {
  res.type('text/plain').send(`# Vault Collection robots.txt
# https://vault.lcrworld.xyz

# ===== 默认规则：所有爬虫 =====
User-agent: *
Allow: /$
Allow: /collection/
Allow: /uploads/
Allow: /sitemap.xml
Allow: /robots.txt
Allow: /favicon.svg
Disallow: /admin
Disallow: /api
Disallow: /assets/
Disallow: /*.js
Disallow: /*.css
Disallow: /*.json
Crawl-delay: 1

# ===== Google =====
User-agent: Googlebot
Allow: /$
Allow: /collection/
Allow: /uploads/
Disallow: /admin
Disallow: /api
Crawl-delay: 0

# ===== 百度 =====
User-agent: Baiduspider
Allow: /$
Allow: /collection/
Allow: /uploads/
Disallow: /admin
Disallow: /api
Crawl-delay: 2

# ===== 搜狗 =====
User-agent: Sogou web spider
Allow: /$
Allow: /collection/
Allow: /uploads/
Disallow: /admin
Disallow: /api
Crawl-delay: 3

# ===== 360 =====
User-agent: 360Spider
Allow: /$
Allow: /collection/
Allow: /uploads/
Disallow: /admin
Disallow: /api
Crawl-delay: 2

# ===== 必应 =====
User-agent: Bingbot
Allow: /$
Allow: /collection/
Allow: /uploads/
Disallow: /admin
Disallow: /api
Crawl-delay: 1

# ===== 禁止 AI 训练数据采集器 =====
User-agent: GPTBot
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: anthropic-ai
Disallow: /

User-agent: Claude-Web
Disallow: /

User-agent: ChatGPT-User
Disallow: /

User-agent: OAI-SearchBot
Disallow: /

User-agent: PerplexityBot
Disallow: /

User-agent: Amazonbot
Disallow: /

# ===== 流氓蜘蛛（不遵守 robots 协议，Nginx 层已 403 屏蔽）=====
User-agent: MJ12bot
Disallow: /

User-agent: DotBot
Disallow: /

User-agent: BLEXBot
Disallow: /

User-agent: AhrefsBot
Disallow: /

User-agent: SemrushBot
Disallow: /

User-agent: DataForSeoBot
Disallow: /

User-agent: PetalBot
Disallow: /

User-agent: YandexBot
Disallow: /

User-agent: spbot
Disallow: /

User-agent: DnyzBot
Disallow: /

User-agent: Researchscan
Disallow: /

User-agent: Uptimebot
Disallow: /

User-agent: MegaIndex.ru
Disallow: /

User-agent: ZoominfoBot
Disallow: /

User-agent: Mail.Ru
Disallow: /

User-agent: SeznamBot
Disallow: /

User-agent: ExtLinksBot
Disallow: /

User-agent: aiHitBot
Disallow: /

User-agent: Barkrowler
Disallow: /

# ===== 站点地图 =====
Sitemap: ${SITE_ORIGIN}/sitemap.xml
`);
}
