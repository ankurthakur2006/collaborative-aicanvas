import { useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'

import Sidebar, { type NavItem } from './components/layout/Sidebar'
import Header from './components/layout/Header'
import Dashboard from './pages/Dashboard'
import WorkspacePage from './pages/WorkspacePage'
import PlaceholderPage from './pages/PlaceholderPage'
import { useWorkspaces } from './hooks/useWorkspaces'
import { useTheme } from './hooks/useTheme'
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
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Workspace not found
        </h2>

        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          This workspace may have been deleted or the link may be incorrect.
        </p>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 rounded-xl bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)]"
        >
          Back to dashboard
        </button>
      </div>
    )
  }

  return (
    <WorkspacePage
      key={workspace.id}
      workspace={workspace}
      onUpdate={updateWorkspace}
      onToggleFavorite={toggleFavorite}
    />
  )
}

function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  const {
    workspaces,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    toggleFavorite,
    getWorkspace,
  } = useWorkspaces()

  const [activeNav, setActiveNav] = useState<NavItem>('Dashboard')
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleNavigate = (page: NavItem) => {
    setActiveNav(page)

    if (page === 'Dashboard' || page === 'My Workspaces') {
      if (location.pathname !== '/') {
        navigate('/')
      }

      if (page === 'My Workspaces') {
        requestAnimationFrame(() => {
          document
            .getElementById('workspaces-section')
            ?.scrollIntoView({ behavior: 'smooth' })
        })
      }
      return
    }

    if (location.pathname !== '/') {
      navigate('/')
    }
  }

  const isWorkspaceDetail = location.pathname.startsWith('/workspace/')
  const headerTitle = isWorkspaceDetail ? 'Workspace Details' : activeNav
  const headerSubtitle = isWorkspaceDetail
    ? 'Canvas & workspace configuration'
    : 'Your creative workspace'

  const showPlaceholder =
    !isWorkspaceDetail &&
    activeNav !== 'Dashboard' &&
    activeNav !== 'My Workspaces'

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="flex min-h-screen">
        <Sidebar
          activeNav={activeNav}
          onNavigate={handleNavigate}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="min-w-0 flex-1">
          <Header
            title={headerTitle}
            subtitle={headerSubtitle}
            search={search}
            onSearchChange={(value) => {
              setSearch(value)
              if (showPlaceholder) {
                setActiveNav('Dashboard')
              }
            }}
            theme={theme}
            toggleTheme={toggleTheme}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <Routes>
            <Route
              path="/"
              element={
                showPlaceholder ? (
                  <PlaceholderPage
                    section={activeNav}
                    theme={theme}
                    onToggleTheme={toggleTheme}
                    onBackToDashboard={() => setActiveNav('Dashboard')}
                  />
                ) : (
                  <Dashboard
                    workspaces={workspaces}
                    createWorkspace={createWorkspace}
                    updateWorkspace={updateWorkspace}
                    deleteWorkspace={deleteWorkspace}
                    toggleFavorite={toggleFavorite}
                    search={search}
                    onSearchChange={setSearch}
                    onNavigateSection={handleNavigate}
                  />
                )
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

            <Route path="*" element={<Navigate to="/" replace />} />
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
