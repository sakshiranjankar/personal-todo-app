import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckSquare, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../services/api';

export default function Login() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  useEffect(() => {
    return () => {
      clearSessionMessage();
    };
  }, [clearSessionMessage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    clearSessionMessage();

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[32rem]">
        <div className="flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-indigo-400 shadow-sm">
            <CheckSquare className="h-[1.5rem] w-[1.5rem]" />
          </div>
          <span className="text-[1.75rem] font-bold tracking-tight text-[#111827]">TaskFlow</span>
        </div>
        <h1 className="mt-6 text-center text-[2rem] leading-tight font-bold tracking-tight text-[#111827] sm:text-[2.25rem]">
          Welcome back
        </h1>
        <p className="mt-2 text-center text-[1.05rem] text-[#4b5563]">
          Sign in to manage your personal tasks securely
        </p>
      </div>

      <div className="mx-auto mt-8 w-full max-w-[32rem]">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
          {sessionMessage ? (
            <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[1.05rem] text-amber-900">
              {sessionMessage}
            </div>
          ) : null}

          {error ? (
            <div className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-[1.05rem] text-rose-800">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-4 h-[1.2rem] w-[1.2rem] -translate-y-1/2 text-[#4b5563]" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 py-3 pr-4 pl-11 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/75 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-4 h-[1.2rem] w-[1.2rem] -translate-y-1/2 text-[#4b5563]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 py-3 pr-11 pl-11 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/75 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#4b5563] hover:text-[#111827]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-[1.2rem] w-[1.2rem]" />
                  ) : (
                    <Eye className="h-[1.2rem] w-[1.2rem]" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-[1.05rem] font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-[1.2rem] w-[1.2rem] animate-spin" /> : null}
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-[1.05rem] text-[#4b5563]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-indigo-700 hover:text-indigo-800">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
