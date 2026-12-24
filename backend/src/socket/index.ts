import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { verifyAccessToken } from "../utils/jwt";
import { prisma } from "../lib/prisma";
import {
  CanvasError,
  WorkspaceError,
  getCanvasDetails,
  createCanvasObject,
  updateCanvasObject,
  deleteCanvasObject,
} from "../services/canvas.service";

interface SocketUser {
  userId: string;
  name: string;
  email: string;
  avatar: string | null;
}

interface PresenceEntry {
  userId: string;
  name: string;
  avatar: string | null;
  socketIds: Set<string>;
}

type AckFn = (response: Record<string, unknown>) => void;

const canvasRoom = (canvasId: string) => `canvas:${canvasId}`;

const sendErrorAck = (ack: AckFn | undefined, error: unknown) => {
  if (!ack) return;
  if (error instanceof CanvasError) {
    ack({
      success: false,
      error: { code: error.code, message: error.message },
      ...(error.latestObject !== undefined
        ? { latestObject: error.latestObject }
        : {}),
    });
    return;
  }
  if (error instanceof WorkspaceError) {
    ack({
      success: false,
      error: { code: error.code, message: error.message },
    });
    return;
  }
  console.error("Socket error:", error);
  ack({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
  });
};

export const initSocketServer = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
      credentials: true,
    },
  });

  // canvasId -> (userId -> PresenceEntry)
  const canvasPresence = new Map<string, Map<string, PresenceEntry>>();

  const getPresenceUsers = (canvasId: string) => {
    const roomMap = canvasPresence.get(canvasId);
    if (!roomMap) return [];
    return Array.from(roomMap.values()).map(({ userId, name, avatar }) => ({
      userId,
      name,
      avatar,
    }));
  };

  const addPresence = (canvasId: string, user: SocketUser, socketId: string) => {
    let roomMap = canvasPresence.get(canvasId);
    if (!roomMap) {
      roomMap = new Map();
      canvasPresence.set(canvasId, roomMap);
    }
    let entry = roomMap.get(user.userId);
    const isNewUser = !entry;
    if (!entry) {
      entry = {
        userId: user.userId,
        name: user.name,
        avatar: user.avatar,
        socketIds: new Set(),
      };
      roomMap.set(user.userId, entry);
    }
    entry.socketIds.add(socketId);
    return isNewUser;
  };

  const removePresence = (canvasId: string, userId: string, socketId: string) => {
    const roomMap = canvasPresence.get(canvasId);
    if (!roomMap) return false;
    const entry = roomMap.get(userId);
    if (!entry) return false;

    entry.socketIds.delete(socketId);
    if (entry.socketIds.size === 0) {
      roomMap.delete(userId);
      if (roomMap.size === 0) {
        canvasPresence.delete(canvasId);
      }
      return true;
    }
    return false;
  };

  // JWT Handshake Authentication
  io.use(async (socket, next) => {
    try {
      const authToken = socket.handshake.auth?.token;
      const headerAuth = socket.handshake.headers?.authorization;
      const rawToken =
        typeof authToken === "string" && authToken.trim()
          ? authToken.trim()
          : typeof headerAuth === "string" && headerAuth.startsWith("Bearer ")
          ? headerAuth.slice(7).trim()
          : "";

      if (!rawToken) {
        return next(new Error("UNAUTHORIZED"));
      }

      const payload = verifyAccessToken(rawToken);
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, avatar: true },
      });

      if (!user) {
        return next(new Error("UNAUTHORIZED"));
      }

      socket.data.user = {
        userId: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      } satisfies SocketUser;

      return next();
    } catch {
      return next(new Error("UNAUTHORIZED"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const user = socket.data.user as SocketUser;
    const joinedCanvases = new Set<string>();

    socket.on("canvas:join", async (payload: { canvasId?: string }, ack?: AckFn) => {
      try {
        const canvasId = payload?.canvasId;
        if (!canvasId || typeof canvasId !== "string") {
          return sendErrorAck(
            ack,
            new CanvasError("VALIDATION_ERROR", 400, "canvasId is required.")
          );
        }

        const canvas = await getCanvasDetails(user.userId, canvasId);
        const room = canvasRoom(canvasId);
        await socket.join(room);
        joinedCanvases.add(canvasId);

        const isNewUser = addPresence(canvasId, user, socket.id);

        socket.emit("canvas:sync", {
          canvasId: canvas.id,
          workspaceId: canvas.workspaceId,
          canvas: {
            id: canvas.id,
            name: canvas.name,
          },
          objects: canvas.objects,
          users: getPresenceUsers(canvasId),
        });

        if (isNewUser) {
          socket.to(room).emit("user:joined", {
            canvasId: canvas.id,
            user: {
              userId: user.userId,
              name: user.name,
              avatar: user.avatar,
            },
          });
        }

        ack?.({
          success: true,
          data: { canvasId: canvas.id, joined: true },
        });
      } catch (error) {
        sendErrorAck(ack, error);
      }
    });

    socket.on("canvas:leave", async (payload: { canvasId?: string }, ack?: AckFn) => {
      try {
        const canvasId = payload?.canvasId;
        if (!canvasId || typeof canvasId !== "string") {
          return sendErrorAck(
            ack,
            new CanvasError("VALIDATION_ERROR", 400, "canvasId is required.")
          );
        }

        const room = canvasRoom(canvasId);
        await socket.leave(room);
        joinedCanvases.delete(canvasId);

        const userLeft = removePresence(canvasId, user.userId, socket.id);
        if (userLeft) {
          socket.to(room).emit("user:left", {
            canvasId,
            userId: user.userId,
          });
        }

        ack?.({
          success: true,
          data: { canvasId, left: true },
        });
      } catch (error) {
        sendErrorAck(ack, error);
      }
    });

    socket.on(
      "object:create",
      async (
        payload: {
          canvasId?: string;
          type: string;
          data: Record<string, unknown>;
          parentId?: string | null;
          locked?: boolean;
        },
        ack?: AckFn
      ) => {
        try {
          const canvasId = payload?.canvasId;
          if (!canvasId || typeof canvasId !== "string") {
            return sendErrorAck(
              ack,
              new CanvasError("VALIDATION_ERROR", 400, "canvasId is required.")
            );
          }

          const obj = await createCanvasObject(user.userId, canvasId, {
            type: payload.type,
            data: payload.data,
            parentId: payload.parentId,
            locked: payload.locked,
          });

          socket.to(canvasRoom(canvasId)).emit("object:create", obj);

          ack?.({
            success: true,
            data: {
              id: obj.id,
              objectId: obj.id,
              version: obj.version,
              object: obj,
            },
          });
        } catch (error) {
          sendErrorAck(ack, error);
        }
      }
    );

    socket.on(
      "object:update",
      async (
        payload: {
          canvasId?: string;
          objectId?: string;
          baseVersion: number;
          data?: Record<string, unknown>;
          locked?: boolean;
          parentId?: string | null;
        },
        ack?: AckFn
      ) => {
        try {
          const canvasId = payload?.canvasId;
          const objectId = payload?.objectId;
          if (!canvasId || !objectId) {
            return sendErrorAck(
              ack,
              new CanvasError(
                "VALIDATION_ERROR",
                400,
                "canvasId and objectId are required."
              )
            );
          }

          const obj = await updateCanvasObject(user.userId, canvasId, objectId, {
            baseVersion: payload.baseVersion,
            data: payload.data,
            locked: payload.locked,
            parentId: payload.parentId,
          });

          socket.to(canvasRoom(canvasId)).emit("object:update", obj);

          ack?.({
            success: true,
            data: {
              id: obj.id,
              objectId: obj.id,
              version: obj.version,
              object: obj,
            },
          });
        } catch (error) {
          sendErrorAck(ack, error);
        }
      }
    );

    socket.on(
      "object:delete",
      async (
        payload: { canvasId?: string; objectId?: string },
        ack?: AckFn
      ) => {
        try {
          const canvasId = payload?.canvasId;
          const objectId = payload?.objectId;
          if (!canvasId || !objectId) {
            return sendErrorAck(
              ack,
              new CanvasError(
                "VALIDATION_ERROR",
                400,
                "canvasId and objectId are required."
              )
            );
          }

          await deleteCanvasObject(user.userId, canvasId, objectId);

          socket.to(canvasRoom(canvasId)).emit("object:delete", {
            canvasId,
            objectId,
          });

          ack?.({
            success: true,
            data: { objectId, deleted: true },
          });
        } catch (error) {
          sendErrorAck(ack, error);
        }
      }
    );

    socket.on(
      "cursor:move",
      (payload: { canvasId?: string; x?: number; y?: number }) => {
        const canvasId = payload?.canvasId;
        if (
          !canvasId ||
          !joinedCanvases.has(canvasId) ||
          typeof payload.x !== "number" ||
          typeof payload.y !== "number"
        ) {
          return;
        }

        socket.to(canvasRoom(canvasId)).emit("cursor:move", {
          canvasId,
          userId: user.userId,
          name: user.name,
          x: payload.x,
          y: payload.y,
        });
      }
    );

    socket.on("disconnect", () => {
      for (const canvasId of joinedCanvases) {
        const userLeft = removePresence(canvasId, user.userId, socket.id);
        if (userLeft) {
          io.to(canvasRoom(canvasId)).emit("user:left", {
            canvasId,
            userId: user.userId,
          });
        }
      }
      joinedCanvases.clear();
    });
  });

  return io;
};
