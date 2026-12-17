import { TerminalWindow } from '@phosphor-icons/react';

export function AuthLayout({ heading, subheading, children }) {
  return (
    <main className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-[#F6F6F3]">
      {/* Left dark-graphite brand rail */}
      <aside className="lg:col-span-5 bg-[#141413] text-[#F6F6F3] px-6 py-8 sm:px-10 lg:px-12 lg:py-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#2B2B28]">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center border border-[#F6F6F3] bg-[#E5481A] text-white rounded-[2px]">
            <TerminalWindow size={20} weight="bold" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight">DevTrack</span>
        </div>

        <div className="my-8 lg:my-0 space-y-6 max-w-md">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-white">
            Track issues with engineering precision.
          </h1>
          <p className="text-sm leading-relaxed text-[#B8B6AE]">
            A focused issue and task ledger scoped to your workspace. Capture bugs, prioritize work, and move tasks from Todo to Done without visual noise.
          </p>

          <dl className="grid grid-cols-2 gap-4 border-t border-[#2B2B28] pt-6 font-mono text-xs">
            <div>
              <dt className="text-[#8E8C84] uppercase">Auth</dt>
              <dd className="mt-1 font-semibold text-white">JWT + bcrypt</dd>
            </div>
            <div>
              <dt className="text-[#8E8C84] uppercase">Workflow</dt>
              <dd className="mt-1 font-semibold text-white">Todo · Active · Done</dd>
            </div>
          </dl>
        </div>

        <p className="font-mono text-[11px] text-[#8E8C84]">
          DEVTRACK // MERN ISSUE TRACKER
        </p>
      </aside>

      {/* Right form column */}
      <section className="lg:col-span-7 flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md border border-[#141413] bg-[#FFFFFF] p-6 sm:p-8 rounded-[2px] shadow-[4px_4px_0_#141413]">
          <div className="mb-6 space-y-1.5 border-b border-[#D8D7D0] pb-4">
            <h2 className="text-xl font-bold tracking-tight text-[#141413]">{heading}</h2>
            <p className="text-sm text-[#575650]">{subheading}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
