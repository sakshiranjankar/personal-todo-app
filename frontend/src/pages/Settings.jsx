import { useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, Lock } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getApiErrorMessage, profileApi } from '../services/api';

export default function Settings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword) {
      setError('Current password is required.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await profileApi.changePassword({
        currentPassword,
        newPassword,
      });
      setSuccess(data.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-[15.5rem]">
        <Header
          title="Settings"
          subtitle="Manage your password and account security"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto max-w-3xl p-5 sm:p-7 lg:p-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <KeyRound className="h-[1.4rem] w-[1.4rem]" />
              </div>
              <div>
                <h2 className="text-[1.35rem] font-semibold text-[#111827]">Change Password</h2>
                <p className="mt-1 text-[1.05rem] text-[#4b5563]">
                  Keep your account secure with a strong password of at least 6 characters.
                </p>
              </div>
            </div>

            {error ? (
              <div className="mt-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-[1.05rem] text-rose-800">
                {error}
              </div>
            ) : null}

            {success ? (
              <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-[1.05rem] text-emerald-800">
                <CheckCircle2 className="h-[1.25rem] w-[1.25rem] shrink-0" />
                <span>{success}</span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="current-password"
                  className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
                >
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 h-[1.2rem] w-[1.2rem] -translate-y-1/2 text-[#4b5563]" />
                  <input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-slate-300 py-3 pr-4 pl-11 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/75 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
                >
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 h-[1.2rem] w-[1.2rem] -translate-y-1/2 text-[#4b5563]" />
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-slate-300 py-3 pr-4 pl-11 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/75 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 h-[1.2rem] w-[1.2rem] -translate-y-1/2 text-[#4b5563]" />
                  <input
                    id="confirm-new-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-slate-300 py-3 pr-4 pl-11 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/75 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[1.05rem] font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="h-[1.2rem] w-[1.2rem] animate-spin" /> : null}
                  <span>{submitting ? 'Updating...' : 'Change Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
