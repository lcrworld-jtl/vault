/**
 * API 客户端：封装所有后端请求
 */
import type {
  Collection,
  CollectionDetail,
  CollectionInput,
  Category,
  CategoryInput,
  MediaItem,
  SiteSettings,
  LoginResponse,
  Tile,
} from '../../shared/types';

const BASE = '/api';

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('vault-collection-store');
  let parsed: any = null;
  try {
    parsed = token ? JSON.parse(token) : null;
  } catch {
    parsed = null;
  }
  const jwt = parsed?.state?.token;
  return jwt ? { Authorization: `Bearer ${jwt}` } : {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// 鉴权
export const authApi = {
  login: (username: string, password: string, altcha: string) =>
    request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password, altcha }) }),
  me: () => request<{ id: number; username: string }>('/auth/me'),
};

// 馆藏
export const collectionsApi = {
  list: (categoryId?: number) =>
    request<Collection[]>(`/collections${categoryId ? `?category=${categoryId}` : ''}`),
  get: (idOrSlug: string | number) =>
    request<CollectionDetail>(`/collections/${idOrSlug}`),
  create: (data: CollectionInput) =>
    request<{ id: number; slug: string }>('/collections', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<CollectionInput>) =>
    request<{ success: boolean }>(`/collections/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: number) =>
    request<{ success: boolean }>(`/collections/${id}`, { method: 'DELETE' }),
};

// 分类
export const categoriesApi = {
  list: () => request<Category[]>('/categories'),
  create: (data: CategoryInput) =>
    request<{ id: number }>('/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<CategoryInput>) =>
    request<{ success: boolean }>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: number) =>
    request<{ success: boolean }>(`/categories/${id}`, { method: 'DELETE' }),
};

// 媒体
export const mediaApi = {
  list: () => request<MediaItem[]>('/media'),
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${BASE}/media/upload`, {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Upload failed' }));
        throw new Error(err.error || 'Upload failed');
      }
      return res.json() as Promise<MediaItem>;
    });
  },
  remove: (id: number) =>
    request<{ success: boolean }>(`/media/${id}`, { method: 'DELETE' }),
  regenerateThumbnails: () =>
    request<{ total: number; success: number; failed: number }>('/media/regenerate-thumbnails', { method: 'POST' }),
};

// 网站配置
export const settingsApi = {
  get: () => request<SiteSettings>('/settings'),
  update: (data: Partial<SiteSettings>) =>
    request<SiteSettings>('/settings', { method: 'PUT', body: JSON.stringify(data) }),
};

export type { Collection, CollectionDetail, CollectionInput, Category, CategoryInput, MediaItem, SiteSettings, Tile };
