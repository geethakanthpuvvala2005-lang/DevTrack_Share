import { useCallback, useEffect, useMemo, useState } from 'react';
import { extractApiErrorMessage } from '../api/client.js';
import { createTask, deleteTask, fetchTasks, updateTask } from '../api/tasks.api.js';

const EMPTY_SUMMARY = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0,
};

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [pendingTaskIds, setPendingTaskIds] = useState(() => new Set());

  const loadTasks = useCallback(async (activeStatus = statusFilter) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchTasks(activeStatus);
      setTasks(data.tasks || []);
      setSummary(data.summary || EMPTY_SUMMARY);
    } catch (err) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to load issues.'));
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadTasks(statusFilter);
  }, [loadTasks, statusFilter]);

  const setTaskPending = (id, isPending) => {
    setPendingTaskIds((prev) => {
      const next = new Set(prev);
      if (isPending) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const addTask = useCallback(
    async (payload) => {
      setErrorMessage('');
      await createTask(payload);
      await loadTasks(statusFilter);
    },
    [loadTasks, statusFilter]
  );

  const editTask = useCallback(
    async (id, updates) => {
      setErrorMessage('');
      setTaskPending(id, true);
      try {
        await updateTask(id, updates);
        await loadTasks(statusFilter);
      } catch (err) {
        const message = extractApiErrorMessage(err, 'Could not update issue.');
        setErrorMessage(message);
        throw new Error(message);
      } finally {
        setTaskPending(id, false);
      }
    },
    [loadTasks, statusFilter]
  );

  const removeTask = useCallback(
    async (id) => {
      setErrorMessage('');
      setTaskPending(id, true);
      try {
        await deleteTask(id);
        await loadTasks(statusFilter);
      } catch (err) {
        const message = extractApiErrorMessage(err, 'Could not delete issue.');
        setErrorMessage(message);
        throw new Error(message);
      } finally {
        setTaskPending(id, false);
      }
    },
    [loadTasks, statusFilter]
  );

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      if (!matchesPriority) return false;

      if (!normalizedQuery) return true;
      const inTitle = task.title?.toLowerCase().includes(normalizedQuery);
      const inDesc = task.description?.toLowerCase().includes(normalizedQuery);
      return inTitle || inDesc;
    });
  }, [tasks, priorityFilter, searchQuery]);

  return {
    tasks: filteredTasks,
    rawCount: tasks.length,
    summary,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    searchQuery,
    setSearchQuery,
    isLoading,
    errorMessage,
    clearError: () => setErrorMessage(''),
    pendingTaskIds,
    reload: () => loadTasks(statusFilter),
    addTask,
    editTask,
    removeTask,
  };
}
