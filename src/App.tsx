
import { useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import Dashboard from './pages/Dashboard'
import WorkspacePage from './pages/WorkspacePage'
import { useWorkspaces } from './hooks/useWorkspaces'
import type { Workspace, WorkspaceInput } from './types/workspace'

type WorkspaceRouteProps = {
  getWorkspace: (id: string) => Workspace | undefined
  updateWorkspace: (id: string, input: WorkspaceInput) => void
  toggleFavorite: (id: string) => void
}

function WorkspaceRoute({
  getWorkspace,
  updateWorkspace,
  toggleFavorite,
}: WorkspaceRouteProps) {
  const { id } = useParams()
  const navigate = useNavigate()

  if (!id) {
    return <Navigate to="/" replace />
  }

  const workspace = getWorkspace(id)

  if (!workspace) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Workspace not found
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          This workspace may have been deleted or the link may be incorrect.
        </p>

        <button
          onClick={() => navigate('/')}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Back to dashboard
        </button>
      </div>
    )
  }

  return (
    <WorkspacePage
      workspace={workspace}
      onUpdate={updateWorkspace}
      onToggleFavorite={toggleFavorite}
    />
  )
}

function AppLayout() {
  const navigate = useNavigate()

  const {
    workspaces,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    toggleFavorite,
    getWorkspace,
  } = useWorkspaces()

  const [activeNav, setActiveNav] = useState('Dashboard')
  const [search, setSearch] = useState('')

  const handleNavigate = (page: string) => {
    setActiveNav(page)

    if (page === 'Dashboard') {
      navigate('/')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">
        <Sidebar
          activeNav={activeNav}
          onNavigate={handleNavigate}
        />

        <main className="min-w-0 flex-1">
          <Header
            activeNav={activeNav}
            search={search}
            onSearchChange={setSearch}
          />

          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  workspaces={workspaces}
                  createWorkspace={createWorkspace}
                  updateWorkspace={updateWorkspace}
                  deleteWorkspace={deleteWorkspace}
                  toggleFavorite={toggleFavorite}
                  search={search}
                  onSearchChange={setSearch}
                />
              }
            />

            <Route
              path="/workspace/:id"
              element={
                <WorkspaceRoute
                  getWorkspace={getWorkspace}
                  updateWorkspace={updateWorkspace}
                  toggleFavorite={toggleFavorite}
                />
              }
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}
