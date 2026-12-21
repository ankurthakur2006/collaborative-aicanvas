import "dotenv/config";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { io as ioc, Socket as ClientSocket } from "socket.io-client";
import { app, httpServer } from "../src/server";
import { prisma } from "../src/lib/prisma";

describe("Socket.IO Real-Time Collaboration Tests", () => {
  const ts = Date.now();
  const ownerEmail = `sock_owner_${ts}@example.com`;
  const viewerEmail = `sock_viewer_${ts}@example.com`;
  const outsiderEmail = `sock_outsider_${ts}@example.com`;
  const password = "TestPassword123!";

  const createdUserIds: string[] = [];
  const createdWorkspaceIds: string[] = [];

  let baseUrl = "";
  let ownerToken = "";
  let viewerToken = "";
  let outsiderToken = "";
  let workspaceId = "";
  let canvasId = "";
  let objectId = "";

  let ownerSocket: ClientSocket;
  let viewerSocket: ClientSocket;
  let outsiderSocket: ClientSocket;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      httpServer.listen(0, "127.0.0.1", () => {
        const addr = httpServer.address();
        if (addr && typeof addr === "object") {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });

    const reg = async (name: string, email: string) => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ name, email, password });
      createdUserIds.push(res.body.data.user.id);
      return res.body.data.accessToken as string;
    };

    ownerToken = await reg("Sock Owner", ownerEmail);
    viewerToken = await reg("Sock Viewer", viewerEmail);
    outsiderToken = await reg("Sock Outsider", outsiderEmail);

    const wsRes = await request(app)
      .post("/api/workspaces")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "Socket Test WS" });
    workspaceId = wsRes.body.data.id;
    createdWorkspaceIds.push(workspaceId);

    await request(app)
      .post(`/api/workspaces/${workspaceId}/members`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ email: viewerEmail, role: "viewer" });

    const canvasRes = await request(app)
      .post(`/api/workspaces/${workspaceId}/canvases`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "Realtime Canvas" });
    canvasId = canvasRes.body.data.id;
  });

  afterAll(async () => {
    ownerSocket?.disconnect();
    viewerSocket?.disconnect();
    outsiderSocket?.disconnect();

    await new Promise<void>((resolve) => httpServer.close(() => resolve()));

    if (createdWorkspaceIds.length > 0) {
      await prisma.workspace.deleteMany({
        where: { id: { in: createdWorkspaceIds } },
      });
    }
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("rejects unauthenticated socket connections", async () => {
    const err = await new Promise<Error>((resolve) => {
      const s = ioc(baseUrl, { auth: { token: "invalid-token" } });
      s.on("connect_error", (e) => {
        s.disconnect();
        resolve(e);
      });
    });
    expect(err.message).toBe("UNAUTHORIZED");
  });

  it("connects authenticated users, syncs canvas state, and blocks outsiders", async () => {
    ownerSocket = ioc(baseUrl, { auth: { token: ownerToken } });
    viewerSocket = ioc(baseUrl, { auth: { token: viewerToken } });
    outsiderSocket = ioc(baseUrl, { auth: { token: outsiderToken } });

    await Promise.all([
      new Promise<void>((r) => ownerSocket.on("connect", () => r())),
      new Promise<void>((r) => viewerSocket.on("connect", () => r())),
      new Promise<void>((r) => outsiderSocket.on("connect", () => r())),
    ]);

    // Outsider cannot join
    const outsiderAck = await new Promise<Record<string, unknown>>((resolve) => {
      outsiderSocket.emit("canvas:join", { canvasId }, resolve);
    });
    expect(outsiderAck.success).toBe(false);

    // Owner joins and receives canvas:sync
    const ownerSyncPromise = new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.once("canvas:sync", resolve);
    });
    const ownerJoinAck = await new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.emit("canvas:join", { canvasId }, resolve);
    });
    expect(ownerJoinAck.success).toBe(true);
    const ownerSync = await ownerSyncPromise;
    expect(ownerSync.canvasId).toBe(canvasId);

    // Viewer joins -> owner gets user:joined
    const userJoinedPromise = new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.once("user:joined", resolve);
    });
    const viewerJoinAck = await new Promise<Record<string, unknown>>((resolve) => {
      viewerSocket.emit("canvas:join", { canvasId }, resolve);
    });
    expect(viewerJoinAck.success).toBe(true);
    const joinedEvent = await userJoinedPromise;
    expect((joinedEvent.user as Record<string, unknown>).name).toBe("Sock Viewer");
  });

  it("broadcasts object:create, enforces viewer RBAC, and handles version conflicts", async () => {
    // Viewer cannot create
    const viewerCreateAck = await new Promise<Record<string, unknown>>((resolve) => {
      viewerSocket.emit(
        "object:create",
        { canvasId, type: "sticky-note", data: { x: 10, y: 10 } },
        resolve
      );
    });
    expect(viewerCreateAck.success).toBe(false);

    // Owner creates object -> viewer receives object:create
    const viewerCreateEvent = new Promise<Record<string, unknown>>((resolve) => {
      viewerSocket.once("object:create", resolve);
    });
    const createAck = await new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.emit(
        "object:create",
        { canvasId, type: "sticky-note", data: { x: 100, y: 150, text: "Hello" } },
        resolve
      );
    });
    expect(createAck.success).toBe(true);
    objectId = (createAck.data as Record<string, unknown>).objectId as string;
    const createdObj = await viewerCreateEvent;
    expect(createdObj.id).toBe(objectId);
    expect(createdObj.version).toBe(1);

    // Owner updates object -> viewer receives object:update
    const viewerUpdateEvent = new Promise<Record<string, unknown>>((resolve) => {
      viewerSocket.once("object:update", resolve);
    });
    const updateAck = await new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.emit(
        "object:update",
        { canvasId, objectId, baseVersion: 1, data: { x: 300 } },
        resolve
      );
    });
    expect(updateAck.success).toBe(true);
    expect((updateAck.data as Record<string, unknown>).version).toBe(2);
    const updatedObj = await viewerUpdateEvent;
    expect(updatedObj.version).toBe(2);

    // Stale baseVersion returns VERSION_CONFLICT
    const conflictAck = await new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.emit(
        "object:update",
        { canvasId, objectId, baseVersion: 1, data: { x: 999 } },
        resolve
      );
    });
    expect(conflictAck.success).toBe(false);
    expect((conflictAck.error as Record<string, unknown>).code).toBe("VERSION_CONFLICT");
    expect((conflictAck.latestObject as Record<string, unknown>).version).toBe(2);
  });

  it("broadcasts cursor:move, object:delete, and user:left", async () => {
    const cursorPromise = new Promise<Record<string, unknown>>((resolve) => {
      viewerSocket.once("cursor:move", resolve);
    });
    ownerSocket.emit("cursor:move", { canvasId, x: 420, y: 180 });
    const cursor = await cursorPromise;
    expect(cursor.x).toBe(420);
    expect(cursor.y).toBe(180);

    const deletePromise = new Promise<Record<string, unknown>>((resolve) => {
      viewerSocket.once("object:delete", resolve);
    });
    const delAck = await new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.emit("object:delete", { canvasId, objectId }, resolve);
    });
    expect(delAck.success).toBe(true);
    const delEvent = await deletePromise;
    expect(delEvent.objectId).toBe(objectId);

    const leftPromise = new Promise<Record<string, unknown>>((resolve) => {
      ownerSocket.once("user:left", resolve);
    });
    await new Promise<void>((resolve) => {
      viewerSocket.emit("canvas:leave", { canvasId }, () => resolve());
    });
    const leftEvent = await leftPromise;
    expect(leftEvent.canvasId).toBe(canvasId);
  });
});
