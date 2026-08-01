/**
 * 管理后台布局：侧边导航 + 内容区
 */
import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import LanguageToggle from '@/components/LanguageToggle';

const navItems = [
  { to: '/admin', label_zh: '仪表盘', label_en: 'Dashboard', end: true },
  { to: '/admin/collections', label_zh: '馆藏管理', label_en: 'Collections' },
  { to: '/admin/categories', label_zh: '分类管理', label_en: 'Categories' },
  { to: '/admin/media', label_zh: '媒体库', label_en: 'Media' },
  { to: '/admin/settings', label_zh: '网站配置', label_en: 'Settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const lang = useStore((s) => s.lang);
  const logout = useStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-tea-50">
      {/* 侧边导航 */}
      <aside className="flex w-60 flex-col border-r border-tea-200 bg-tea-100">
        <div className="border-b border-tea-200 px-6 py-6">
          <h1 className="font-serif text-lg font-medium text-brown-950">
            {lang === 'zh' ? 'Vault Collection' : 'Vault Collection'}
          </h1>
          <p className="mt-1 font-garamond text-xs tracking-[0.2em] text-tea-500 uppercase">
            {lang === 'zh' ? '管理后台' : 'Admin Console'}
          </p>
        </div>
        <nav className="flex-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block px-4 py-3 font-garamond text-sm tracking-wider transition-colors ${
                  isActive
                    ? 'bg-brown-900 text-tea-50'
                    : 'text-tea-700 hover:bg-tea-200 hover:text-brown-900'
                }`
              }
            >
              {lang === 'zh' ? item.label_zh : item.label_en}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-tea-200 px-3 py-4">
          <a
            href="/"
            target="_blank"
            className="block px-4 py-2 font-garamond text-xs tracking-wider text-tea-600 hover:text-brown-900"
          >
            {lang === 'zh' ? '查看前台 →' : 'View Site →'}
          </a>
          <button
            onClick={handleLogout}
            className="block w-full px-4 py-2 text-left font-garamond text-xs tracking-wider text-tea-600 hover:text-brown-900"
          >
            {lang === 'zh' ? '退出登录' : 'Logout'}
          </button>
        </div>
      </aside>

      {/* 内容区 */}
      <main className="flex-1 overflow-auto">
        <div className="flex items-center justify-end border-b border-tea-200 px-8 py-4">
          <LanguageToggle />
        </div>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
