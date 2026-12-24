export type WorkspaceRole = 'owner' | 'editor' | 'viewer'

export type WorkspaceMember = {
  id: string
  userId: string
  name: string
  email: string
  role: WorkspaceRole
  joinedAt: string
}

export type WorkspaceMemberInviteInput = {
  email: string
  role: Exclude<WorkspaceRole, 'owner'>
}

export type Workspace = {
  id: string
  name: string
  description: string
  color: string
  updated: string
  members: number
  starred: boolean
  createdAt: string
  updatedAt?: string
  role?: WorkspaceRole
}

export type WorkspaceInput = {
  name: string
  description: string
  color: string
}

export function canEditWorkspaceDetails(role?: WorkspaceRole): boolean {
  return !role || role === 'owner'
}

export function canManageMembers(role?: WorkspaceRole): boolean {
  return !role || role === 'owner'
}

export function canDeleteWorkspace(role?: WorkspaceRole): boolean {
  return !role || role === 'owner'
}

export function canEditCanvasContent(role?: WorkspaceRole): boolean {
  return !role || role === 'owner' || role === 'editor'
}

export const WORKSPACE_COLORS = [
  {
    label: 'Teal',
    value: 'bg-teal-100 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300',
    preview: 'bg-[#0DAB9B]',
  },
  {
    label: 'Purple',
    value: 'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
    preview: 'bg-violet-500',
  },
  {
    label: 'Blue',
    value: 'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    preview: 'bg-sky-500',
  },
  {
    label: 'Emerald',
    value: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    preview: 'bg-emerald-500',
  },
  {
    label: 'Rose',
    value: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
    preview: 'bg-rose-500',
  },
]

export const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: '1',
    name: 'Product Brainstorm',
    description: 'Ideas and concepts for our next big product.',
    color: WORKSPACE_COLORS[0].value,
    updated: '2 hours ago',
    members: 4,
    starred: true,
    createdAt: new Date().toISOString(),
    role: 'owner',
  },
  {
    id: '2',
    name: 'Website Redesign',
    description: 'Planning the new website experience.',
    color: WORKSPACE_COLORS[1].value,
    updated: 'Yesterday',
    members: 3,
    starred: true,
    createdAt: new Date().toISOString(),
    role: 'owner',
  },
  {
    id: '3',
    name: 'Marketing Strategy',
    description: 'Campaign ideas and growth planning.',
    color: WORKSPACE_COLORS[2].value,
    updated: '2 days ago',
    members: 5,
    starred: false,
    createdAt: new Date().toISOString(),
    role: 'owner',
  },
]
