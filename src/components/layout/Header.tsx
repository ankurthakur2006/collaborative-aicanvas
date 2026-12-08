
import {
  Bell,
  ChevronDown,
  Search,
} from 'lucide-react'

type HeaderProps = {
  activeNav: string
  search: string
  onSearchChange: (value: string) => void
}

function Header({
  activeNav,
  search,
  onSearchChange,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-10">

      {/* Page information */}
      <div>
        <p className="text-sm font-semibold text-slate-800">
          {activeNav}
        </p>

        <p className="hidden text-xs text-slate-400 sm:block">
          Your creative workspace
        </p>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-3 md:gap-5">

        {/* Functional search */}
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
          <Search size={16} className="text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search anything..."
            aria-label="Search workspaces"
            className="w-36 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400 md:w-40"
          />

          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="text-xs text-slate-400 hover:text-slate-700"
            >
              Clear
            </button>
          ) : (
            <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs text-slate-400">
              /
            </span>
          )}
        </div>

        {/* Notifications */}
        <button
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-white" />
        </button>

        {/* User profile */}
        <button className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
            A
          </div>

          <span className="hidden text-sm font-medium sm:block">
            Ayush
          </span>

          <ChevronDown
            size={15}
            className="text-slate-400"
          />
        </button>
      </div>
    </header>
  )
}

export default Header
