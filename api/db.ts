/**
 * SQLite 数据库实例与建表初始化
 */
import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 数据目录（统一用 process.cwd() 避免不同 __dirname 导致路径不一致）
export const dataDir = path.resolve(process.cwd(), 'data');
export const uploadsDir = path.resolve(dataDir, 'uploads');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const dbPath = path.resolve(dataDir, 'collection.db');
export const db = new Database(dbPath);

// 开启 WAL 模式 + 外键约束
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
// 每 1000 页（约 4MB）自动 checkpoint，防止 WAL 无限增长
db.pragma('wal_autocheckpoint = 1000');

/**
 * 手动执行 WAL checkpoint，将 WAL 数据合并到主库文件
 * - TRUNCATE 模式：checkpoint 后截断 WAL 文件
 * 退出前调用可确保数据完全落盘
 */
export function checkpointDatabase(): void {
  try {
    db.pragma('wal_checkpoint(TRUNCATE)');
  } catch (e) {
    console.error('WAL checkpoint failed:', e);
  }
}

/**
 * 关闭数据库连接
 */
export function closeDatabase(): void {
  try {
    db.close();
  } catch (e) {
    console.error('DB close failed:', e);
  }
}

/**
 * 初始化所有表结构与种子数据
 */
export function initDatabase(): void {
  // 管理员表
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 分类表
  db.exec(`
    CREATE TABLE IF NOT EXISTS category (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name_zh TEXT NOT NULL,
      name_en TEXT NOT NULL,
      sort INTEGER NOT NULL DEFAULT 0
    );
  `);

  // 媒体表
  db.exec(`
    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('image','video')),
      filename TEXT NOT NULL,
      url TEXT NOT NULL,
      thumbnail_url TEXT NOT NULL DEFAULT '',
      size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // 兼容旧库：若 media 表缺少 thumbnail_url 列则补充
  const mediaCols = db.prepare("PRAGMA table_info(media)").all() as { name: string }[];
  if (!mediaCols.some((c) => c.name === 'thumbnail_url')) {
    db.exec("ALTER TABLE media ADD COLUMN thumbnail_url TEXT NOT NULL DEFAULT ''");
  }

  // 馆藏表
  db.exec(`
    CREATE TABLE IF NOT EXISTS collection (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title_zh TEXT NOT NULL,
      title_en TEXT NOT NULL,
      desc_zh TEXT NOT NULL DEFAULT '',
      desc_en TEXT NOT NULL DEFAULT '',
      cover_media_id INTEGER,
      category_id INTEGER,
      sort INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (cover_media_id) REFERENCES media(id) ON DELETE SET NULL,
      FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE SET NULL
    );
  `);

  // 磁贴表
  db.exec(`
    CREATE TABLE IF NOT EXISTS tile (
      id TEXT PRIMARY KEY,
      collection_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('text','image','video','quote')),
      x INTEGER NOT NULL,
      y INTEGER NOT NULL,
      w INTEGER NOT NULL,
      h INTEGER NOT NULL,
      content_zh TEXT,
      content_en TEXT,
      media_id INTEGER,
      caption_zh TEXT,
      caption_en TEXT,
      sort INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (collection_id) REFERENCES collection(id) ON DELETE CASCADE,
      FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE SET NULL
    );
  `);

  // 网站配置表（单行）
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      title_zh TEXT NOT NULL,
      title_en TEXT NOT NULL,
      subtitle_zh TEXT NOT NULL DEFAULT '',
      subtitle_en TEXT NOT NULL DEFAULT '',
      door_image_url TEXT NOT NULL DEFAULT '',
      footer_text_zh TEXT NOT NULL DEFAULT '',
      footer_text_en TEXT NOT NULL DEFAULT ''
    );
  `);

  // 种子数据：管理员
  const adminUsername = process.env.ADMIN_USERNAME || 'vault_admin';
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminExists = db.prepare('SELECT id FROM admin WHERE username = ?').get(adminUsername);
  if (!adminExists && adminPassword) {
    const hash = bcrypt.hashSync(adminPassword, 10);
    db.prepare('INSERT INTO admin (username, password_hash) VALUES (?, ?)').run(adminUsername, hash);
  }

  // 种子数据：分类
  const catCount = (db.prepare('SELECT COUNT(*) as c FROM category').get() as { c: number }).c;
  if (catCount === 0) {
    db.prepare('INSERT INTO category (name_zh, name_en, sort) VALUES (?, ?, ?)').run('最新馆藏', 'Latest Acquisitions', 1);
    db.prepare('INSERT INTO category (name_zh, name_en, sort) VALUES (?, ?, ?)').run('镇馆之宝', 'Treasure of the Hall', 2);
    db.prepare('INSERT INTO category (name_zh, name_en, sort) VALUES (?, ?, ?)').run('文房雅玩', 'Studio Elegance', 3);
  }

  // 种子数据：网站配置
  const settingsExists = db.prepare('SELECT id FROM settings WHERE id = 1').get();
  if (!settingsExists) {
    db.prepare(`
      INSERT INTO settings (id, title_zh, title_en, subtitle_zh, subtitle_en, door_image_url, footer_text_zh, footer_text_en)
      VALUES (1, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      '井天乐的个人收藏馆',
      "Jing Tianle's Personal Collection",
      '私人典藏 · 数字陈列',
      'A Private Digital Archive',
      '',
      '井天乐 · 谨藏',
      'Curated by Jing Tianle'
    );
  }
}

initDatabase();
