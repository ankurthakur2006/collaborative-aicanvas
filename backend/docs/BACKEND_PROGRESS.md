# AICanvas Backend Progress

**Branch**: `ankur/backend-setup`
**Estimated Completion**: ~42% (Phase 1 Auth & Phase 2 Workspace APIs complete and runtime-verified)

---

## Roadmap

### Phase 1: Finish Authentication (COMPLETE)
- [x] Fix refresh-token reuse detection transaction rollback bug (`backend/src/services/auth.service.ts`)
- [x] Integrate `express.json()`, `cookie-parser`, `cors` (with credentials), and `/api/auth` into `backend/src/server.ts`
- [x] Preserve `/` and `/db-test` routes
- [x] Runtime-test `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/refresh`, `/api/auth/logout`, and reuse detection
- [x] Commit & push Phase 1

### Phase 2: Workspace APIs
- [ ] Create workspace (`POST /api/workspaces`)
- [ ] List workspaces (`GET /api/workspaces`)
- [ ] Get workspace details (`GET /api/workspaces/:workspaceId`)
- [ ] Update workspace (`PATCH /api/workspaces/:workspaceId`)
- [ ] Delete workspace (`DELETE /api/workspaces/:workspaceId`)
- [ ] Invite/list/remove/update workspace members
- [ ] Enforce ownership and role permissions (`owner`, `editor`, `viewer`)

### Phase 3: Canvas & Object APIs
- [ ] Canvas CRUD (`POST`, `GET`, `PATCH`, `DELETE`)
- [ ] CanvasObject CRUD (`POST`, `GET`, `PATCH`, `DELETE`)
- [ ] JSON Merge Patch & object versioning / conflict handling
- [ ] Workspace & canvas permission checks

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

### Phase 2: Workspace APIs (2026-12-20)
- **Completed**:
  - Created `backend/src/services/workspace.service.ts`, `backend/src/controllers/workspace.controller.ts`, and `backend/src/routes/workspace.routes.ts`.
  - Mounted `/api/workspaces` in `backend/src/server.ts`.
  - Enforced membership and owner-only RBAC for workspace metadata, deletion, and member management (`editor`/`viewer` roles).
  - Runtime-tested all 9 workspace/member/RBAC scenarios against Supabase PostgreSQL.
- **Checks**: `npx tsc --noEmit` passed (0 errors); all 9 runtime endpoint & RBAC checks passed.
- **Next**: Phase 3 — Canvas & Object APIs.
