import { MagnifyingGlass, Plus } from '@phosphor-icons/react';

const STATUS_TABS = ['All', 'Todo', 'In Progress', 'Done'];
const PRIORITY_OPTIONS = ['All', 'High', 'Medium', 'Low'];

export function TaskToolbar({
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  searchQuery,
  onSearchChange,
  onOpenCreate,
}) {
  return (
    <div className="flex flex-col gap-3 border border-[#D8D7D0] bg-[#FFFFFF] p-3 sm:p-4 rounded-[2px]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Status filter tabs */}
        <div
          role="group"
          aria-label="Filter issues by status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {STATUS_TABS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(status)}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[2px] border transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#141413] bg-[#141413] text-white'
                    : 'border-[#D8D7D0] bg-[#F6F6F3] text-[#141413] hover:border-[#141413]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        {/* Search + priority filter + primary create action */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <search className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-56">
              <label htmlFor="issue-search" className="sr-only">
                Search issues by title or description
              </label>
              <MagnifyingGlass
                size={15}
                weight="bold"
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#575650]"
              />
              <input
                id="issue-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search issues..."
                spellCheck={false}
                className="h-9 w-full border border-[#D8D7D0] bg-[#F6F6F3] pl-8 pr-3 text-sm text-[#141413] placeholder:text-[#575650] rounded-[2px] focus:border-[#141413] focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="priority-filter" className="sr-only">
                Filter by priority
              </label>
              <select
                id="priority-filter"
                value={priorityFilter}
                onChange={(e) => onPriorityChange(e.target.value)}
                className="h-9 border border-[#D8D7D0] bg-[#F6F6F3] px-2.5 text-xs font-semibold text-[#141413] rounded-[2px] focus:border-[#141413] focus:bg-[#FFFFFF]"
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? 'All Priorities' : `${opt} Priority`}
                  </option>
                ))}
              </select>
            </div>
          </search>

          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex h-9 items-center justify-center gap-1.5 border border-[#141413] bg-[#E5481A] px-3.5 text-xs font-bold text-white rounded-[2px] shadow-[2px_2px_0_#141413] hover:bg-[#C93B12] active:translate-y-[1px] transition-colors whitespace-nowrap"
          >
            <Plus size={15} weight="bold" aria-hidden="true" />
            <span>New issue</span>
          </button>
        </div>
      </div>
    </div>
  );
}
