import { ArrowLeft, Layers, Moon, Settings, Sparkles, Sun, Users } from 'lucide-react'
import type { NavItem } from '../components/layout/Sidebar'
import type { Theme } from '../hooks/useTheme'

type Props = {
  section: Exclude<NavItem, 'Dashboard' | 'My Workspaces'>
  theme?: Theme
  onToggleTheme?: () => void
  onBackToDashboard: () => void
}

const SECTION_DETAILS: Record<
  Props['section'],
  {
    icon: typeof Layers
    badge: string
    description: string
    highlights: string[]
  }
> = {
  'Shared with me': {
    icon: Users,
    badge: 'Collaboration Phase',
    description:
      'Shared workspaces and team invitations will appear here once backend authentication and real-time Socket.IO permissions are connected.',
    highlights: [
      'Role-based workspace permissions',
      'Real-time multi-user presence',
      'Team invite links and member management',
    ],
  },
  Templates: {
    icon: Layers,
    badge: 'Coming Soon',
    description:
      'Curated visual templates for product roadmaps, system architecture, and brainstorming boards will be available here.',
    highlights: [
      'Product & sprint planning boards',
      'Architecture & flowchart starters',
      'Custom team template library',
    ],
  },
  Settings: {
    icon: Settings,
    badge: 'Account & Preferences',
    description:
      'Workspace defaults, profile settings, and notification preferences will be connected once user accounts are integrated with the backend.',
    highlights: [
      'Profile and account management',
      'Default canvas preferences',
      'Session and security controls',
    ],
  },
  'AI Assistant': {
    icon: Sparkles,
    badge: 'AI Phase Preview',
    description:
      'AICanvas creative assistance for generating diagrams, clustering sticky notes, and summarizing boards is planned for the AI integration phase.',
    highlights: [
      'Prompt-to-diagram generation',
      'Automatic sticky-note clustering',
      'Board summary and action items',
    ],
  },
}

export default function PlaceholderPage({
  section,
  theme,
  onToggleTheme,
  onBackToDashboard,
}: Props) {
  const details = SECTION_DETAILS[section]
  const Icon = details.icon

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)] sm:p-9">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
            <Icon size={22} />
          </div>

          <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand)]">
            {details.badge}
          </span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {section}
        </h2>

        <p className="mt-2.5 text-sm leading-6 text-[var(--text-secondary)]">
          {details.description}
        </p>

        <ul className="mt-6 space-y-2.5 border-t border-[var(--border)] pt-6">
          {details.highlights.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {section === 'Settings' && theme && onToggleTheme && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Appearance
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Current theme: {theme === 'light' ? 'Light mode' : 'Dark mode'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>
                Switch to {theme === 'light' ? 'Dark' : 'Light'}
              </span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onBackToDashboard}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)]"
        >
          <ArrowLeft size={16} />
          <span>Back to dashboard</span>
        </button>
      </div>
    </div>
  )
}
