import mongoose from 'mongoose';
import { Task, TASK_STATUSES } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateCreateTaskInput, validateUpdateTaskInput } from '../utils/validators.js';

const buildSummaryCounts = (tasks) => {
  const summary = {
    total: tasks.length,
    todo: 0,
    inProgress: 0,
    done: 0,
  };

  for (const task of tasks) {
    if (task.status === 'Todo') summary.todo += 1;
    else if (task.status === 'In Progress') summary.inProgress += 1;
    else if (task.status === 'Done') summary.done += 1;
  }

  return summary;
};

export const getTasks = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { owner: req.user._id };

  if (status !== undefined && status !== '') {
    if (!TASK_STATUSES.includes(status)) {
      throw new AppError(
        `Invalid status filter. Must be one of: ${TASK_STATUSES.join(', ')}`,
        400,
        'INVALID_STATUS_FILTER'
      );
    }
    filter.status = status;
  }

  const [tasks, allOwnerTaskStatuses] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }),
    Task.find({ owner: req.user._id }).select('status'),
  ]);

  res.status(200).json({
    tasks,
    summary: buildSummaryCounts(allOwnerTaskStatuses),
  });
});

export const createTask = asyncHandler(async (req, res) => {
  const validated = validateCreateTaskInput(req.body);

  const task = await Task.create({
    ...validated,
    owner: req.user._id,
  });

  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid task identifier', 400, 'INVALID_ID');
  }

  const updates = validateUpdateTaskInput(req.body);

  const task = await Task.findOneAndUpdate(
    { _id: id, owner: req.user._id },
    updates,
    { new: true, runValidators: true }
  );

  if (!task) {
    throw new AppError('Task not found', 404, 'TASK_NOT_FOUND');
  }

  res.status(200).json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid task identifier', 400, 'INVALID_ID');
  }

  const deletedTask = await Task.findOneAndDelete({
    _id: id,
    owner: req.user._id,
  });

  if (!deletedTask) {
    throw new AppError('Task not found', 404, 'TASK_NOT_FOUND');
  }

  res.status(200).json({
    message: 'Task deleted successfully',
    id: String(deletedTask._id),
  });
});
