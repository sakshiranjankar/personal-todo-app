import { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, Pencil, Trash2 } from 'lucide-react';

const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-[#111827] border-slate-300',
  medium: 'bg-amber-50 text-amber-800 border-amber-300',
  high: 'bg-rose-50 text-rose-800 border-rose-300',
};

function formatDueDate(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export default function TaskCard({ task, onToggle, onEdit, onDelete, busyId }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isBusy = busyId === task.id;
  const dueDateObj = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = Boolean(!task.completed && dueDateObj && dueDateObj < new Date());
  const formattedDue = formatDueDate(task.dueDate);
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;

  const handleConfirmDelete = async () => {
    await onDelete(task.id);
    setConfirmingDelete(false);
  };

  return (
    <div
      className={`group rounded-2xl border bg-white p-6 sm:p-7 shadow-xs transition-all hover:shadow-sm ${
        task.completed
          ? 'border-slate-200 bg-slate-50/80'
          : isOverdue
          ? 'border-rose-300'
          : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onToggle(task.id)}
            className={`mt-0.5 shrink-0 rounded-full transition-colors focus:outline-none ${
              task.completed
                ? 'text-emerald-600 hover:text-emerald-700'
                : 'text-[#4b5563] hover:text-indigo-600'
            } disabled:opacity-50`}
            aria-label={task.completed ? 'Reopen task' : 'Mark task as completed'}
            title={task.completed ? 'Reopen task' : 'Complete task'}
          >
            {task.completed ? (
              <CheckCircle2 className="h-[1.5rem] w-[1.5rem]" />
            ) : (
              <Circle className="h-[1.5rem] w-[1.5rem]" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3
                className={`text-[1.15rem] leading-snug font-semibold ${
                  task.completed ? 'text-[#4b5563] line-through' : 'text-[#111827]'
                }`}
              >
                {task.title}
              </h3>

              <span
                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[0.95rem] font-medium capitalize ${priorityStyle}`}
              >
                {task.priority}
              </span>

              {task.completed ? (
                <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-3 py-0.5 text-[0.95rem] font-medium text-emerald-800">
                  Completed
                </span>
              ) : isOverdue ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-0.5 text-[0.95rem] font-medium text-rose-800">
                  <Clock className="h-[0.95rem] w-[0.95rem]" />
                  Overdue
                </span>
              ) : null}
            </div>

            {task.description ? (
              <p className="mt-2 text-[1.05rem] leading-relaxed text-[#4b5563]">
                {task.description}
              </p>
            ) : null}

            {formattedDue ? (
              <div
                className={`mt-3 inline-flex items-center gap-2 text-[1rem] font-medium ${
                  isOverdue ? 'text-rose-700' : 'text-[#4b5563]'
                }`}
              >
                <Calendar className="h-[1.05rem] w-[1.05rem] shrink-0" />
                <span>Due {formattedDue}</span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEdit(task)}
            className="rounded-xl p-2.5 text-[#4b5563] transition-colors hover:bg-slate-100 hover:text-indigo-700 disabled:opacity-50"
            aria-label="Edit task"
            title="Edit task"
          >
            <Pencil className="h-[1.2rem] w-[1.2rem]" />
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => setConfirmingDelete(true)}
            className="rounded-xl p-2.5 text-[#4b5563] transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
            aria-label="Delete task"
            title="Delete task"
          >
            <Trash2 className="h-[1.2rem] w-[1.2rem]" />
          </button>
        </div>
      </div>

      {confirmingDelete ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[1rem]">
          <span className="font-medium text-rose-900">Delete this task permanently?</span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              disabled={isBusy}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-medium text-[#111827] hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isBusy}
              className="rounded-xl bg-rose-600 px-3.5 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {isBusy ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
