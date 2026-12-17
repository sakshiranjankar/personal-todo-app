import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, FilterX, ListTodo, Loader2, Plus, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { getApiErrorMessage, tasksApi } from '../services/api';

const STATUS_LABELS = {
  '': 'My Tasks',
  pending: 'Pending Tasks',
  completed: 'Completed Tasks',
  overdue: 'Overdue Tasks',
  upcoming: 'Upcoming Tasks',
};

export default function Tasks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || '';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await tasksApi.getTasks({
        status: statusFilter,
        priority: priorityFilter,
        search: debouncedSearch,
      });
      setTasks(data.tasks || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const sortedTasks = useMemo(() => {
    if (sortBy === 'newest') return tasks;

    const copy = [...tasks];
    copy.sort((a, b) => {
      const aTime = a.dueDate ? new Date(a.dueDate).getTime() : null;
      const bTime = b.dueDate ? new Date(b.dueDate).getTime() : null;

      if (aTime === null && bTime === null) return 0;
      if (aTime === null) return 1;
      if (bTime === null) return -1;

      return sortBy === 'due_asc' ? aTime - bTime : bTime - aTime;
    });
    return copy;
  }, [tasks, sortBy]);

  const handleStatusChange = (nextStatus) => {
    const next = new URLSearchParams(searchParams);
    if (nextStatus) {
      next.set('status', nextStatus);
    } else {
      next.delete('status');
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setPriorityFilter('');
    setSortBy('newest');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    statusFilter || priorityFilter || searchInput.trim() || sortBy !== 'newest'
  );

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

  const pageTitle = STATUS_LABELS[statusFilter] || 'My Tasks';

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-[15.5rem]">
        <Header
          title={pageTitle}
          subtitle="Create, filter, and manage your personal to-dos"
          onMenuClick={() => setSidebarOpen(true)}
          onQuickAdd={handleOpenCreate}
        />

        <main className="mx-auto max-w-6xl space-y-6 p-5 sm:p-7 lg:p-8">
          {/* Search & Filter Controls */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-[1.15rem] w-[1.15rem] -translate-y-1/2 text-[#4b5563]" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by title or description..."
                  aria-label="Search tasks"
                  className="w-full rounded-xl border border-slate-300 py-3 pr-4 pl-11 text-[1.05rem] text-[#111827] placeholder:text-[#4b5563]/75 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  value={statusFilter}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  aria-label="Filter by status"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-[1.05rem] text-[#111827] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="overdue">Overdue</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  aria-label="Filter by priority"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-[1.05rem] text-[#111827] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  <option value="">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="relative md:col-span-3">
                <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3.5 h-[1.15rem] w-[1.15rem] -translate-y-1/2 text-[#4b5563]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort tasks"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pr-3.5 pl-10 text-[1.05rem] text-[#111827] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="due_asc">Due: Earliest</option>
                  <option value="due_desc">Due: Latest</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-[1rem] text-[#4b5563]">
              <span>
                Showing <strong className="text-[#111827]">{sortedTasks.length}</strong>{' '}
                {sortedTasks.length === 1 ? 'task' : 'tasks'}
              </span>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 hover:text-indigo-800"
                >
                  <FilterX className="h-[1.05rem] w-[1.05rem]" />
                  <span>Clear filters</span>
                </button>
              ) : null}
            </div>
          </section>

          {error ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-5 py-3.5 text-[1.05rem] text-rose-800">
              {error}
            </div>
          ) : null}

          {/* Task List */}
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
              <div className="flex items-center gap-3 text-[1.05rem] font-medium text-[#4b5563]">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                <span>Loading tasks...</span>
              </div>
            </div>
          ) : sortedTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <ListTodo className="mx-auto h-11 w-11 text-[#4b5563]" />
              <h3 className="mt-3 text-[1.35rem] font-semibold text-[#111827]">
                {hasActiveFilters ? 'No matching tasks found' : 'Your task list is empty'}
              </h3>
              <p className="mt-1.5 text-[1.05rem] text-[#4b5563]">
                {hasActiveFilters
                  ? 'Try adjusting your search keyword, status, or priority filter.'
                  : 'Add a new task to get started.'}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="rounded-xl border border-slate-300 px-5 py-3 text-[1.05rem] font-semibold text-[#111827] hover:bg-slate-50"
                  >
                    Clear Filters
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[1.05rem] font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-[1.2rem] w-[1.2rem]" />
                  <span>Add Task</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedTasks.map((task) => (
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
