// 前后端共享的类型定义

export type Lang = 'zh' | 'en';

export type TileType = 'text' | 'image' | 'video' | 'quote';

export interface Tile {
  id: string;
  type: TileType;
  x: number;
  y: number;
  w: number;
  h: number;
  content_zh?: string;
  content_en?: string;
  media_id?: number | null;
  media_url?: string;
  media_thumbnail_url?: string;
  caption_zh?: string;
  caption_en?: string;
}

export interface Category {
  id: number;
  name_zh: string;
  name_en: string;
  sort: number;
}

export interface Collection {
  id: number;
  slug: string;
  title_zh: string;
  title_en: string;
  desc_zh: string;
  desc_en: string;
  cover_media_id: number | null;
  cover_url: string;
  category_id: number | null;
  category?: Category | null;
  sort: number;
  created_at: string;
  updated_at: string;
}

export interface CollectionDetail extends Collection {
  tiles: Tile[];
}

export interface MediaItem {
  id: number;
  type: 'image' | 'video';
  filename: string;
  url: string;
  thumbnail_url: string;
  size: number;
  mime_type: string;
  created_at: string;
}

export interface SiteSettings {
  title_zh: string;
  title_en: string;
  subtitle_zh: string;
  subtitle_en: string;
  door_image_url: string;
  footer_text_zh: string;
  footer_text_en: string;
}

export interface CollectionInput {
  title_zh: string;
  title_en: string;
  desc_zh: string;
  desc_en: string;
  cover_media_id: number | null;
  category_id: number | null;
  sort: number;
  tiles: Tile[];
}

export interface CategoryInput {
  name_zh: string;
  name_en: string;
  sort: number;
}

export interface LoginResponse {
  token: string;
}
