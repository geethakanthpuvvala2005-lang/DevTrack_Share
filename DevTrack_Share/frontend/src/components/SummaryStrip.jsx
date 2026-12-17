const METRICS = [
  { key: 'total', label: 'Total Issues', filterValue: 'All', accentClass: 'border-t-[#141413]' },
  { key: 'todo', label: 'Todo', filterValue: 'Todo', accentClass: 'border-t-[#575650]' },
  { key: 'inProgress', label: 'In Progress', filterValue: 'In Progress', accentClass: 'border-t-[#B45309]' },
  { key: 'done', label: 'Done', filterValue: 'Done', accentClass: 'border-t-[#15803D]' },
];

export function SummaryStrip({ summary, activeStatus, onSelectStatus }) {
  return (
    <section aria-label="Issue summary counts">
      <div className="grid grid-cols-2 border border-[#D8D7D0] bg-[#FFFFFF] sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D8D7D0] rounded-[2px]">
        {METRICS.map((metric) => {
          const isSelected = activeStatus === metric.filterValue;
          const count = summary?.[metric.key] ?? 0;

          return (
            <button
              key={metric.key}
              type="button"
              onClick={() => onSelectStatus(metric.filterValue)}
              aria-pressed={isSelected}
              className={`group flex flex-col items-start justify-between border-t-2 p-4 text-left transition-colors ${metric.accentClass} ${
                isSelected
                  ? 'bg-[#F6F6F3]'
                  : 'bg-[#FFFFFF] hover:bg-[#FAF9F6]'
              }`}
            >
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#575650]">
                {metric.label}
              </span>
              <div className="mt-2 flex w-full items-baseline justify-between">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#141413]">
                  {count}
                </span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider transition-opacity ${
                    isSelected
                      ? 'text-[#E5481A] opacity-100 font-semibold'
                      : 'text-[#575650] opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isSelected ? 'Active' : 'Filter'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
