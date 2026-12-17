import { SignOut, TerminalWindow } from '@phosphor-icons/react';

export function Navbar({ user, onLogout }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#D8D7D0] bg-[#FFFFFF]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center border border-[#141413] bg-[#E5481A] text-white rounded-[2px] shadow-[2px_2px_0_#141413]">
            <TerminalWindow size={18} weight="bold" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-base font-bold tracking-tight text-[#141413]">DevTrack</span>
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-[#575650] sm:inline">
              Issue Ledger
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {user && (
            <div className="hidden items-center gap-2 border border-[#D8D7D0] bg-[#F6F6F3] px-2.5 py-1 rounded-[2px] sm:flex">
              <span className="h-2 w-2 bg-[#15803D] rounded-[1px]" aria-hidden="true" />
              <span className="max-w-[180px] truncate text-xs font-medium text-[#141413]">
                {user.name}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 border border-[#141413] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#141413] rounded-[2px] hover:bg-[#141413] hover:text-white active:translate-y-[1px] transition-colors whitespace-nowrap"
          >
            <SignOut size={15} weight="bold" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
