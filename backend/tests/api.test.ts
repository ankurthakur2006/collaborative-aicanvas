import "dotenv/config";
import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/server";
import { prisma } from "../src/lib/prisma";

describe("AICanvas Backend API Integration Tests", () => {
  const ts = Date.now();
  const ownerEmail = `vitest_owner_${ts}@example.com`;
  const viewerEmail = `vitest_viewer_${ts}@example.com`;
  const outsiderEmail = `vitest_outsider_${ts}@example.com`;
  const password = "TestPassword123!";

  const createdUserIds: string[] = [];
  const createdWorkspaceIds: string[] = [];

  let ownerToken = "";
  let viewerToken = "";
  let viewerId = "";
  let outsiderToken = "";
  let workspaceId = "";
  let canvasId = "";
  let objectId = "";

  afterAll(async () => {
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

  describe("Authentication & Refresh-Token Reuse Detection", () => {
    it("registers owner, viewer, and outsider users", async () => {
      const r1 = await request(app)
        .post("/api/auth/register")
        .send({ name: "Owner", email: ownerEmail, password });
      expect(r1.status).toBe(201);
      expect(r1.body.data.accessToken).toBeTruthy();
      ownerToken = r1.body.data.accessToken;
      createdUserIds.push(r1.body.data.user.id);

      const r2 = await request(app)
        .post("/api/auth/register")
        .send({ name: "Viewer", email: viewerEmail, password });
      expect(r2.status).toBe(201);
      viewerToken = r2.body.data.accessToken;
      viewerId = r2.body.data.user.id;
      createdUserIds.push(viewerId);

      const r3 = await request(app)
        .post("/api/auth/register")
        .send({ name: "Outsider", email: outsiderEmail, password });
      expect(r3.status).toBe(201);
      outsiderToken = r3.body.data.accessToken;
      createdUserIds.push(r3.body.data.user.id);
    });

    it("rotates refresh token and revokes family on reuse", async () => {
      const loginRes = await request(app)
        .post("/api/auth/login")
        .send({ email: ownerEmail, password });
      expect(loginRes.status).toBe(200);
      const initialCookie = loginRes.headers["set-cookie"][0].split(";")[0];

      const refresh1 = await request(app)
        .post("/api/auth/refresh")
        .set("Cookie", initialCookie);
      expect(refresh1.status).toBe(200);
      const rotatedCookie = refresh1.headers["set-cookie"][0].split(";")[0];
      expect(rotatedCookie).not.toBe(initialCookie);

      // Reusing old cookie must fail with 401 REFRESH_TOKEN_REUSED
      const reuseOld = await request(app)
        .post("/api/auth/refresh")
        .set("Cookie", initialCookie);
      expect(reuseOld.status).toBe(401);
      expect(reuseOld.body.error.code).toBe("REFRESH_TOKEN_REUSED");

      // Rotated cookie in the same family must now also be revoked
      const reuseNew = await request(app)
        .post("/api/auth/refresh")
        .set("Cookie", rotatedCookie);
      expect(reuseNew.status).toBe(401);
      expect(reuseNew.body.error.code).toBe("REFRESH_TOKEN_REUSED");
    });

    it("rejects unauthenticated requests", async () => {
      const res = await request(app).get("/api/workspaces");
      expect(res.status).toBe(401);
    });
  });

  describe("Workspaces & Permissions", () => {
    it("creates workspace and invites viewer", async () => {
      const wsRes = await request(app)
        .post("/api/workspaces")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ name: "Canvas Test WS", color: "#6366f1" });
      expect(wsRes.status).toBe(201);
      workspaceId = wsRes.body.data.id;
      createdWorkspaceIds.push(workspaceId);

      const invRes = await request(app)
        .post(`/api/workspaces/${workspaceId}/members`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ email: viewerEmail, role: "viewer" });
      expect(invRes.status).toBe(201);
    });
  });

  describe("Canvases & CanvasObjects", () => {
    it("allows owner to create a canvas and blocks viewer/outsider", async () => {
      const viewerCreate = await request(app)
        .post(`/api/workspaces/${workspaceId}/canvases`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ name: "Viewer Canvas" });
      expect(viewerCreate.status).toBe(403);

      const outsiderCreate = await request(app)
        .post(`/api/workspaces/${workspaceId}/canvases`)
        .set("Authorization", `Bearer ${outsiderToken}`)
        .send({ name: "Outsider Canvas" });
      expect(outsiderCreate.status).toBe(403);

      const ownerCreate = await request(app)
        .post(`/api/workspaces/${workspaceId}/canvases`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ name: "Main Whiteboard" });
      expect(ownerCreate.status).toBe(201);
      canvasId = ownerCreate.body.data.id;
    });

    it("lists canvases in workspace and updates canvas metadata", async () => {
      const listRes = await request(app)
        .get(`/api/workspaces/${workspaceId}/canvases`)
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(1);

      const patchRes = await request(app)
        .patch(`/api/canvases/${canvasId}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ name: "Updated Whiteboard" });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.name).toBe("Updated Whiteboard");
    });

    it("creates a CanvasObject at version 1 and applies JSON Merge Patch", async () => {
      const createObj = await request(app)
        .post(`/api/canvases/${canvasId}/objects`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          type: "sticky-note",
          data: { x: 100, y: 150, text: "Initial", color: "#fef08a", temp: "remove-me" },
        });
      expect(createObj.status).toBe(201);
      expect(createObj.body.data.version).toBe(1);
      objectId = createObj.body.data.id;

      // Viewer cannot create objects
      const viewerObj = await request(app)
        .post(`/api/canvases/${canvasId}/objects`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ type: "sticky-note", data: { x: 0, y: 0 } });
      expect(viewerObj.status).toBe(403);

      // Update with JSON Merge Patch (sets x, removes temp via null, keeps y and color)
      const patchObj = await request(app)
        .patch(`/api/canvases/${canvasId}/objects/${objectId}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          baseVersion: 1,
          data: { x: 250, temp: null },
        });
      expect(patchObj.status).toBe(200);
      expect(patchObj.body.data.version).toBe(2);
      expect(patchObj.body.data.data).toEqual({
        x: 250,
        y: 150,
        text: "Initial",
        color: "#fef08a",
      });
    });

    it("returns 409 VERSION_CONFLICT with latestObject on stale baseVersion", async () => {
      const staleRes = await request(app)
        .patch(`/api/canvases/${canvasId}/objects/${objectId}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          baseVersion: 1,
          data: { x: 999 },
        });
      expect(staleRes.status).toBe(409);
      expect(staleRes.body.error.code).toBe("VERSION_CONFLICT");
      expect(staleRes.body.latestObject.version).toBe(2);
      expect(staleRes.body.latestObject.data.x).toBe(250);
    });

    it("handles concurrent object updates safely (exactly one succeeds, one gets 409)", async () => {
      const [resA, resB] = await Promise.all([
        request(app)
          .patch(`/api/canvases/${canvasId}/objects/${objectId}`)
          .set("Authorization", `Bearer ${ownerToken}`)
          .send({ baseVersion: 2, data: { text: "Concurrent A" } }),
        request(app)
          .patch(`/api/canvases/${canvasId}/objects/${objectId}`)
          .set("Authorization", `Bearer ${ownerToken}`)
          .send({ baseVersion: 2, data: { text: "Concurrent B" } }),
      ]);

      const statuses = [resA.status, resB.status].sort();
      expect(statuses).toEqual([200, 409]);
    });

    it("retrieves canvas with objects and deletes object & canvas", async () => {
      const getCanvas = await request(app)
        .get(`/api/canvases/${canvasId}`)
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(getCanvas.status).toBe(200);
      expect(getCanvas.body.data.objects.length).toBe(1);

      const delObj = await request(app)
        .delete(`/api/canvases/${canvasId}/objects/${objectId}`)
        .set("Authorization", `Bearer ${ownerToken}`);
      expect(delObj.status).toBe(200);

      const delCanvas = await request(app)
        .delete(`/api/canvases/${canvasId}`)
        .set("Authorization", `Bearer ${ownerToken}`);
      expect(delCanvas.status).toBe(200);
    });
  });

  describe("Security Headers, Validation & Error Handling", () => {
    it("sets security headers and hides X-Powered-By", async () => {
      const res = await request(app).get("/");
      expect(res.status).toBe(200);
      expect(res.headers["x-content-type-options"]).toBe("nosniff");
      expect(res.headers["x-frame-options"]).toBe("DENY");
      expect(res.headers["x-powered-by"]).toBeUndefined();
    });

    it("returns 400 INVALID_JSON for malformed JSON bodies", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .set("Content-Type", "application/json")
        .send("{bad json");
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("INVALID_JSON");
    });

    it("returns 404 NOT_FOUND for unknown routes", async () => {
      const res = await request(app).get("/api/nonexistent-endpoint");
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe("NOT_FOUND");
    });
  });
});
