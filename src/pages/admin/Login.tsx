/**
 * 管理后台登录页
 * 登录前需通过 Altcha 人机验证（自托管 widget，challenge 由后端签发）
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { authApi } from '@/lib/api';
import LanguageToggle from '@/components/LanguageToggle';

export default function AdminLogin() {
  const lang = useStore((s) => s.lang);
  const setToken = useStore((s) => s.setToken);
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [altchaPayload, setAltchaPayload] = useState('');
  const altchaRef = useRef<HTMLElement | null>(null);

  // 动态加载自托管 Altcha widget 脚本（仅登录页需要）
  useEffect(() => {
    if (window.customElements?.get('altcha-widget')) return;
    const script = document.createElement('script');
    script.src = '/vendor/altcha/altcha.min.js';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  // 监听 Altcha 验证事件，保存 payload（人机验证通过后提交到后端校验）
  useEffect(() => {
    const el = altchaRef.current;
    if (!el) return;
    const onStateChange = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (detail && detail.payload) {
        setAltchaPayload(detail.payload);
      }
    };
    el.addEventListener('statechange', onStateChange);
    el.addEventListener('verified', onStateChange);
    return () => {
      el.removeEventListener('statechange', onStateChange);
      el.removeEventListener('verified', onStateChange);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!altchaPayload) {
      setError(lang === 'zh' ? '请先完成人机验证 / Please complete the verification' : '请先完成人机验证 / Please complete the verification');
      return;
    }
    setLoading(true);
    try {
      const { token } = await authApi.login(username, password, altchaPayload);
      setToken(token);
      navigate('/admin');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brown-900">
      <div className="absolute right-6 top-6">
        <LanguageToggle className="text-tea-50" />
      </div>
      <div className="w-full max-w-sm border border-tea-700 bg-tea-50 p-10">
        <h1 className="text-center font-serif text-2xl font-medium text-brown-950">
          {lang === 'zh' ? 'Vault Collection' : 'Vault Collection'}
        </h1>
        <p className="mt-2 text-center font-garamond text-xs tracking-[0.3em] text-tea-500 uppercase">
          {lang === 'zh' ? '管理后台' : 'Admin Console'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block font-garamond text-xs tracking-wider text-tea-600 uppercase">
              {lang === 'zh' ? '账号' : 'Username'}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-tea-300 bg-tea-50 px-4 py-3 font-garamond text-brown-950 outline-none focus:border-brown-900"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="mb-2 block font-garamond text-xs tracking-wider text-tea-600 uppercase">
              {lang === 'zh' ? '密码' : 'Password'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-tea-300 bg-tea-50 px-4 py-3 font-garamond text-brown-950 outline-none focus:border-brown-900"
              autoComplete="current-password"
            />
          </div>

          {/* Altcha 人机验证 */}
          <altcha-widget
            ref={altchaRef}
            challenge="/api/auth/challenge"
            name="altcha"
            style={{ maxWidth: '100%' }}
          ></altcha-widget>

          {error && (
            <p className="border border-brown-800 bg-brown-900 px-4 py-2 font-garamond text-xs text-tea-50">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brown-900 py-3 font-garamond text-sm tracking-[0.2em] text-tea-50 uppercase transition-colors hover:bg-brown-800 disabled:opacity-50"
          >
            {loading ? (lang === 'zh' ? '登录中…' : 'Signing in…') : lang === 'zh' ? '登录' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
