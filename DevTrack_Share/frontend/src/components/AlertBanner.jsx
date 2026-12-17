import { WarningCircle, X } from '@phosphor-icons/react';

export function AlertBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 border border-[#B91C1C] bg-[#FEF2F2] px-4 py-3 text-sm text-[#7F1D1D] rounded-[2px]"
    >
      <div className="flex items-start gap-2.5">
        <WarningCircle size={18} weight="bold" className="mt-0.5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
        <p className="font-medium leading-snug">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error message"
          className="shrink-0 p-0.5 text-[#7F1D1D] hover:text-[#141413] transition-colors"
        >
          <X size={16} weight="bold" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
