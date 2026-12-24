# AICanvas — Frontend Phase 6 Integration & Progress Report

**Branch:** `ayush/frontend-setup`  
**Frontend Root:** Repository root (`./`)  
**Reference Contract:** `docs/API_CONTRACT.md` (inspected from `origin/ankur/backend-setup`)

---

## 1. Feature Status Matrix

| Feature Area | Status | Notes |
|---|---|---|
| API Client (`VITE_API_BASE_URL`, `credentials: 'include'`, single-flight 401 refresh) | **COMPLETE** | Verified against `auth.controller.ts` & `auth.service.ts` on `ankur/backend-setup`. Live E2E blocked until backend mounts `authRoutes` + CORS in `server.ts`. |
| Authentication (`POST /auth/login`, `/register`, `/refresh`, `/logout`, `GET /auth/me`, session restore, protected routes) | **COMPLETE** | Request/response envelopes (`{ success, data: { user: { id, name, email, avatar }, accessToken, expiresIn } }`) match `auth.controller.ts` & `auth.service.ts` exactly. |
| Workspaces REST Integration (`GET`, `POST`, `PATCH`, `DELETE /workspaces`) | **PARTIAL** | Frontend REST integration, hex-to-Tailwind color normalization, and error surfacing are complete. Backend routes/controllers do not yet exist on `ankur/backend-setup`. |
| Workspace Membership & Roles (`/workspaces/:id/members`, `owner` / `editor` / `viewer`) | **PARTIAL** | Frontend UI (`WorkspaceMembersModal.tsx`), role permissions, and REST calls are implemented. Exact `/workspaces/:id/members` payloads are not yet defined in `docs/API_CONTRACT.md` or implemented on `ankur/backend-setup`. |
| Canvas & Object REST Integration (`/workspaces/:id/canvases`, `/canvases/:id`, `/canvases/:id/objects`) | **PARTIAL** | Frontend REST calls + `409 VERSION_CONFLICT` reconciliation are implemented against `docs/API_CONTRACT.md`. Backend routes/controllers do not yet exist on `ankur/backend-setup`. |
| CanvasObject Serialization Adapter (`toBackendCanvasObject`, `fromBackendCanvasObject`, `baseVersion`) | **COMPLETE** | Implemented in `src/utils/canvasAdapter.ts` and tested for round-trip fidelity and minimal contract payloads. |
| Socket.IO Real-Time Collaboration (`canvas:join/leave/sync`, `user:joined/left`, `object:create/update/delete`, `cursor:move`) | **PARTIAL** | Frontend `socket.io-client` lifecycle, single-channel mutation routing (Socket.IO when connected, REST fallback when disconnected), and ack conflict handling are implemented. Backend Socket.IO server is not yet implemented on `ankur/backend-setup`. |
| AI Prompt Bar Execution | **NOT STARTED** | Honest UI bar (`CanvasAiBar.tsx`) is ready (`⌘J`), but no AI endpoints exist in `docs/API_CONTRACT.md` or backend. |

---

## 2. API Endpoints Integrated

### Authentication (`/api/auth`)
- `POST /auth/register` — `{ name, email, password }` → `{ user, accessToken, expiresIn }` + `aicanvas_refresh` HttpOnly cookie
- `POST /auth/login` — `{ email, password }` → `{ user, accessToken, expiresIn }` + `aicanvas_refresh` HttpOnly cookie
- `POST /auth/refresh` — Cookie-based rotation (no body) → `{ accessToken, expiresIn }`
- `POST /auth/logout` — Revokes refresh token and clears cookie → `{ loggedOut: true }`
- `GET /auth/me` — `Authorization: Bearer <accessToken>` → `{ id, name, email }`

### Workspaces & Members (`/api/workspaces`)
- `GET /workspaces` → `Workspace[]`
- `POST /workspaces` — `{ name, description, color }` → `Workspace`
- `PATCH /workspaces/:id` — `{ name?, description?, color?, starred? }` → `Workspace`
- `DELETE /workspaces/:id`
- `GET /workspaces/:id/members` → `WorkspaceMember[]`
- `POST /workspaces/:id/members` — `{ email, role }` → `WorkspaceMember`
- `PATCH /workspaces/:id/members/:memberId` — `{ role }` → `WorkspaceMember`
- `DELETE /workspaces/:id/members/:memberId`

### Canvases & Objects (`/api/canvases`)
- `GET /workspaces/:id/canvases` → `Canvas[]`
- `POST /workspaces/:id/canvases` — `{ name }` → `Canvas`
- `GET /canvases/:id` → `{ canvas, objects }`
- `PATCH /canvases/:id` — `{ name }` → `Canvas`
- `DELETE /canvases/:id`
- `GET /canvases/:id/objects` → `BackendCanvasObject[]`
- `POST /canvases/:id/objects` — `{ type, data, locked }` → `BackendCanvasObject`
- `PATCH /canvases/:id/objects/:objectId` — `{ baseVersion, data, locked }` → `BackendCanvasObject` (or HTTP `409` with `{ error: { code: 'VERSION_CONFLICT' }, latestObject }`)
- `DELETE /canvases/:id/objects/:objectId`

---

## 3. Object Mapping (`src/utils/canvasAdapter.ts`)

| Frontend `CanvasObject.type` | Backend `type` | `data` Fields Preserved |
|---|---|---|
| `sticky` | `sticky-note` | `x`, `y`, `width`, `height`, `zIndex`, `style`, `content`, `text`, `color` |
| `text` | `text` | `x`, `y`, `width`, `height`, `zIndex`, `style`, `content`, `text`, `color` |
| `rectangle` / `ellipse` | `shape` | `x`, `y`, `width`, `height`, `zIndex`, `style`, `content`, `shapeType`, `color` |
| `connector` | `connector` | `x`, `y`, `width`, `height`, `zIndex`, `style`, `startX`, `startY`, `endX`, `endY`, `fromId`, `toId`, `color` |

- Top-level `id`, `version`, and `locked` are preserved across `toBackendCanvasObject`, `toBackendPatchPayload`, and `fromBackendCanvasObject`.
- HTTP `409 VERSION_CONFLICT` responses reconcile `latestObject` into canvas state and surface a dismissible conflict banner.

---

## 4. Authentication & Single-Flight Refresh

- `apiClient.ts` reads `VITE_API_BASE_URL` (no hardcoded URLs) and sends `credentials: 'include'` on all requests.
- `accessToken` is kept strictly in memory (`inMemoryAccessToken`); the `aicanvas_refresh` HttpOnly cookie is never accessed by JavaScript.
- Concurrent `401` responses share a single `refreshInFlight` `POST /auth/refresh` promise and retry the original request once.
- Auth endpoints (`/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`) never trigger refresh loops; failed refresh clears the token and invokes `setSessionExpiredHandler` to sign out cleanly.
- When `VITE_API_BASE_URL` is unset, the app runs in local-first mode so existing local functionality remains accessible.

---

## 5. Socket.IO Integration

- Implemented in `src/services/socketService.ts` and `src/hooks/useCanvasSocket.ts` with `socket.io-client`.
- Connects using `auth: { token: accessToken }` and `withCredentials: true`.
- Integrates `canvas:join`, `canvas:leave`, `canvas:sync`, `user:joined`, `user:left`, `object:create`, `object:update`, `object:delete`, and `cursor:move`.
- Switching canvases emits `canvas:leave` for the previous room before joining the new room; unmounting cleans up all listeners via `socket.off` and disconnects.

---

## 6. Verification Results

- **Unit & Integration Tests (`npm.cmd test` — Vitest):**
  - `src/test/auth.test.tsx`: 6/6 passed (`apiClient` credentials + Bearer, single-flight refresh, loop prevention, `authService` login/register/restore/logout, `LoginPage`/`RegisterPage` validation, `ProtectedRoute` redirect).
  - `src/test/workspace.test.ts`: 3/3 passed (workspace CRUD, member CRUD, `owner`/`editor`/`viewer` permission helpers).
  - `src/test/canvas.test.ts`: 4/4 passed (`canvasAdapter` round-trip, minimal contract sticky-note, canvas APIs + `409 VERSION_CONFLICT`, `useCanvasObjects` undo/redo).
  - `src/test/socket.test.ts`: 1/1 passed (`socket.io-client` auth handshake, `canvas:join`/`canvas:leave` room switching, `canvas:sync`, `cursor:move`, listener cleanup).
- **Production Build (`npm.cmd run build`):** Passed (`tsc -b && vite build`).
- **Lint (`npm.cmd run lint`):** Passed (`eslint .` — 0 errors, 0 warnings).

---

## 7. Files Created / Modified

- **Created:** `.env.example`, `src/test/setup.ts`, `src/test/auth.test.tsx`, `src/test/workspace.test.ts`, `src/test/canvas.test.ts`, `src/test/socket.test.ts`, `src/context/AuthContext.tsx`, `src/utils/canvasAdapter.ts`, `src/services/socketService.ts`, `src/hooks/useCanvasSocket.ts`, `src/components/workspace/WorkspaceMembersModal.tsx`, `docs/FRONTEND_PROGRESS.md`
- **Modified:** `.gitignore`, `package.json`, `vite.config.ts`, `src/App.tsx`, `src/types/auth.ts`, `src/types/workspace.ts`, `src/types/canvas.ts`, `src/services/apiClient.ts`, `src/services/authService.ts`, `src/services/workspaceService.ts`, `src/services/canvasService.ts`, `src/hooks/useWorkspaces.ts`, `src/hooks/useCanvases.ts`, `src/hooks/useCanvasObjects.ts`, `src/pages/LoginPage.tsx`, `src/pages/RegisterPage.tsx`, `src/pages/Dashboard.tsx`, `src/pages/WorkspacePage.tsx`, `src/components/layout/Header.tsx`, `src/components/canvas/PresenceBar.tsx`, `src/components/canvas/InfiniteCanvas.tsx`, `src/components/canvas/CanvasEditorView.tsx`

---

## 8. Remaining Backend Dependencies & Actions Required from Ankur

Inspected `origin/ankur/backend-setup` (read-only):
1. **Mount Auth Routes & Middleware in `backend/src/server.ts`**: `auth.routes.ts` and `auth.controller.ts` exist, but `server.ts` currently only mounts `/` and `/db-test`. Add `express.json()`, `cookie-parser`, CORS with `origin: 'http://localhost:5173'` and `credentials: true`, and `app.use('/api/auth', authRoutes)`.
2. **Implement Workspace, Membership, Canvas & Object REST Routes**: Implement `/api/workspaces`, `/api/workspaces/:id/members` (and document exact invite/role-update request & response schemas in `docs/API_CONTRACT.md`), `/api/workspaces/:id/canvases`, `/api/canvases/:id`, and `/api/canvases/:id/objects` with `baseVersion` + `409 VERSION_CONFLICT` (`latestObject`).
3. **Implement Socket.IO Server**: Attach Socket.IO to the HTTP server on port `5001` with JWT handshake verification (`socket.handshake.auth.token`), CORS `credentials: true`, and the `canvas:join`, `canvas:leave`, `canvas:sync`, `user:joined`, `user:left`, `object:create`, `object:update`, `object:delete`, and `cursor:move` handlers + acknowledgements.
