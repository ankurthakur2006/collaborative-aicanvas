
export type Workspace = {
  id: string
  name: string
  description: string
  color: string
  updated: string
  members: number
  starred: boolean
  createdAt: string
}

export type WorkspaceInput = {
  name: string
  description: string
  color: string
}

export const WORKSPACE_COLORS = [
  {
    label: 'Purple',
    value: 'bg-violet-100 text-violet-600',
    preview: 'bg-violet-400',
  },
  {
    label: 'Blue',
    value: 'bg-blue-100 text-blue-600',
    preview: 'bg-blue-400',
  },
  {
    label: 'Orange',
    value: 'bg-orange-100 text-orange-600',
    preview: 'bg-orange-400',
  },
  {
    label: 'Green',
    value: 'bg-emerald-100 text-emerald-600',
    preview: 'bg-emerald-400',
  },
  {
    label: 'Pink',
    value: 'bg-pink-100 text-pink-600',
    preview: 'bg-pink-400',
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
  },
]
