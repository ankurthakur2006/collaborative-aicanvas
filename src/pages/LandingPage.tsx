import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Circle,
  FolderKanban,
  Infinity as InfinityIcon,
  Layers,
  LayoutGrid,
  Menu,
  Moon,
  MousePointer2,
  Plus,
  Shapes,
  Sparkles,
  Square,
  StickyNote,
  Sun,
  Type,
  Users,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Theme } from '../hooks/useTheme'

type Props = {
  theme: Theme
  toggleTheme: () => void
}

const FEATURES = [
  {
    title: 'Infinite Canvas',
    description:
      'Pan smoothly, zoom around your cursor, and organize sticky notes, text, shapes, and connectors without page boundaries.',
    icon: InfinityIcon,
    badge: 'Live in Studio',
  },
  {
    title: 'Smart Workspaces',
    description:
      'Group related boards into color-coded workspaces with multiple canvases, favorites, and instant search.',
    icon: FolderKanban,
    badge: 'Live in Studio',
  },
  {
    title: 'Visual Planning',
    description:
      'Map user flows, system architecture, and sprint retrospectives with snap-ready connectors and crisp typography.',
    icon: LayoutGrid,
    badge: 'Live in Studio',
  },
  {
    title: 'Team Collaboration',
    description:
      'Real-time multi-user presence, shared permissions, and conflict-free syncing are engineered for the backend phase.',
    icon: Users,
    badge: 'Sync Phase',
  },
  {
    title: 'AI-Powered Creation',
    description:
      'Turn prompts into structured diagrams, cluster sticky notes, and summarize boards in the upcoming AI phase.',
    icon: Sparkles,
    badge: 'AI Roadmap',
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Create your workspace',
    description:
      'Set up dedicated workspaces for product design, engineering architecture, or team brainstorms in seconds.',
  },
  {
    step: '02',
    title: 'Bring your team together',
    description:
      'Structure multiple canvases per workspace so every initiative stays organized and ready for live collaboration.',
  },
  {
    step: '03',
    title: 'Create and organize ideas',
    description:
      'Drop sticky notes, shapes, text, and connectors onto an infinite dot-grid canvas with snap guides and undo/redo.',
  },
]

function useScrollReveal() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    const targets = root.querySelectorAll<HTMLElement>('.reveal-section')
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12 },
    )

    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return containerRef
}

export default function LandingPage({ theme, toggleTheme }: Props) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [heroTool, setHeroTool] = useState<'select' | 'sticky' | 'shape'>(
    'select',
  )
  const [selectedHeroNode, setSelectedHeroNode] = useState<'sticky' | 'shape'>(
    'sticky',
  )
  const [heroZoom, setHeroZoom] = useState(100)
  const [extraNoteVisible, setExtraNoteVisible] = useState(false)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const pageRef = useScrollReveal()

  const handleHeroMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / rect.width - 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx * 10, y: ny * 8 })
  }

  return (
    <div
      ref={pageRef}
      className="relative min-h-screen overflow-x-hidden bg-[var(--app-bg)] text-[var(--text-primary)]"
    >
      {/* Ambient Teal Illumination */}
      <div
        aria-hidden="true"
        className="animate-ambient pointer-events-none fixed -left-32 top-12 h-[28rem] w-[28rem] rounded-full bg-[var(--brand)]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-ambient pointer-events-none fixed -right-32 top-80 h-[30rem] w-[30rem] rounded-full bg-[var(--brand)]/14 blur-3xl"
      />

      {/* Floating Glass Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--glass-border)] bg-[var(--glass-bg-strong)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)] text-white shadow-sm">
              <Shapes size={19} />
            </span>
            <span className="text-base font-bold tracking-tight">AICanvas</span>
          </Link>

          <nav
            aria-label="Marketing navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[var(--text-secondary)] md:flex"
          >
            <a
              href="#features"
              className="transition hover:text-[var(--text-primary)]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition hover:text-[var(--text-primary)]"
            >
              How it works
            </a>
            <a
              href="#about"
              className="transition hover:text-[var(--text-primary)]"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="glass-panel inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] active:scale-95"
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            <Link
              to="/login"
              className="hidden rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)] sm:inline-flex"
            >
              Login
            </Link>

            <Link
              to="/dashboard"
              className="hidden items-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-95 sm:inline-flex"
            >
              <span>Get Started</span>
              <ArrowRight size={14} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="glass-panel inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] md:hidden"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="animate-enter border-t border-[var(--glass-border)] bg-[var(--glass-bg-strong)] px-4 py-4 backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-2 text-sm font-medium">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                How it works
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                About
              </a>
              <div className="mt-2 flex gap-2 border-t border-[var(--border)] pt-3">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="glass-panel flex-1 rounded-xl py-2.5 text-center text-xs font-semibold text-[var(--text-primary)]"
                >
                  Login
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-center text-xs font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="animate-enter relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-18 lg:px-8 lg:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="glass-panel mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--brand)]">
            <Sparkles size={13} />
            <span>Spatial Liquid Glass Workspace</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
            Think Together.{' '}
            <span className="bg-gradient-to-r from-[#0DAB9B] via-[#2dd4bf] to-[#0DAB9B] bg-clip-text text-transparent">
              Create Without Limits.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[var(--text-secondary)] sm:text-lg">
            One infinite canvas for ideas, collaboration and creation. Bring your
            team together and turn scattered thoughts into meaningful work.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3.5 text-sm font-semibold text-white shadow-[var(--shadow-md)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-hover)] active:scale-95"
            >
              <span>Get Started</span>
              <ArrowRight size={16} />
            </Link>

            <a
              href="#features"
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-[var(--brand)]/40 active:scale-95"
            >
              <span>Explore Features</span>
            </a>
          </div>
        </div>

        {/* Interactive Miniature Canvas Product Preview */}
        <div
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={() => setParallax({ x: 0, y: 0 })}
          className="relative mx-auto mt-14 max-w-5xl"
        >
          <div
            style={{
              transform: `perspective(1200px) rotateX(${-parallax.y * 0.25}deg) rotateY(${parallax.x * 0.25}deg)`,
              transition: 'transform 200ms ease-out',
            }}
            className="glass-panel-strong overflow-hidden rounded-3xl p-3 sm:p-4"
          >
            {/* Window Topbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--brand)]" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Product Brainstorm · Main Canvas
                </span>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={() => setExtraNoteVisible((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand)]"
                >
                  <Plus size={12} className="text-[var(--brand)]" />
                  <span>{extraNoteVisible ? 'Reset demo' : 'Add demo note'}</span>
                </button>
                <span className="hidden rounded-lg bg-[var(--brand-soft)] px-2 py-0.5 font-medium text-[var(--brand)] sm:inline">
                  Interactive Preview
                </span>
              </div>
            </div>

            {/* Interactive Canvas Stage */}
            <div
              className="relative h-96 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--app-bg)] sm:h-[26rem]"
              style={{
                backgroundImage:
                  'radial-gradient(var(--border-strong) 1.2px, transparent 1.2px)',
                backgroundSize: '22px 22px',
              }}
            >
              {/* Interactive Floating Toolbar */}
              <div className="glass-panel-strong absolute left-4 top-4 z-10 flex items-center gap-1 rounded-xl p-1.5">
                <button
                  type="button"
                  aria-label="Preview Select tool"
                  onClick={() => setHeroTool('select')}
                  className={`rounded-lg p-1.5 transition ${
                    heroTool === 'select'
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <MousePointer2 size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Preview Sticky Note tool"
                  onClick={() => {
                    setHeroTool('sticky')
                    setExtraNoteVisible(true)
                  }}
                  className={`rounded-lg p-1.5 transition ${
                    heroTool === 'sticky'
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <StickyNote size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Preview Text tool"
                  onClick={() => setHeroTool('shape')}
                  className={`rounded-lg p-1.5 transition ${
                    heroTool === 'shape'
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <Square size={14} />
                </button>
                <span className="p-1.5 text-[var(--text-muted)]">
                  <Type size={14} />
                </span>
                <span className="p-1.5 text-[var(--text-muted)]">
                  <Circle size={14} />
                </span>
              </div>

              {/* SVG Connector */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <marker
                    id="hero-arrow"
                    markerWidth="10"
                    markerHeight="8"
                    refX="9"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M 0 0 L 10 4 L 0 8 z" fill="#0DAB9B" />
                  </marker>
                </defs>
                <line
                  x1="34%"
                  y1="44%"
                  x2="58%"
                  y2="52%"
                  stroke="#0DAB9B"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  markerEnd="url(#hero-arrow)"
                />
              </svg>

              {/* Selectable Floating Sticky Note */}
              <button
                type="button"
                onClick={() => setSelectedHeroNode('sticky')}
                className={`animate-float-slow absolute left-4 top-16 w-48 rounded-xl border bg-[#DDF7F2] p-3.5 text-left text-[#123D39] shadow-lg transition sm:left-[8%] sm:top-[24%] sm:w-52 sm:p-4 ${
                  selectedHeroNode === 'sticky'
                    ? 'border-[#0DAB9B] ring-2 ring-[#0DAB9B]'
                    : 'border-[#0DAB9B]/50'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#078477]">
                  Sticky Note
                </p>
                <p className="mt-1.5 text-xs font-semibold leading-5 sm:text-sm">
                  Q2 Launch: Infinite Canvas &amp; Multi-Board Workspaces
                </p>
              </button>

              {/* Extra Interactive Demo Note */}
              {extraNoteVisible && (
                <div className="animate-modal-in absolute left-[38%] top-[16%] hidden w-44 rounded-xl border border-amber-400 bg-amber-100 p-3 text-left text-amber-950 shadow-md sm:block">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    Idea Card
                  </p>
                  <p className="mt-1 text-xs font-semibold">
                    Snap guides + object locking enabled
                  </p>
                </div>
              )}

              {/* Selectable Target Shape Node */}
              <button
                type="button"
                onClick={() => setSelectedHeroNode('shape')}
                className={`glass-panel-strong absolute bottom-14 right-4 w-48 rounded-2xl border-2 p-3.5 text-left transition sm:bottom-auto sm:right-[8%] sm:top-[36%] sm:w-56 sm:p-4 ${
                  selectedHeroNode === 'shape'
                    ? 'border-[var(--brand)] ring-2 ring-[var(--brand)]/40'
                    : 'border-[var(--border-strong)]'
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                  Architecture Node
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
                  Real-time Sync Ready
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  Extensible object schema
                </p>
              </button>

              {/* Animated Collaborator Cursor Preview */}
              <div
                aria-hidden="true"
                className="animate-cursor-drift pointer-events-none absolute bottom-16 left-[34%] hidden items-center gap-1.5 sm:flex"
              >
                <MousePointer2
                  size={15}
                  className="fill-[var(--brand)] text-white drop-shadow-sm"
                />
                <span className="rounded-full bg-[var(--brand)] px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                  Design
                </span>
              </div>

              {/* Bottom Interactive Zoom Pill */}
              <div className="glass-panel-strong absolute bottom-4 right-4 flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
                <button
                  type="button"
                  onClick={() => setHeroZoom((z) => Math.max(80, z - 10))}
                  className="rounded px-1.5 py-0.5 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                >
                  -
                </button>
                <span className="min-w-10 text-center tabular-nums">
                  {heroZoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setHeroZoom((z) => Math.min(140, z + 10))}
                  className="rounded px-1.5 py-0.5 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="reveal-section relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
            Capabilities
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Designed for clarity, built for speed
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            Every surface combines spatial glass depth with practical visual
            thinking tools.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ title, description, icon: Icon, badge }) => (
            <div
              key={title}
              className="glass-panel group rounded-2xl p-6 transition duration-200 hover:-translate-y-1 hover:border-[var(--brand)]/45"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] transition group-hover:scale-105">
                  <Icon size={20} />
                </div>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  {badge}
                </span>
              </div>

              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="reveal-section relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="glass-panel rounded-3xl p-6 sm:p-10">
          <div className="mb-8 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
              Workflow
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              How AICanvas works
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map(({ step, title, description }) => (
              <div
                key={step}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--brand)]/40"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand)]">
                  {step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Showcase / About */}
      <section
        id="about"
        className="reveal-section relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
              Built for Modern Teams
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Local-first today, real-time ready for tomorrow
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)] sm:text-base">
              AICanvas gives you immediate workspace management, multiple
              canvases per workspace, and a responsive infinite canvas right in
              your browser—architected cleanly for upcoming JWT auth and
              Socket.IO collaboration.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-95"
              >
                <span>Launch Workspace Studio</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/register"
                className="glass-panel inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand)]/40"
              >
                <span>Create Account</span>
              </Link>
            </div>
          </div>

          <div className="glass-panel-strong rounded-3xl p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
                <span className="flex items-center gap-2.5 text-sm font-semibold">
                  <Layers size={16} className="text-[var(--brand)]" />
                  <span>Multi-Canvas Workspaces</span>
                </span>
                <span className="text-xs font-medium text-[var(--brand)]">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
                <span className="flex items-center gap-2.5 text-sm font-semibold">
                  <StickyNote size={16} className="text-[var(--brand)]" />
                  <span>Sticky Notes, Snap Guides &amp; Locking</span>
                </span>
                <span className="text-xs font-medium text-[var(--brand)]">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
                <span className="flex items-center gap-2.5 text-sm font-semibold">
                  <Users size={16} className="text-[var(--text-muted)]" />
                  <span>Live Multi-User Collaboration</span>
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Backend Phase
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="reveal-section relative z-10 mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="glass-panel-strong rounded-3xl p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to map your next big idea?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
            Open the AICanvas Studio immediately with local persistence, or
            preview the authentication experience.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-95"
            >
              <span>Start Creating</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              <span>Sign in</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--text-secondary)] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <Shapes size={16} className="text-[var(--brand)]" />
            <span>AICanvas</span>
            <span className="font-normal text-[var(--text-muted)]">
              · Visual Creation Platform
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#features" className="hover:text-[var(--text-primary)]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[var(--text-primary)]">
              How it works
            </a>
            <Link to="/dashboard" className="hover:text-[var(--text-primary)]">
              Studio
            </Link>
            <Link to="/login" className="hover:text-[var(--text-primary)]">
              Login
            </Link>
            <Link to="/register" className="hover:text-[var(--text-primary)]">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
