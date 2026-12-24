import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import { requireMembership, WorkspaceError } from "./workspace.service";
import { applyMergePatch } from "../utils/mergePatch";

export class CanvasError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public latestObject?: unknown
  ) {
    super(message);
    this.name = "CanvasError";
  }
}

const requireCanvasAccess = async (
  userId: string,
  canvasId: string,
  requireWrite = false
) => {
  const canvas = await prisma.canvas.findUnique({
    where: { id: canvasId },
  });

  if (!canvas) {
    throw new CanvasError("CANVAS_NOT_FOUND", 404, "Canvas not found.");
  }

  const membership = await requireMembership(userId, canvas.workspaceId);

  if (requireWrite && membership.role === "viewer") {
    throw new CanvasError(
      "FORBIDDEN",
      403,
      "Viewers do not have permission to modify canvases or objects."
    );
  }

  return { canvas, membership };
};

export const listWorkspaceCanvases = async (
  userId: string,
  workspaceId: string
) => {
  await requireMembership(userId, workspaceId);

  return prisma.canvas.findMany({
    where: { workspaceId },
    orderBy: { updatedAt: "desc" },
  });
};

export const createCanvas = async (
  userId: string,
  workspaceId: string,
  input: { name?: string }
) => {
  const membership = await requireMembership(userId, workspaceId);
  if (membership.role === "viewer") {
    throw new CanvasError(
      "FORBIDDEN",
      403,
      "Viewers cannot create canvases."
    );
  }

  const name = input.name?.trim() || "Untitled Canvas";

  return prisma.canvas.create({
    data: {
      workspaceId,
      name,
    },
  });
};

export const getCanvasDetails = async (userId: string, canvasId: string) => {
  const { canvas } = await requireCanvasAccess(userId, canvasId, false);

  const objects = await prisma.canvasObject.findMany({
    where: { canvasId },
    orderBy: { createdAt: "asc" },
  });

  return {
    ...canvas,
    objects,
  };
};

export const updateCanvas = async (
  userId: string,
  canvasId: string,
  input: { name?: string }
) => {
  await requireCanvasAccess(userId, canvasId, true);

  const name = input.name?.trim();
  if (!name) {
    throw new CanvasError(
      "VALIDATION_ERROR",
      400,
      "Canvas name cannot be empty."
    );
  }

  return prisma.canvas.update({
    where: { id: canvasId },
    data: { name },
  });
};

export const deleteCanvas = async (userId: string, canvasId: string) => {
  await requireCanvasAccess(userId, canvasId, true);
  await prisma.canvas.delete({ where: { id: canvasId } });
  return { deleted: true, id: canvasId };
};

export const listCanvasObjects = async (userId: string, canvasId: string) => {
  await requireCanvasAccess(userId, canvasId, false);

  return prisma.canvasObject.findMany({
    where: { canvasId },
    orderBy: { createdAt: "asc" },
  });
};

export const createCanvasObject = async (
  userId: string,
  canvasId: string,
  input: {
    type: string;
    data: Record<string, unknown>;
    parentId?: string | null;
    locked?: boolean;
  }
) => {
  await requireCanvasAccess(userId, canvasId, true);

  const type = typeof input.type === "string" ? input.type.trim() : "";
  if (!type) {
    throw new CanvasError(
      "VALIDATION_ERROR",
      400,
      "Object type is required."
    );
  }

  if (
    typeof input.data !== "object" ||
    input.data === null ||
    Array.isArray(input.data)
  ) {
    throw new CanvasError(
      "VALIDATION_ERROR",
      400,
      "Object data must be a JSON object."
    );
  }

  return prisma.canvasObject.create({
    data: {
      canvasId,
      type,
      data: input.data as Prisma.InputJsonValue,
      parentId: input.parentId ?? null,
      locked: Boolean(input.locked ?? false),
      version: 1,
      createdBy: userId,
    },
  });
};

export const updateCanvasObject = async (
  userId: string,
  canvasId: string,
  objectId: string,
  input: {
    baseVersion: number;
    data?: Record<string, unknown>;
    locked?: boolean;
    parentId?: string | null;
  }
) => {
  await requireCanvasAccess(userId, canvasId, true);

  if (
    typeof input.baseVersion !== "number" ||
    !Number.isInteger(input.baseVersion) ||
    input.baseVersion < 1
  ) {
    throw new CanvasError(
      "VALIDATION_ERROR",
      400,
      "A valid integer baseVersion (>= 1) is required."
    );
  }

  if (
    input.data !== undefined &&
    (typeof input.data !== "object" ||
      input.data === null ||
      Array.isArray(input.data))
  ) {
    throw new CanvasError(
      "VALIDATION_ERROR",
      400,
      "Patch data must be a JSON object."
    );
  }

  const txResult = await prisma.$transaction(async (tx) => {
    const existing = await tx.canvasObject.findFirst({
      where: { id: objectId, canvasId },
    });

    if (!existing) {
      throw new CanvasError("OBJECT_NOT_FOUND", 404, "Canvas object not found.");
    }

    if (existing.version !== input.baseVersion) {
      return { conflict: true as const, latestObject: existing };
    }

    const mergedData =
      input.data !== undefined
        ? applyMergePatch(existing.data, input.data)
        : existing.data;

    const updated = await tx.canvasObject.updateMany({
      where: {
        id: objectId,
        canvasId,
        version: input.baseVersion,
      },
      data: {
        data: mergedData as Prisma.InputJsonValue,
        ...(input.locked !== undefined ? { locked: Boolean(input.locked) } : {}),
        ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
        version: { increment: 1 },
      },
    });

    if (updated.count !== 1) {
      const latestObject = await tx.canvasObject.findUnique({
        where: { id: objectId },
      });
      return { conflict: true as const, latestObject };
    }

    const latestObject = await tx.canvasObject.findUnique({
      where: { id: objectId },
    });

    return { conflict: false as const, object: latestObject! };
  });

  if (txResult.conflict) {
    throw new CanvasError(
      "VERSION_CONFLICT",
      409,
      "Object version conflict. Please apply your changes to the latest version.",
      txResult.latestObject
    );
  }

  return txResult.object;
};

export const deleteCanvasObject = async (
  userId: string,
  canvasId: string,
  objectId: string
) => {
  await requireCanvasAccess(userId, canvasId, true);

  const existing = await prisma.canvasObject.findFirst({
    where: { id: objectId, canvasId },
    select: { id: true },
  });

  if (!existing) {
    throw new CanvasError("OBJECT_NOT_FOUND", 404, "Canvas object not found.");
  }

  await prisma.canvasObject.delete({
    where: { id: objectId },
  });

  return { deleted: true, id: objectId };
};

export { WorkspaceError };
