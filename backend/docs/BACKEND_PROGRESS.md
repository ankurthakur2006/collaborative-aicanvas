# AICanvas Backend Progress

**Branch**: `ankur/backend-setup`
**Estimated Completion**: ~58% (Phases 1–3 REST APIs & Vitest integration tests complete)

---

## Roadmap

### Phase 1: Finish Authentication (COMPLETE)
- [x] Fix refresh-token reuse detection transaction rollback bug (`backend/src/services/auth.service.ts`)
- [x] Integrate `express.json()`, `cookie-parser`, `cors` (with credentials), and `/api/auth` into `backend/src/server.ts`
- [x] Preserve `/` and `/db-test` routes
- [x] Runtime-test `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/refresh`, `/api/auth/logout`, and reuse detection
- [x] Commit & push Phase 1

### Phase 2: Workspace APIs (COMPLETE)
- [x] Create workspace (`POST /api/workspaces`)
- [x] List workspaces (`GET /api/workspaces`)
- [x] Get workspace details (`GET /api/workspaces/:id`)
- [x] Update workspace (`PATCH /api/workspaces/:id`)
- [x] Delete workspace (`DELETE /api/workspaces/:id`)
- [x] Invite/list/remove/update workspace members
- [x] Enforce ownership and role permissions (`owner`, `editor`, `viewer`)

### Phase 3: Canvas & Object APIs (COMPLETE)
- [x] Canvas CRUD (`POST`, `GET`, `PATCH`, `DELETE`)
- [x] CanvasObject CRUD (`POST`, `GET`, `PATCH`, `DELETE`)
- [x] JSON Merge Patch & object versioning / conflict handling (`409 VERSION_CONFLICT`)
- [x] Workspace & canvas permission checks (`owner`, `editor`, `viewer`, outsider)

### Phase 4: Real-Time Collaboration (Socket.IO)
- [ ] Initialize Socket.IO with Express HTTP server
- [ ] Handshake JWT authentication
- [ ] Join/leave canvas rooms
- [ ] Broadcast `object:create`, `object:update`, `object:delete`
- [ ] Live presence & cursors
- [ ] Conflict resolution & version validation

### Phase 5: Security & Authorization
- [ ] Input validation & global error handling
- [ ] Rate limiting on auth endpoints
- [ ] CORS & cookie hardening
- [ ] RBAC & Socket.IO authorization audit

### Phase 6: Frontend Integration
- [ ] Cross-check against `ayush/frontend-setup` & `docs/API_CONTRACT.md`

### Phase 7: Automated Testing
- [ ] Set up test runner (e.g., Vitest + Supertest)
- [ ] Auth, Workspace, Canvas, Object, RBAC, and Socket.IO tests

### Phase 8: Deployment
- [ ] Build/start scripts, production env config, health checks, smoke tests

---

## Milestone Log

### Phase 1: Finish Authentication (2026-12-20)
- **Completed**:
  - Fixed refresh-token reuse detection transaction rollback bug in `backend/src/services/auth.service.ts`.
  - Configured `cors` (with `credentials: true`), `express.json()`, `cookie-parser`, and `/api/auth` in `backend/src/server.ts` while preserving `/` and `/db-test`.
  - Runtime-tested `/`, `/db-test`, `/api/auth/register` (201), `/api/auth/me` (200), `/api/auth/refresh` (200 + cookie rotation), reuse detection (401 `REFRESH_TOKEN_REUSED` on both old and rotated tokens), `/api/auth/login` (200), and `/api/auth/logout` (200).
- **Checks**: `npx tsc --noEmit` passed (0 errors); all 9 runtime endpoint checks passed.
- **Next**: Phase 3 — Canvas & Object APIs.

### Phase 3: Canvas & Object APIs (2026-12-20)
- **Completed**:
  - Created `backend/src/utils/mergePatch.ts` (RFC 7396 JSON Merge Patch), `backend/src/services/canvas.service.ts`, `backend/src/controllers/canvas.controller.ts`, and `backend/src/routes/canvas.routes.ts`.
  - Mounted `/api/workspaces/:id/canvases` in `workspace.routes.ts` and `/api/canvases` in `server.ts`.
  - Implemented atomic object versioning (`baseVersion` check + `version: { increment: 1 }`) returning `409 VERSION_CONFLICT` with `latestObject` on stale/concurrent updates.
  - Set up Vitest + Supertest (`backend/vitest.config.ts`, `backend/tests/api.test.ts`).
- **Checks**: `npx tsc --noEmit` passed (0 errors); `npm test` passed (10/10 integration tests).
- **Next**: Phase 4 — Real-Time Collaboration (Socket.IO).

### Phase 2: Workspace APIs (2026-12-20)
- **Completed**:
  - Created `backend/src/services/workspace.service.ts`, `backend/src/controllers/workspace.controller.ts`, and `backend/src/routes/workspace.routes.ts`.
  - Mounted `/api/workspaces` in `backend/src/server.ts`.
  - Enforced membership and owner-only RBAC for workspace metadata, deletion, and member management (`editor`/`viewer` roles).
  - Runtime-tested all 9 workspace/member/RBAC scenarios against Supabase PostgreSQL.
- **Checks**: `npx tsc --noEmit` passed (0 errors); all 9 runtime endpoint & RBAC checks passed.
- **Next**: Phase 3 — Canvas & Object APIs.

### Phase 3: Canvas & Object APIs (2026-12-20)
- **Completed**:
  - Created `backend/src/utils/mergePatch.ts` (RFC 7396 JSON Merge Patch), `backend/src/services/canvas.service.ts`, `backend/src/controllers/canvas.controller.ts`, and `backend/src/routes/canvas.routes.ts`.
  - Mounted `/api/workspaces/:id/canvases` in `workspace.routes.ts` and `/api/canvases` in `server.ts`.
  - Implemented atomic object versioning (`baseVersion` check + `version: { increment: 1 }`) returning `409 VERSION_CONFLICT` with `latestObject` on stale/concurrent updates.
  - Set up Vitest + Supertest (`backend/vitest.config.ts`, `backend/tests/api.test.ts`).
- **Checks**: `npx tsc --noEmit` passed (0 errors); `npm test` passed (10/10 integration tests).
- **Next**: Phase 4 — Real-Time Collaboration (Socket.IO).
