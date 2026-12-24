import { prisma } from "../lib/prisma";
import { WorkspaceRole } from "../generated/prisma/client";

export class WorkspaceError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "WorkspaceError";
  }
}

const formatWorkspace = (
  workspace: {
    id: string;
    name: string;
    description: string | null;
    color: string;
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;
    _count?: { members: number };
  },
  membership: { starred: boolean; role: WorkspaceRole }
) => ({
  id: workspace.id,
  name: workspace.name,
  description: workspace.description,
  color: workspace.color,
  ownerId: workspace.ownerId,
  members: workspace._count?.members ?? 1,
  starred: membership.starred,
  role: membership.role,
  createdAt: workspace.createdAt,
  updatedAt: workspace.updatedAt,
});

export const requireMembership = async (userId: string, workspaceId: string) => {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: { workspaceId, userId },
    },
    include: {
      workspace: {
        include: {
          _count: { select: { members: true } },
        },
      },
    },
  });

  if (!membership) {
    const exists = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { id: true },
    });
    if (!exists) {
      throw new WorkspaceError("WORKSPACE_NOT_FOUND", 404, "Workspace not found.");
    }
    throw new WorkspaceError(
      "FORBIDDEN",
      403,
      "You do not have access to this workspace."
    );
  }

  return membership;
};

const requireOwner = async (userId: string, workspaceId: string) => {
  const membership = await requireMembership(userId, workspaceId);
  if (membership.role !== "owner") {
    throw new WorkspaceError(
      "FORBIDDEN",
      403,
      "Only workspace owners can perform this action."
    );
  }
  return membership;
};

export const listWorkspaces = async (userId: string) => {
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId },
    include: {
      workspace: {
        include: {
          _count: { select: { members: true } },
        },
      },
    },
    orderBy: { workspace: { updatedAt: "desc" } },
  });

  return memberships.map((m) =>
    formatWorkspace(m.workspace, { starred: m.starred, role: m.role })
  );
};

export const createWorkspace = async (
  userId: string,
  input: { name: string; description?: string; color?: string }
) => {
  const name = input.name?.trim();
  if (!name) {
    throw new WorkspaceError("VALIDATION_ERROR", 400, "Workspace name is required.");
  }

  return prisma.$transaction(async (tx) => {
    const workspace = await tx.workspace.create({
      data: {
        name,
        description: input.description?.trim() || null,
        color: input.color?.trim() || "#6366f1",
        ownerId: userId,
        members: {
          create: {
            userId,
            role: "owner",
          },
        },
      },
      include: {
        _count: { select: { members: true } },
      },
    });

    return formatWorkspace(workspace, { starred: false, role: "owner" });
  });
};

export const getWorkspaceDetails = async (userId: string, workspaceId: string) => {
  const membership = await requireMembership(userId, workspaceId);
  return formatWorkspace(membership.workspace, {
    starred: membership.starred,
    role: membership.role,
  });
};

export const updateWorkspace = async (
  userId: string,
  workspaceId: string,
  input: { name?: string; description?: string | null; color?: string; starred?: boolean }
) => {
  const membership = await requireMembership(userId, workspaceId);

  const hasMetadataUpdate =
    input.name !== undefined ||
    input.description !== undefined ||
    input.color !== undefined;

  if (hasMetadataUpdate && membership.role !== "owner") {
    throw new WorkspaceError(
      "FORBIDDEN",
      403,
      "Only workspace owners can update workspace details."
    );
  }

  if (input.name !== undefined && !input.name.trim()) {
    throw new WorkspaceError(
      "VALIDATION_ERROR",
      400,
      "Workspace name cannot be empty."
    );
  }

  if (input.starred !== undefined) {
    await prisma.workspaceMember.update({
      where: { workspaceId_userId: { workspaceId, userId } },
      data: { starred: Boolean(input.starred) },
    });
  }

  const updated = hasMetadataUpdate
    ? await prisma.workspace.update({
        where: { id: workspaceId },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.description !== undefined
            ? { description: input.description ? input.description.trim() : null }
            : {}),
          ...(input.color !== undefined ? { color: input.color.trim() } : {}),
        },
        include: { _count: { select: { members: true } } },
      })
    : membership.workspace;

  return formatWorkspace(updated, {
    starred: input.starred !== undefined ? Boolean(input.starred) : membership.starred,
    role: membership.role,
  });
};

export const deleteWorkspace = async (userId: string, workspaceId: string) => {
  await requireOwner(userId, workspaceId);
  await prisma.workspace.delete({ where: { id: workspaceId } });
  return { deleted: true, id: workspaceId };
};

export const listWorkspaceMembers = async (userId: string, workspaceId: string) => {
  await requireMembership(userId, workspaceId);

  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId },
    include: {
      user: {
        select: { id: true, name: true, email: true, avatar: true },
      },
    },
    orderBy: { joinedAt: "asc" },
  });

  return members.map((m) => ({
    id: m.id,
    userId: m.userId,
    role: m.role,
    joinedAt: m.joinedAt,
    user: m.user,
  }));
};

const validateAssignableRole = (role: string): "editor" | "viewer" => {
  if (role !== "editor" && role !== "viewer") {
    throw new WorkspaceError(
      "VALIDATION_ERROR",
      400,
      "Role must be either 'editor' or 'viewer'."
    );
  }
  return role;
};

export const inviteWorkspaceMember = async (
  userId: string,
  workspaceId: string,
  input: { email: string; role: string }
) => {
  await requireOwner(userId, workspaceId);

  const email = input.email?.trim().toLowerCase();
  if (!email) {
    throw new WorkspaceError("VALIDATION_ERROR", 400, "Member email is required.");
  }
  const role = validateAssignableRole(input.role);

  const targetUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, avatar: true },
  });

  if (!targetUser) {
    throw new WorkspaceError(
      "USER_NOT_FOUND",
      404,
      "No registered user found with this email."
    );
  }

  const existing = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: targetUser.id } },
  });

  if (existing) {
    throw new WorkspaceError(
      "ALREADY_MEMBER",
      409,
      "User is already a member of this workspace."
    );
  }

  const member = await prisma.workspaceMember.create({
    data: {
      workspaceId,
      userId: targetUser.id,
      role,
    },
  });

  return {
    id: member.id,
    userId: member.userId,
    role: member.role,
    joinedAt: member.joinedAt,
    user: targetUser,
  };
};

export const updateWorkspaceMemberRole = async (
  userId: string,
  workspaceId: string,
  targetUserId: string,
  input: { role: string }
) => {
  await requireOwner(userId, workspaceId);
  const role = validateAssignableRole(input.role);

  const targetMember = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: targetUserId } },
  });

  if (!targetMember) {
    throw new WorkspaceError("MEMBER_NOT_FOUND", 404, "Workspace member not found.");
  }

  if (targetMember.role === "owner") {
    throw new WorkspaceError(
      "FORBIDDEN",
      403,
      "The owner role cannot be changed."
    );
  }

  const updated = await prisma.workspaceMember.update({
    where: { workspaceId_userId: { workspaceId, userId: targetUserId } },
    data: { role },
    include: {
      user: { select: { id: true, name: true, email: true, avatar: true } },
    },
  });

  return {
    id: updated.id,
    userId: updated.userId,
    role: updated.role,
    joinedAt: updated.joinedAt,
    user: updated.user,
  };
};

export const removeWorkspaceMember = async (
  userId: string,
  workspaceId: string,
  targetUserId: string
) => {
  await requireOwner(userId, workspaceId);

  const targetMember = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: targetUserId } },
  });

  if (!targetMember) {
    throw new WorkspaceError("MEMBER_NOT_FOUND", 404, "Workspace member not found.");
  }

  if (targetMember.role === "owner") {
    throw new WorkspaceError(
      "FORBIDDEN",
      403,
      "The workspace owner cannot be removed."
    );
  }

  await prisma.workspaceMember.delete({
    where: { workspaceId_userId: { workspaceId, userId: targetUserId } },
  });

  return { removed: true, userId: targetUserId };
};
