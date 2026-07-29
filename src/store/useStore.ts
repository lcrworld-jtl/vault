/**
 * 全局状态：语言切换 + 管理员登录态
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '../../shared/types';

interface AppState {
  lang: Lang;
  token: string | null;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      lang: 'zh',
      token: null,
      setLang: (lang) => set({ lang }),
      toggleLang: () => set({ lang: get().lang === 'zh' ? 'en' : 'zh' }),
      setToken: (token) => set({ token }),
      logout: () => set({ token: null }),
    }),
    {
      name: 'vault-collection-store',
      partialize: (state) => ({ lang: state.lang, token: state.token }),
    }
  )
);

/**
 * 根据当前语言取值
 */
export function pickLang<T extends Record<string, any>>(obj: T, lang: Lang, zhKey = 'zh', enKey = 'en'): string {
  const key = lang === 'zh' ? zhKey : enKey;
  return (obj[`${zhKey === 'zh' ? '' : zhKey}`] as string) || '';
}

/**
 * 取对象中带 _zh / _en 后缀的字段值
 */
export function t(field: string, lang: Lang, obj: Record<string, any>): string {
  const key = `${field}_${lang}`;
  return obj[key] || obj[`${field}_zh`] || obj[`${field}_en`] || '';
}
