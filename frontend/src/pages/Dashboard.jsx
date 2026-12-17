import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  ListTodo,
  Loader2,
  Plus,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import StatsCard from '../components/StatsCard';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage, tasksApi } from '../services/api';

function formatShortDate(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

export default function Dashboard() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setError('');
      const data = await tasksApi.getTasks();
      setTasks(data.tasks || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard tasks.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const stats = useMemo(() => {
    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = tasks.filter((t) => !t.completed).length;
    const overdue = tasks.filter(
      (t) => !t.completed && t.dueDate && new Date(t.dueDate) < now
    ).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, pending, completed, overdue, completionRate };
  }, [tasks]);

  const upcomingTasks = useMemo(() => {
    const now = new Date();
    return tasks
      .filter((t) => !t.completed && t.dueDate && new Date(t.dueDate) >= now)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const recentTasks = useMemo(() => tasks.slice(0, 5), [tasks]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    try {
      if (editingTask) {
        await tasksApi.updateTask(editingTask.id, payload);
      } else {
        await tasksApi.createTask(payload);
      }
      await fetchTasks();
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Could not save task.'));
    }
  };

  const handleToggle = async (id) => {
    try {
      setBusyId(id);
      setError('');
      await tasksApi.toggleTask(id);
      await fetchTasks();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update task status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      setBusyId(id);
      setError('');
      await tasksApi.deleteTask(id);
      await fetchTasks();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete task.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-[15.5rem]">
        <Header
          title="Dashboard"
          subtitle="Overview of your personal productivity"
          onMenuClick={() => setSidebarOpen(true)}
          onQuickAdd={handleOpenCreate}
        />

        <main className="mx-auto max-w-7xl space-y-7 p-5 sm:p-7 lg:p-8">
          {/* Welcome Banner + Completion Progress */}
          <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-[2rem] leading-tight font-bold text-[#111827] sm:text-[2.25rem]">
                  Welcome back, {user?.name || 'there'}
                </h2>
                <p className="mt-2 text-[1.05rem] text-[#4b5563] sm:text-[1.1rem]">
                  {stats.pending === 0
                    ? 'You are all caught up. Add a new task whenever you are ready.'
                    : `You have ${stats.pending} pending ${
                        stats.pending === 1 ? 'task' : 'tasks'
                      }${stats.overdue > 0 ? ` and ${stats.overdue} overdue` : ''}.`}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[1.05rem] font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-indigo-700"
                >
                  <Plus className="h-[1.2rem] w-[1.2rem]" />
                  <span>Quick Add Task</span>
                </button>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[1.05rem]">
                <span className="font-semibold text-[#111827]">Task Completion Progress</span>
                <span className="font-semibold text-indigo-700">
                  {stats.completionRate}% ({stats.completed} of {stats.total})
                </span>
              </div>
              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${stats.completionRate}%` }}
                />
              </div>
            </div>
          </section>

          {error ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-5 py-3.5 text-[1.05rem] text-rose-800">
              {error}
            </div>
          ) : null}

          {/* Stats Grid */}
          <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard
              title="Total Tasks"
              value={loading ? '—' : stats.total}
              subtitle="All workspace tasks"
              icon={ListTodo}
              tone="indigo"
            />
            <StatsCard
              title="Pending Tasks"
              value={loading ? '—' : stats.pending}
              subtitle="Still in progress"
              icon={Clock}
              tone="amber"
            />
            <StatsCard
              title="Completed Tasks"
              value={loading ? '—' : stats.completed}
              subtitle={`${stats.completionRate}% completion rate`}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatsCard
              title="Overdue Tasks"
              value={loading ? '—' : stats.overdue}
              subtitle="Past their due date"
              icon={AlertTriangle}
              tone="rose"
            />
          </section>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
              <div className="flex items-center gap-3 text-[1.05rem] font-medium text-[#4b5563]">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                <span>Loading your tasks...</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 xl:grid-cols-3">
              {/* Recent Tasks */}
              <section className="space-y-4 xl:col-span-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[1.35rem] font-semibold text-[#111827]">Recent Tasks</h3>
                  <Link
                    to="/tasks"
                    className="inline-flex items-center gap-1.5 text-[1.05rem] font-semibold text-indigo-700 hover:text-indigo-800"
                  >
                    <span>View all</span>
                    <ArrowRight className="h-[1.15rem] w-[1.15rem]" />
                  </Link>
                </div>

                {recentTasks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <ListTodo className="mx-auto h-10 w-10 text-[#4b5563]" />
                    <h4 className="mt-3 text-[1.2rem] font-semibold text-[#111827]">No tasks yet</h4>
                    <p className="mt-1.5 text-[1.05rem] text-[#4b5563]">
                      Create your first task to start tracking your goals.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[1.05rem] font-semibold text-white hover:bg-indigo-700"
                    >
                      <Plus className="h-[1.2rem] w-[1.2rem]" />
                      <span>Add First Task</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggle={handleToggle}
                        onEdit={handleOpenEdit}
                        onDelete={handleDelete}
                        busyId={busyId}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Upcoming Tasks */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[1.35rem] font-semibold text-[#111827]">Upcoming Tasks</h3>
                  <Link
                    to="/tasks?status=upcoming"
                    className="inline-flex items-center gap-1.5 text-[1.05rem] font-semibold text-indigo-700 hover:text-indigo-800"
                  >
                    <span>See schedule</span>
                    <ArrowRight className="h-[1.15rem] w-[1.15rem]" />
                  </Link>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
                  {upcomingTasks.length === 0 ? (
                    <div className="py-8 text-center">
                      <CalendarClock className="mx-auto h-9 w-9 text-[#4b5563]" />
                      <p className="mt-3 text-[1.1rem] font-semibold text-[#111827]">
                        No upcoming deadlines
                      </p>
                      <p className="mt-1.5 text-[1rem] text-[#4b5563]">
                        Add a future due date to tasks to see them scheduled here.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-200">
                      {upcomingTasks.map((task) => (
                        <li key={task.id} className="py-4 first:pt-0 last:pb-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-[1.05rem] font-semibold text-[#111827]">
                                {task.title}
                              </p>
                              <p className="mt-1 flex items-center gap-1.5 text-[1rem] text-[#4b5563]">
                                <CalendarClock className="h-[1rem] w-[1rem] shrink-0 text-indigo-600" />
                                <span>{formatShortDate(task.dueDate)}</span>
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-3 py-0.5 text-[0.95rem] font-medium capitalize ${
                                task.priority === 'high'
                                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                                  : task.priority === 'medium'
                                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                                  : 'border-slate-300 bg-slate-100 text-[#111827]'
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
      />
    </div>
  );
}
