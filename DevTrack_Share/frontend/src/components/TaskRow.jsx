import { PencilSimple, Trash } from '@phosphor-icons/react';

const PRIORITY_STYLES = {
  High: {
    dot: 'bg-[#B91C1C]',
    badge: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]',
  },
  Medium: {
    dot: 'bg-[#B45309]',
    badge: 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]',
  },
  Low: {
    dot: 'bg-[#575650]',
    badge: 'border-[#D8D7D0] bg-[#F6F6F3] text-[#44433E]',
  },
};

const STATUS_ACCENTS = {
  Todo: 'border-[#D8D7D0] bg-[#F6F6F3] text-[#141413]',
  'In Progress': 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]',
  Done: 'border-[#86EFAC] bg-[#F0FDF4] text-[#166534]',
};

const formatDate = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export function TaskRow({ task, isPending, onStatusChange, onEdit, onDelete }) {
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
  const statusAccent = STATUS_ACCENTS[task.status] || STATUS_ACCENTS.Todo;
  const shortCode = String(task._id || '').slice(-6).toUpperCase();

  return (
    <article
      className={`flex flex-col gap-3 border-b border-[#D8D7D0] last:border-b-0 bg-[#FFFFFF] px-4 py-3.5 transition-colors hover:bg-[#FAF9F6] sm:flex-row sm:items-start sm:justify-between ${
        isPending ? 'opacity-60' : ''
      }`}
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-medium text-[#575650]">
            DT-{shortCode || 'ISSUE'}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-semibold rounded-[2px] ${priorityStyle.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} aria-hidden="true" />
            {task.priority}
          </span>
          <span className="font-mono text-[11px] text-[#575650]">
            {formatDate(task.createdAt)}
          </span>
        </div>

        <h3
          className={`text-sm font-semibold leading-snug text-[#141413] break-words ${
            task.status === 'Done' ? 'line-through text-[#575650]' : ''
          }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p className="text-xs leading-relaxed text-[#575650] break-words whitespace-pre-line max-w-[75ch]">
            {task.description}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:pt-0.5">
        <label htmlFor={`status-${task._id}`} className="sr-only">
          Status for {task.title}
        </label>
        <select
          id={`status-${task._id}`}
          value={task.status}
          disabled={isPending}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className={`h-8 border px-2.5 text-xs font-semibold rounded-[2px] transition-colors ${statusAccent}`}
        >
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>

        <button
          type="button"
          disabled={isPending}
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.title}`}
          className="inline-flex h-8 w-8 items-center justify-center border border-[#D8D7D0] bg-[#FFFFFF] text-[#141413] rounded-[2px] hover:border-[#141413] hover:bg-[#F6F6F3] transition-colors"
        >
          <PencilSimple size={15} weight="bold" aria-hidden="true" />
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => onDelete(task)}
          aria-label={`Delete ${task.title}`}
          className="inline-flex h-8 w-8 items-center justify-center border border-[#D8D7D0] bg-[#FFFFFF] text-[#B91C1C] rounded-[2px] hover:border-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
        >
          <Trash size={15} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
