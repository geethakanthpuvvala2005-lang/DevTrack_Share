import { useEffect, useId, useRef, useState } from 'react';
import { Warning } from '@phosphor-icons/react';

export function DeleteConfirmModal({ task, onClose, onConfirm }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [isDeleting, setIsDeleting] = useState(false);
  const isOpen = Boolean(task);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    if (!task) return;
    setIsDeleting(true);
    try {
      await onConfirm(task._id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby={isDeleting ? 'none' : 'any'}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="space-y-4 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C] rounded-[2px]">
            <Warning size={18} weight="bold" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 id={titleId} className="text-base font-bold text-[#141413]">
              Delete issue?
            </h1>
            <p className="text-sm text-[#575650]">
              This will permanently remove{' '}
              <span className="font-semibold text-[#141413]">{task?.title}</span>. This action
              cannot be undone.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#D8D7D0] pt-4">
          <button
            type="button"
            autoFocus
            disabled={isDeleting}
            onClick={onClose}
            className="h-9 border border-[#D8D7D0] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#141413] rounded-[2px] hover:border-[#141413] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="h-9 border border-[#141413] bg-[#B91C1C] px-4 text-xs font-bold text-white rounded-[2px] shadow-[2px_2px_0_#141413] hover:bg-[#991B1B] disabled:opacity-60 active:translate-y-[1px] transition-colors"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
