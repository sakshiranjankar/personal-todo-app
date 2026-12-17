import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ title, subtitle, onMenuClick, onQuickAdd }) {
  const { user } = useAuth();

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-20 flex min-h-[5rem] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          type="button"
          onClick={onMenuClick}
          className="shrink-0 rounded-xl border border-slate-300 p-2.5 text-[#111827] hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-[1.333rem] w-[1.333rem]" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-[1.75rem] leading-tight font-bold text-[#111827] sm:text-[2rem]">
            {title}
          </h1>
          {subtitle ? (
            <p className="hidden truncate text-[1rem] text-[#4b5563] sm:block">{subtitle}</p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3.5">
        {onQuickAdd ? (
          <button
            type="button"
            onClick={onQuickAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[1.05rem] font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
          >
            <Plus className="h-[1.2rem] w-[1.2rem] shrink-0" />
            <span className="hidden sm:inline">Add Task</span>
            <span className="sm:hidden">New</span>
          </button>
        ) : null}

        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 transition-colors hover:bg-slate-100"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-[1.05rem] font-bold text-white">
            {initials || 'U'}
          </div>
          <div className="hidden text-left md:block">
            <p className="max-w-[13rem] truncate text-[1.05rem] leading-snug font-semibold text-[#111827]">
              {user?.name || 'User'}
            </p>
            <p className="max-w-[13rem] truncate text-[0.95rem] leading-snug text-[#4b5563]">
              {user?.email || ''}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
