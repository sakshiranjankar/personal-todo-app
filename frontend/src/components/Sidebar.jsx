import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Clock,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, match: (p, s) => p === '/dashboard' },
  { label: 'My Tasks', to: '/tasks', icon: ListTodo, match: (p, s) => p === '/tasks' && !s },
  { label: 'Pending', to: '/tasks?status=pending', icon: Clock, match: (p, s) => p === '/tasks' && s === 'pending' },
  { label: 'Completed', to: '/tasks?status=completed', icon: CheckCircle2, match: (p, s) => p === '/tasks' && s === 'completed' },
  { label: 'Overdue', to: '/tasks?status=overdue', icon: AlertTriangle, match: (p, s) => p === '/tasks' && s === 'overdue' },
  { label: 'Upcoming', to: '/tasks?status=upcoming', icon: CalendarClock, match: (p, s) => p === '/tasks' && s === 'upcoming' },
];

const ACCOUNT_ITEMS = [
  { label: 'Profile', to: '/profile', icon: User, match: (p) => p === '/profile' },
  { label: 'Settings', to: '/settings', icon: Settings, match: (p) => p === '/settings' },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const statusParam = new URLSearchParams(location.search).get('status') || '';

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login');
  };

  const renderLink = (item) => {
    const Icon = item.icon;
    const isActive = item.match(location.pathname, statusParam);

    return (
      <Link
        key={item.label}
        to={item.to}
        onClick={() => onClose?.()}
        className={`flex items-center gap-3.5 rounded-xl px-4 py-3 text-[1.1rem] font-medium whitespace-nowrap transition-colors ${
          isActive
            ? 'bg-indigo-600 text-white shadow-xs'
            : 'text-slate-200 hover:bg-slate-800/90 hover:text-white'
        }`}
      >
        <Icon className="h-[1.333rem] w-[1.333rem] shrink-0" />
        <span>{item.label}</span>
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex min-h-[5rem] items-center justify-between border-b border-slate-800 px-5">
        <Link
          to="/dashboard"
          onClick={() => onClose?.()}
          className="flex items-center gap-3 font-bold tracking-tight text-white"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <CheckSquare className="h-[1.333rem] w-[1.333rem]" />
          </div>
          <span className="text-[1.35rem]">TaskFlow</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-[1.333rem] w-[1.333rem]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-2.5 px-4 text-[0.9rem] font-semibold tracking-wider text-slate-300 uppercase">
          Workspace
        </p>
        <nav className="space-y-1.5">{NAV_ITEMS.map(renderLink)}</nav>

        <p className="mt-8 mb-2.5 px-4 text-[0.9rem] font-semibold tracking-wider text-slate-300 uppercase">
          Account
        </p>
        <nav className="space-y-1.5">{ACCOUNT_ITEMS.map(renderLink)}</nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-[1.1rem] font-medium whitespace-nowrap text-slate-200 transition-colors hover:bg-rose-500/20 hover:text-rose-200"
        >
          <LogOut className="h-[1.333rem] w-[1.333rem] shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar (~280px at 18px root) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[15.5rem] lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-50 flex w-[15.5rem] max-w-[85vw] flex-col shadow-xl">
            {sidebarContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
