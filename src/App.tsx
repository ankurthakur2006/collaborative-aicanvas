
import { useMemo, useState } from 'react'
import {
  FolderKanban,
  Search,
  Plus,
  MoreHorizontal,
  Clock3,
  Star,
  FileText,
  Users,
  ArrowUpRight,
  Layers,
} from 'lucide-react'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'

type Workspace = {
  id: number
  name: string
  description: string
  color: string
  updated: string
  members: number
  starred: boolean
}

const initialWorkspaces: Workspace[] = [
  {
    id: 1,
    name: 'Product Brainstorm',
    description: 'Ideas and concepts for our next big product.',
    color: 'bg-violet-100 text-violet-600',
    updated: '2 hours ago',
    members: 4,
    starred: true,
  },
  {
    id: 2,
    name: 'Website Redesign',
    description: 'Planning the new website experience.',
    color: 'bg-blue-100 text-blue-600',
    updated: 'Yesterday',
    members: 3,
    starred: true,
  },
  {
    id: 3,
    name: 'Marketing Strategy',
    description: 'Campaign ideas and growth planning.',
    color: 'bg-orange-100 text-orange-600',
    updated: '2 days ago',
    members: 5,
    starred: false,
  },
]

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [workspaces, setWorkspaces] = useState(initialWorkspaces)

  const filteredWorkspaces = useMemo(() => {
    return workspaces.filter((workspace) =>
      workspace.name.toLowerCase().includes(search.toLowerCase()),
    )
  }, [workspaces, search])

  const toggleStar = (id: number) => {
    setWorkspaces((current) =>
      current.map((workspace) =>
        workspace.id === id
          ? { ...workspace, starred: !workspace.starred }
          : workspace,
      ),
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">

        {/* Reusable Sidebar component */}
        <Sidebar
          activeNav={activeNav}
          onNavigate={setActiveNav}
        />

        {/* Main application area */}
        <main className="min-w-0 flex-1">

          {/* Reusable Header component */}
          <Header
          activeNav={activeNav}
          search={search}
          onSearchChange={setSearch}
/>

          {/* Dashboard content */}
          <div className="mx-auto max-w-7xl px-5 py-9 md:px-10 md:py-12">

            {/* Welcome section */}
            <section className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="mb-2 text-sm font-medium text-indigo-600">
                  TUESDAY, DECEMBER 8
                </p>

                <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                  Welcome back, Ayush 👋
                </h2>

                <p className="mt-2 text-sm text-slate-500 md:text-base">
                  What would you like to create today?
                </p>
              </div>

              <button
                onClick={() => window.alert('Workspace creation is coming in Step 4!')}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Plus size={18} />
                Create workspace
              </button>
            </section>

            {/* Quick start */}
            <section className="mb-11">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-800">
                  Quick start
                </h3>

                <span className="text-xs text-slate-400">
                  Start with an idea
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {/* Blank canvas */}
                <button
                  onClick={() => window.alert('Blank canvas will be implemented in the canvas phase.')}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Plus size={23} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">Blank canvas</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Start from scratch
                    </p>
                  </div>

                  <ArrowUpRight className="ml-auto text-slate-300 transition group-hover:text-indigo-600" size={19} />
                </button>

                {/* Templates */}
                <button
                  onClick={() => window.alert('Template gallery will be implemented soon.')}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Layers size={22} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">Use a template</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Explore ready-made layouts
                    </p>
                  </div>

                  <ArrowUpRight className="ml-auto text-slate-300 transition group-hover:text-indigo-600" size={19} />
                </button>

                {/* Team workspace */}
                <button
                  onClick={() => window.alert('Team collaboration will be connected later.')}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md sm:col-span-2 lg:col-span-1"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Users size={22} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">Team workspace</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Create together
                    </p>
                  </div>

                  <ArrowUpRight className="ml-auto text-slate-300 transition group-hover:text-indigo-600" size={19} />
                </button>
              </div>
            </section>

            {/* Recent workspaces */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-semibold text-slate-800">
                    Recent workspaces
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Pick up where you left off
                  </p>
                </div>

                {/* Workspace search */}
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                  <Search size={16} className="text-slate-400" />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search workspaces..."
                    className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400 sm:w-48"
                  />
                </div>
              </div>

              {/* Workspace cards */}
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredWorkspaces.map((workspace) => (
                  <article
                    key={workspace.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="mb-5 flex items-start justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${workspace.color}`}>
                        <FolderKanban size={21} />
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          aria-label="Toggle favorite"
                          onClick={() => toggleStar(workspace.id)}
                          className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-50"
                        >
                          <Star
                            size={17}
                            fill={workspace.starred ? 'currentColor' : 'none'}
                            className={workspace.starred ? 'text-amber-400' : ''}
                          />
                        </button>

                        <button
                          aria-label="More workspace options"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50"
                        >
                          <MoreHorizontal size={19} />
                        </button>
                      </div>
                    </div>

                    <h4 className="font-semibold text-slate-800">
                      {workspace.name}
                    </h4>

                    <p className="mt-1 min-h-10 text-xs leading-5 text-slate-400">
                      {workspace.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock3 size={14} />
                        {workspace.updated}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Users size={14} />
                        {workspace.members} members
                      </div>
                    </div>
                  </article>
                ))}

                {filteredWorkspaces.length === 0 && (
                  <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                    <FileText className="mx-auto mb-3 text-slate-300" size={28} />

                    <p className="text-sm font-medium text-slate-600">
                      No workspaces found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try another search term.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Footer */}
            <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
              AICanvas · Create, collaborate and bring ideas to life.
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
