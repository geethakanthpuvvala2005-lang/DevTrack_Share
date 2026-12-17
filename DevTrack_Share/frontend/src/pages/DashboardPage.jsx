import { useState } from 'react';
import { ClipboardText, Plus } from '@phosphor-icons/react';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { SummaryStrip } from '../components/SummaryStrip.jsx';
import { TaskFormModal } from '../components/TaskFormModal.jsx';
import { TaskRow } from '../components/TaskRow.jsx';
import { TaskToolbar } from '../components/TaskToolbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTasks } from '../hooks/useTasks.js';

function TaskListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading issues" className="divide-y divide-[#D8D7D0]">
      {[0, 1, 2].map((index) => (
        <div key={index} className="animate-pulse space-y-2.5 px-4 py-4 bg-[#FFFFFF]">
          <div className="flex items-center gap-2">
            <div className="h-3 w-14 bg-[#E5E4DE] rounded-[2px]" />
            <div className="h-4 w-16 bg-[#E5E4DE] rounded-[2px]" />
          </div>
          <div className="h-4 w-2/3 bg-[#E5E4DE] rounded-[2px]" />
          <div className="h-3 w-1/2 bg-[#EFEFE9] rounded-[2px]" />
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const {
    tasks,
    rawCount,
    summary,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    searchQuery,
    setSearchQuery,
    isLoading,
    errorMessage,
    clearError,
    pendingTaskIds,
    addTask,
    editTask,
    removeTask,
  } = useTasks();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await editTask(editingTask._id, payload);
    } else {
      await addTask(payload);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await editTask(taskId, { status: nextStatus });
    } catch {
      // Error surfaced via errorMessage in useTasks
    }
  };

  const handleDeleteConfirm = async (taskId) => {
    try {
      await removeTask(taskId);
    } catch {
      // Error surfaced via errorMessage in useTasks
    }
  };

  const hasActiveFilters =
    statusFilter !== 'All' || priorityFilter !== 'All' || searchQuery.trim().length > 0;

  return (
    <div className="min-h-[100dvh] bg-[#F6F6F3] text-[#141413]">
      <Navbar user={user} onLogout={logout} />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#141413]">
              Active Issues
            </h1>
            <p className="text-sm text-[#575650]">
              Monitor status, prioritize blockers, and close tasks cleanly.
            </p>
          </div>
          <p className="font-mono text-xs text-[#575650]">
            Showing <span className="font-semibold text-[#141413] tabular-nums">{tasks.length}</span>{' '}
            {statusFilter === 'All' ? 'issues' : `in ${statusFilter}`}
          </p>
        </div>

        <AlertBanner message={errorMessage} onDismiss={clearError} />

        <SummaryStrip
          summary={summary}
          activeStatus={statusFilter}
          onSelectStatus={setStatusFilter}
        />

        <TaskToolbar
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenCreate={handleOpenCreate}
        />

        <section
          aria-label="Issue list"
          className="border border-[#D8D7D0] bg-[#FFFFFF] rounded-[2px] overflow-hidden"
        >
          {isLoading ? (
            <TaskListSkeleton />
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="flex h-11 w-11 items-center justify-center border border-[#D8D7D0] bg-[#F6F6F3] text-[#575650] rounded-[2px]">
                <ClipboardText size={22} weight="bold" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-sm font-bold text-[#141413]">
                {hasActiveFilters && rawCount === 0
                  ? `No issues in "${statusFilter}"`
                  : hasActiveFilters
                  ? 'No matching issues found'
                  : 'Your issue ledger is empty'}
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#575650]">
                {hasActiveFilters
                  ? 'Adjust your status, priority, or search filter to view other tracked issues.'
                  : 'Log your first bug, feature task, or engineering action item to begin tracking progress.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('All');
                      setPriorityFilter('All');
                      setSearchQuery('');
                    }}
                    className="h-9 border border-[#D8D7D0] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#141413] rounded-[2px] hover:border-[#141413]"
                  >
                    Reset filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex h-9 items-center gap-1.5 border border-[#141413] bg-[#E5481A] px-3.5 text-xs font-bold text-white rounded-[2px] shadow-[2px_2px_0_#141413] hover:bg-[#C93B12]"
                >
                  <Plus size={15} weight="bold" aria-hidden="true" />
                  <span>New issue</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              {tasks.map((task) => (
                <TaskRow
                  key={task._id}
                  task={task}
                  isPending={pendingTaskIds.has(task._id)}
                  onStatusChange={handleStatusChange}
                  onEdit={handleOpenEdit}
                  onDelete={setTaskToDelete}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <TaskFormModal
        isOpen={isFormOpen}
        task={editingTask}
        onClose={handleCloseForm}
        onSubmit={handleSaveTask}
      />

      <DeleteConfirmModal
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
