import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';

function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export default function TaskModal({ isOpen, onClose, onSave, initialTask = null }) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setPriority(initialTask.priority || 'medium');
      setDueDate(toLocalDateTimeInput(initialTask.dueDate));
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
    }
    setError('');
  }, [isOpen, initialTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Task title is required.');
      return;
    }
    if (trimmedTitle.length > 200) {
      setError('Task title cannot exceed 200 characters.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: description.trim(),
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    };

    try {
      setSubmitting(true);
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[36rem] rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-7 py-5">
          <h2 className="text-[1.35rem] font-semibold text-[#111827]">
            {isEditing ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl p-2 text-[#4b5563] hover:bg-slate-100 hover:text-[#111827]"
            aria-label="Close modal"
          >
            <X className="h-[1.333rem] w-[1.333rem]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-7">
          {error ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-[1.05rem] text-rose-800">
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="task-title" className="mb-2 block text-[1.05rem] font-medium text-[#111827]">
              Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Finalize internship submission"
              maxLength={200}
              autoFocus
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/80 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, checklist details, or context..."
              maxLength={2000}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/80 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority"
                className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[1.05rem] text-[#111827] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="mb-2 block text-[1.05rem] font-medium text-[#111827]"
              >
                Due Date &amp; Time
              </label>
              <input
                id="task-due-date"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[1.05rem] text-[#111827] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-5 py-3 text-[1.05rem] font-semibold text-[#111827] hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[1.05rem] font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-[1.2rem] w-[1.2rem] animate-spin" /> : null}
              <span>{isEditing ? 'Save Changes' : 'Create Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
