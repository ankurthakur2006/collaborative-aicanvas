
import {
  Shapes,
  LayoutDashboard,
  FolderKanban,
  Users,
  Settings,
  Layers,
  Sparkles,
} from 'lucide-react'

// Define the information Sidebar receives from App
type SidebarProps = {
  activeNav: string
  onNavigate: (page: string) => void
}

// Sidebar component
function Sidebar({ activeNav, onNavigate }: SidebarProps) {
  const navigation = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'My Workspaces', icon: FolderKanban },
    { label: 'Shared with me', icon: Users },
  ]

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-6 md:flex">

      {/* Logo */}
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Shapes size={23} />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight">
            AICanvas
          </h1>
          <p className="text-xs text-slate-400">
            Create together
          </p>
        </div>
      </div>

      {/* Main navigation */}
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="space-y-1">
        {navigation.map(({ label, icon: Icon }) => (
          <button
            key={label}
            onClick={() => onNavigate(label)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
              activeNav === label
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
      </nav>

      {/* Tools */}
      <div className="mt-9">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Tools
        </p>

        <button
          onClick={() => onNavigate('Templates')}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
            activeNav === 'Templates'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <Layers size={19} />
          Templates
        </button>

        <button
          onClick={() => onNavigate('Settings')}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
            activeNav === 'Settings'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <Settings size={19} />
          Settings
        </button>
      </div>

      {/* AI Assistant */}
      <div className="mt-auto rounded-2xl bg-indigo-50 p-4">
        <div className="mb-2 flex items-center gap-2 text-indigo-700">
          <Sparkles size={17} />
          <span className="text-sm font-semibold">
            AI Assistant
          </span>
        </div>

        <p className="mb-3 text-xs leading-5 text-slate-500">
          Turn your ideas into beautiful visual creations.
        </p>

        <button
          onClick={() => onNavigate('AI Assistant')}
          className="text-xs font-semibold text-indigo-700 hover:underline"
        >
          Explore AI tools →
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
