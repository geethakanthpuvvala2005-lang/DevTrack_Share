import { useEffect, useId, useRef, useState } from 'react';
import { X } from '@phosphor-icons/react';
import { extractApiErrorMessage } from '../api/client.js';
import { AlertBanner } from './AlertBanner.jsx';

const DEFAULT_FORM = {
  title: '',
  description: '',
  status: 'Todo',
  priority: 'Medium',
};

export function TaskFormModal({ isOpen, task, onClose, onSubmit }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const titleInputId = useId();
  const descInputId = useId();
  const statusSelectId = useId();
  const prioritySelectId = useId();
  const titleErrorId = useId();

  const [form, setForm] = useState(DEFAULT_FORM);
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = Boolean(task);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setForm(
        task
          ? {
              title: task.title || '',
              description: task.description || '',
              status: task.status || 'Todo',
              priority: task.priority || 'Medium',
            }
          : DEFAULT_FORM
      );
      setFieldError('');
      setSubmitError('');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, task]);

  // Fallback light-dismiss for browsers without native closedby support
  const handlePointerClick = (event) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isInside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!isInside && !isSubmitting) {
      onClose();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setFieldError('Issue title is required.');
      document.getElementById(titleInputId)?.focus();
      return;
    }

    setFieldError('');
    setSubmitError('');
    setIsSubmitting(true);

    try {
      await onSubmit({
        title: trimmedTitle,
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
      });
      onClose();
    } catch (err) {
      setSubmitError(extractApiErrorMessage(err, 'Unable to save issue.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby={isSubmitting ? 'none' : 'any'}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      onClick={handlePointerClick}
    >
      <div className="flex items-center justify-between border-b border-[#D8D7D0] px-5 py-4">
        <h1 id={titleId} className="text-base font-bold text-[#141413]">
          {isEditMode ? 'Edit Issue' : 'Create Issue'}
        </h1>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close modal"
          className="p-1 text-[#575650] hover:text-[#141413] transition-colors"
        >
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
        <AlertBanner message={submitError} onDismiss={() => setSubmitError('')} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={titleInputId} className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
            Title <span className="text-[#E5481A]" aria-hidden="true">*</span>
          </label>
          <input
            id={titleInputId}
            name="title"
            type="text"
            required
            maxLength={140}
            autoFocus
            value={form.title}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? titleErrorId : undefined}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, title: e.target.value }));
              if (fieldError) setFieldError('');
            }}
            placeholder="e.g., Fix JWT refresh race condition"
            className="h-10 w-full border border-[#D8D7D0] bg-[#FFFFFF] px-3 text-sm text-[#141413] placeholder:text-[#575650] rounded-[2px] focus:border-[#141413]"
          />
          {fieldError && (
            <p id={titleErrorId} aria-live="polite" className="text-xs font-medium text-[#B91C1C]">
              {fieldError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={descInputId} className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
            Description
          </label>
          <textarea
            id={descInputId}
            name="description"
            rows={4}
            maxLength={2000}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Steps to reproduce, acceptance criteria, or technical notes..."
            className="w-full border border-[#D8D7D0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#141413] placeholder:text-[#575650] rounded-[2px] focus:border-[#141413]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={statusSelectId} className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
              Status
            </label>
            <select
              id={statusSelectId}
              name="status"
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="h-10 w-full border border-[#D8D7D0] bg-[#FFFFFF] px-3 text-sm font-medium text-[#141413] rounded-[2px] focus:border-[#141413]"
            >
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={prioritySelectId} className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
              Priority
            </label>
            <select
              id={prioritySelectId}
              name="priority"
              value={form.priority}
              onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
              className="h-10 w-full border border-[#D8D7D0] bg-[#FFFFFF] px-3 text-sm font-medium text-[#141413] rounded-[2px] focus:border-[#141413]"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#D8D7D0] pt-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-9 border border-[#D8D7D0] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#141413] rounded-[2px] hover:border-[#141413] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-9 border border-[#141413] bg-[#E5481A] px-4 text-xs font-bold text-white rounded-[2px] shadow-[2px_2px_0_#141413] hover:bg-[#C93B12] disabled:opacity-60 active:translate-y-[1px] transition-colors"
          >
            {isSubmitting ? 'Saving...' : isEditMode ? 'Save changes' : 'Create issue'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
