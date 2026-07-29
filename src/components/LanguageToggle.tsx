/**
 * 语言切换按钮：中 / EN
 */
import { useStore } from '@/store/useStore';

export default function LanguageToggle({ className = '' }: { className?: string }) {
  const lang = useStore((s) => s.lang);
  const toggleLang = useStore((s) => s.toggleLang);

  return (
    <button
      onClick={toggleLang}
      className={`font-garamond text-sm tracking-[0.2em] uppercase transition-opacity hover:opacity-60 ${className}`}
      aria-label="Toggle language"
    >
      <span className={lang === 'zh' ? 'text-brown-900' : 'text-tea-500'}>中</span>
      <span className="mx-1 text-tea-300">/</span>
      <span className={lang === 'en' ? 'text-brown-900' : 'text-tea-500'}>EN</span>
    </button>
  );
}
