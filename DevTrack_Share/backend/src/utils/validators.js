import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { AppError } from './AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const assertNonEmptyString = (value, fieldName, minLen = 1, maxLen = 255) => {
  if (typeof value !== 'string') {
    return `${fieldName} must be a string`;
  }
  const trimmed = value.trim();
  if (trimmed.length < minLen) {
    return minLen === 1
      ? `${fieldName} is required`
      : `${fieldName} must be at least ${minLen} characters`;
  }
  if (trimmed.length > maxLen) {
    return `${fieldName} must not exceed ${maxLen} characters`;
  }
  return null;
};

export const validateRegisterInput = ({ name, email, password } = {}) => {
  const errors = {};

  const nameError = assertNonEmptyString(name, 'Name', 2, 80);
  if (nameError) errors.name = nameError;

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
    errors.email = 'Please provide a valid email address';
  }

  if (typeof password !== 'string' || password.length < 8) {
    errors.password = 'Password must be at least 8 characters long';
  } else if (password.length > 128) {
    errors.password = 'Password must not exceed 128 characters';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors);
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  };
};

export const validateLoginInput = ({ email, password } = {}) => {
  const errors = {};

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
    errors.email = 'Please provide a valid email address';
  }

  if (typeof password !== 'string' || password.length === 0) {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors);
  }

  return {
    email: email.trim().toLowerCase(),
    password,
  };
};

export const validateCreateTaskInput = ({ title, description, status, priority } = {}) => {
  const errors = {};

  const titleError = assertNonEmptyString(title, 'Title', 1, 140);
  if (titleError) errors.title = titleError;

  if (description !== undefined && typeof description !== 'string') {
    errors.description = 'Description must be a string';
  } else if (typeof description === 'string' && description.trim().length > 2000) {
    errors.description = 'Description must not exceed 2000 characters';
  }

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${TASK_STATUSES.join(', ')}`;
  }

  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    errors.priority = `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`;
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors);
  }

  return {
    title: title.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    status: status ?? 'Todo',
    priority: priority ?? 'Medium',
  };
};

export const validateUpdateTaskInput = (payload = {}) => {
  const errors = {};
  const updates = {};

  if ('title' in payload) {
    const titleError = assertNonEmptyString(payload.title, 'Title', 1, 140);
    if (titleError) {
      errors.title = titleError;
    } else {
      updates.title = payload.title.trim();
    }
  }

  if ('description' in payload) {
    if (typeof payload.description !== 'string') {
      errors.description = 'Description must be a string';
    } else if (payload.description.trim().length > 2000) {
      errors.description = 'Description must not exceed 2000 characters';
    } else {
      updates.description = payload.description.trim();
    }
  }

  if ('status' in payload) {
    if (!TASK_STATUSES.includes(payload.status)) {
      errors.status = `Status must be one of: ${TASK_STATUSES.join(', ')}`;
    } else {
      updates.status = payload.status;
    }
  }

  if ('priority' in payload) {
    if (!TASK_PRIORITIES.includes(payload.priority)) {
      errors.priority = `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`;
    } else {
      updates.priority = payload.priority;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(
      'At least one valid field (title, description, status, priority) must be provided',
      400,
      'EMPTY_UPDATE'
    );
  }

  return updates;
};
