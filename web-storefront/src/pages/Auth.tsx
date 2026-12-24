import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { authApi } from '@/lib/api';

function safeRedirect(url: string | null): string {
  if (!url) return '/';
  if (!url.startsWith('/') || url.startsWith('//')) return '/';
  return url;
}

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get('redirect'));
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate(redirectTo);
  }, [user, navigate, redirectTo]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === 'signup') {
        await register(name, email, password);
        navigate(redirectTo);
      } else if (mode === 'forgot') {
        const res = await authApi.forgotPassword(email);
        setSuccessMsg(res.message || 'If an account exists, a reset link has been sent to your email.');
        setMode('signin');
      } else {
        await login(email, password);
        navigate(redirectTo);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong';
      setMsg(message);
    } finally {
      setBusy(false);
    }
  }

  const resetMode = () => {
    setMode('signin');
    setMsg(null);
    setSuccessMsg(null);
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#0a0a0b] px-4 py-12"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 35%, rgba(184, 54, 15, 0.25), rgba(10, 10, 11, 0.96) 65%), linear-gradient(to right, rgba(42,43,47,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(42,43,47,0.22) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 64px 64px, 64px 64px',
      }}
    >
      <div className="w-full max-w-md rounded-3xl border border-[#2a2b2f] bg-[#131315] p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2a2b2f] pb-4 mb-6">
          <Link to="/" className="font-mono-hud text-[11px] text-[#9b978e] hover:text-[#ff4f1f] transition">
            ← HOME
          </Link>
          <span className="font-mono-hud text-[10px] text-[#ff4f1f]">( ACCESS )</span>
        </div>

        <h1 className="font-display text-3xl font-extrabold uppercase text-[#ece8df]">
          {mode === 'forgot' ? 'RESET PASSWORD' : mode === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}
        </h1>
        <p className="mt-1.5 text-sm text-[#9b978e]">
          {mode === 'forgot'
            ? 'Enter your email to receive a password reset link.'
            : mode === 'signin'
              ? 'Access your PrimeX orders, saved builds, and wishlist.'
              : 'Create a PrimeX account to track orders and checkout faster.'}
        </p>

        {successMsg && (
          <div className="mt-4 rounded-xl border border-[#ff4f1f]/40 bg-[#ff4f1f]/10 px-4 py-2.5 font-mono text-xs text-[#ece8df]">
            {successMsg}
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="font-mono-hud text-[10px] text-[#9b978e]">FULL NAME</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#2a2b2f] bg-[#0a0a0b] px-3.5 text-sm text-[#ece8df] outline-none focus:border-[#ff4f1f]"
              />
            </div>
          )}
          <div>
            <label className="font-mono-hud text-[10px] text-[#9b978e]">EMAIL ADDRESS</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#2a2b2f] bg-[#0a0a0b] px-3.5 text-sm text-[#ece8df] outline-none focus:border-[#ff4f1f]"
            />
          </div>
          {mode !== 'forgot' && (
            <div>
              <label className="font-mono-hud text-[10px] text-[#9b978e]">PASSWORD</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#2a2b2f] bg-[#0a0a0b] px-3.5 text-sm text-[#ece8df] outline-none focus:border-[#ff4f1f]"
              />
            </div>
          )}
          {msg && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-400">
              {msg}
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#ff4f1f] px-6 py-3.5 font-mono-hud text-xs font-bold text-[#0a0a0b] transition hover:brightness-110 disabled:opacity-50"
          >
            {busy ? 'PROCESSING…' : mode === 'forgot' ? 'SEND RESET LINK' : mode === 'signin' ? 'SIGN IN →' : 'CREATE ACCOUNT →'}
          </button>
        </form>

        {mode === 'forgot' ? (
          <button onClick={resetMode} className="mt-5 w-full text-center font-mono-hud text-[11px] text-[#9b978e] hover:text-[#ff4f1f]">
            ← BACK TO SIGN IN
          </button>
        ) : (
          <div className="mt-6 pt-4 border-t border-[#2a2b2f] space-y-2.5">
            <button
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin');
                setMsg(null);
              }}
              className="w-full text-center font-mono-hud text-[11px] text-[#9b978e] hover:text-[#ece8df]"
            >
              {mode === 'signin' ? 'NEED AN ACCOUNT? REGISTER' : 'ALREADY REGISTERED? SIGN IN'}
            </button>
            <button
              onClick={() => {
                setMode('forgot');
                setMsg(null);
              }}
              className="w-full text-center font-mono-hud text-[10px] text-[#ff4f1f] hover:underline"
            >
              FORGOT PASSWORD?
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
