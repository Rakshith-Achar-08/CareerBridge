import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';

interface LoginPageProps {
  portal: 'academic' | 'management';
}

export default function LoginPage({ portal }: LoginPageProps) {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const isAcademic = portal === 'academic';
  const demoAccounts = authService.getDemoAccounts().filter(d => d.portal === portal);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Enter your email and password.'); return; }
    setError('');
    setLoading(true);
    const result = await login(email, password, portal);
    setLoading(false);
    if (result.success && result.redirectTo) {
      navigate(result.redirectTo, { replace: true });
    } else {
      setError(result.error ?? 'Sign-in failed.');
    }
  };

  const fillDemo = (acc: { email: string; password: string }) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="border-b border-[#E4E4E7] h-16 flex items-center px-6 justify-between">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 group">
          <svg viewBox="0 0 28 28" fill="none" width={22} height={22}>
            <rect x="1.5" y="1.5" width="25" height="25" rx="3" stroke="#111111" strokeWidth="1.75"/>
            <path d="M6.5 20V13.5C6.5 11.2909 8.29086 9.5 10.5 9.5H17.5C19.7091 9.5 21.5 11.2909 21.5 13.5V20M14 9.5V20M5.5 20H22.5" stroke="#111111" strokeWidth="1.75"/>
          </svg>
          <span className="text-[15px] font-black tracking-tight">CareerBridge</span>
        </button>
        <span className="font-mono text-[10px] font-semibold tracking-widest text-[#52525B] uppercase border border-[#D4D4D8] bg-[#F4F4F5] px-2.5 py-1.5 rounded">
          {isAcademic ? 'Academic Portal' : 'Management Portal'}
        </span>
      </header>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Title */}
          <div className="mb-8">
            <div className="font-mono text-[10px] font-semibold tracking-widest text-[#52525B] uppercase mb-2">
              {isAcademic ? 'Academic Portal — Student & HOD' : 'Management Portal — Placement Officers'}
            </div>
            <h1 className="text-2xl font-black tracking-tight">Sign in</h1>
            <p className="mt-1.5 text-sm text-[#52525B]">
              {isAcademic
                ? 'Sign in with your student or HOD institutional email.'
                : 'Sign in with your placement officer credentials.'}
            </p>
          </div>

          {/* Demo accounts */}
          <div className="mb-6 p-4 bg-[#F4F4F5] border border-[#E4E4E7] rounded">
            <div className="font-mono text-[9px] font-bold tracking-wider text-[#52525B] uppercase mb-3">
              Demo Access · Mock Credentials Only
            </div>
            <div className="space-y-2">
              {demoAccounts.map(acc => (
                <button
                  key={acc.email}
                  onClick={() => fillDemo(acc)}
                  className="w-full text-left flex items-center justify-between p-2.5 bg-white border border-[#E4E4E7] rounded hover:border-[#111111] transition-colors"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#111111]">{acc.label}</div>
                    <div className="font-mono text-[9px] text-[#52525B]">{acc.email}</div>
                  </div>
                  <span className="font-mono text-[9px] text-[#52525B] border border-[#D4D4D8] px-1.5 py-0.5 rounded">
                    {acc.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={isAcademic ? 'student@college.edu' : 'placement@college.edu'}
                className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111] transition-colors"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 pr-10 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111] transition-colors"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52525B] text-xs"
                >
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700 leading-relaxed">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-[#111111] text-white text-sm font-bold rounded hover:bg-[#27272A] disabled:opacity-50 transition-colors"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Switch portal / Student registration */}
          {isAcademic && (
            <div className="mt-5 text-center border-t border-[#E4E4E7] pt-4">
              <div className="font-mono text-[9px] text-[#52525B] mb-1">New student?</div>
              <button
                onClick={() => navigate('/academic/register')}
                className="text-[11px] font-semibold text-[#111111] underline underline-offset-2 hover:no-underline"
              >
                Register Student Account →
              </button>
            </div>
          )}

          <div className="mt-5 text-center">
            <div className="font-mono text-[9px] text-[#52525B] mb-1">Wrong portal?</div>
            <button
              onClick={() => navigate(isAcademic ? '/management/login' : '/academic/login')}
              className="text-[11px] font-semibold text-[#111111] underline underline-offset-2 hover:no-underline"
            >
              Go to {isAcademic ? 'Management Portal' : 'Academic Portal'}
            </button>
          </div>

          <div className="mt-6 text-center">
            <button onClick={() => navigate('/')} className="text-xs text-[#52525B] hover:text-[#111111] transition-colors">
              ← Back to home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
