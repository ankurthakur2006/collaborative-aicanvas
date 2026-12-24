import { useState, type ReactNode } from 'react'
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
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useWorkspaces } from './hooks/useWorkspaces'
import { useTheme, type Theme } from './hooks/useTheme'
import type { Workspace, WorkspaceInput } from './types/workspace'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isBackendEnabled, status } = useAuth()
  const location = useLocation()

  // Local-first mode remains directly accessible when VITE_API_BASE_URL is not configured
  if (!isBackendEnabled) {
    return <>{children}</>
  }

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--app-bg)] text-sm text-[var(--text-secondary)]">
        Restoring session...
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return <>{children}</>
}

type WorkspaceRouteProps = {
  theme: Theme
  toggleTheme: () => void
  getWorkspace: (id: string) => Workspace | undefined
  updateWorkspace: (id: string, input: WorkspaceInput) => Promise<void> | void
  toggleFavorite: (id: string) => Promise<void> | void
}

function WorkspaceRoute({
  theme,
  toggleTheme,
  getWorkspace,
  updateWorkspace,
  toggleFavorite,
}: WorkspaceRouteProps) {
  const { id } = useParams()
  const navigate = useNavigate()

  if (!id) {
    return <Navigate to="/dashboard" replace />
  }

  const workspace = getWorkspace(id)

  if (!workspace) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--app-bg)] px-6 text-center text-[var(--text-primary)]">
        <div className="glass-panel max-w-md rounded-2xl p-8">
          <h2 className="text-xl font-bold">Workspace not found</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            This workspace may have been deleted or the link may be incorrect.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="mt-6 rounded-xl bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)]"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <WorkspacePage
      key={workspace.id}
      workspace={workspace}
      theme={theme}
      toggleTheme={toggleTheme}
      onUpdate={updateWorkspace}
      onToggleFavorite={toggleFavorite}
    />
  )
}

type StudioShellProps = {
  theme: Theme
  toggleTheme: () => void
  workspaces: Workspace[]
  workspacesLoading: boolean
  workspacesError: string | null
  createWorkspace: (input: WorkspaceInput) => Promise<Workspace> | Workspace
  updateWorkspace: (id: string, input: WorkspaceInput) => Promise<void> | void
  deleteWorkspace: (id: string) => Promise<void> | void
  toggleFavorite: (id: string) => Promise<void> | void
}

function StudioShell({
  theme,
  toggleTheme,
  workspaces,
  workspacesLoading,
  workspacesError,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  toggleFavorite,
}: StudioShellProps) {
  const [activeNav, setActiveNav] = useState<NavItem>('Dashboard')
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [headerCreateOpen, setHeaderCreateOpen] = useState(false)

  const handleNavigate = (page: NavItem) => {
    setActiveNav(page)
    if (page === 'My Workspaces') {
      requestAnimationFrame(() => {
        document
          .getElementById('workspaces-section')
          ?.scrollIntoView({ behavior: 'smooth' })
      })
    }
  }

  const showPlaceholder =
    activeNav !== 'Dashboard' && activeNav !== 'My Workspaces'

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="flex min-h-screen">
        <Sidebar
          activeNav={activeNav}
          workspaces={workspaces}
          onNavigate={handleNavigate}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="min-w-0 flex-1">
          <Header
            title={activeNav}
            workspaceCount={workspaces.length}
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
            onCreateWorkspace={() => {
              setActiveNav('Dashboard')
              setHeaderCreateOpen(true)
            }}
          />

          {showPlaceholder ? (
            <PlaceholderPage
              section={activeNav}
              theme={theme}
              onToggleTheme={toggleTheme}
              onBackToDashboard={() => setActiveNav('Dashboard')}
            />
          ) : (
            <Dashboard
              workspaces={workspaces}
              loading={workspacesLoading}
              error={workspacesError}
              createWorkspace={createWorkspace}
              updateWorkspace={updateWorkspace}
              deleteWorkspace={deleteWorkspace}
              toggleFavorite={toggleFavorite}
              search={search}
              onSearchChange={setSearch}
              onNavigateSection={handleNavigate}
              externalCreateOpen={headerCreateOpen}
              onCloseExternalCreate={() => setHeaderCreateOpen(false)}
            />
          )}
        </main>
      </div>
    </div>
  )
}

function AppRoutes() {
  const { theme, toggleTheme } = useTheme()
  const { isBackendEnabled, status } = useAuth()
  const useRemote = isBackendEnabled && status === 'authenticated'

  const {
    workspaces,
    loading: workspacesLoading,
    error: workspacesError,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    toggleFavorite,
    getWorkspace,
  } = useWorkspaces({ useRemote })

  return (
    <Routes>
      <Route
        path="/"
        element={<LandingPage theme={theme} toggleTheme={toggleTheme} />}
      />
      <Route
        path="/login"
        element={<LoginPage theme={theme} toggleTheme={toggleTheme} />}
      />
      <Route
        path="/register"
        element={<RegisterPage theme={theme} toggleTheme={toggleTheme} />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <StudioShell
              theme={theme}
              toggleTheme={toggleTheme}
              workspaces={workspaces}
              workspacesLoading={workspacesLoading}
              workspacesError={workspacesError}
              createWorkspace={createWorkspace}
              updateWorkspace={updateWorkspace}
              deleteWorkspace={deleteWorkspace}
              toggleFavorite={toggleFavorite}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/workspace/:id"
        element={
          <ProtectedRoute>
            <WorkspaceRoute
              theme={theme}
              toggleTheme={toggleTheme}
              getWorkspace={getWorkspace}
              updateWorkspace={updateWorkspace}
              toggleFavorite={toggleFavorite}
            />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
