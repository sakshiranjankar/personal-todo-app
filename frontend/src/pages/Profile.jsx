import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Mail, Save, User } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage, profileApi } from '../services/api';

export default function Profile() {
  const { updateUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [createdAt, setCreatedAt] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setError('');
        const data = await profileApi.getProfile();
        if (active && data.user) {
          setName(data.user.name || '');
          setEmail(data.user.email || '');
          setCreatedAt(data.user.createdAt || '');
          updateUser(data.user);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load profile.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [updateUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters long.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setSaving(true);
      const data = await profileApi.updateProfile({
        name: trimmedName,
        email: trimmedEmail,
      });
      if (data.user) {
        setName(data.user.name);
        setEmail(data.user.email);
        updateUser(data.user);
      }
      setSuccess(data.message || 'Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const initials = (name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-[15.5rem]">
        <Header
          title="Profile"
          subtitle="View and update your account details"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto max-w-3xl p-5 sm:p-7 lg:p-8">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
              <div className="flex items-center gap-3 text-[1.05rem] font-medium text-[#4b5563]">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                <span>Loading profile...</span>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
                <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-[1.5rem] font-bold text-white">
                  {initials || 'U'}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-[1.35rem] font-semibold text-[#111827]">{name}</h2>
                  <p className="mt-0.5 truncate text-[1.05rem] text-[#4b5563]">{email}</p>
                  {createdAt ? (
                    <p className="mt-1 text-[1rem] text-[#4b5563]">
                      Member since{' '}
                      {new Intl.DateTimeFormat('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      }).format(new Date(createdAt))}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
                <h3 className="text-[1.35rem] font-semibold text-[#111827]">
                  Personal Information
                </h3>
                <p className="mt-1 text-[1.05rem] text-[#4b5563]">
                  Update your display name and login email address.
                </p>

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
                      htmlFor="profile-name"
                      className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-4 h-[1.2rem] w-[1.2rem] -translate-y-1/2 text-[#4b5563]" />
                      <input
                        id="profile-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 py-3 pr-4 pl-11 text-[1.05rem] text-[#111827] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-email"
                      className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-4 h-[1.2rem] w-[1.2rem] -translate-y-1/2 text-[#4b5563]" />
                      <input
                        id="profile-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 py-3 pr-4 pl-11 text-[1.05rem] text-[#111827] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[1.05rem] font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {saving ? (
                        <Loader2 className="h-[1.2rem] w-[1.2rem] animate-spin" />
                      ) : (
                        <Save className="h-[1.2rem] w-[1.2rem]" />
                      )}
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
