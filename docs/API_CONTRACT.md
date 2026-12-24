# AICanvas — API & Database Contract

**Status:** Updated Draft — Ready for Frontend Integration
**Developers:** Ayush (Frontend), Ankur (Backend)  
**Project:** AI-powered Collaborative Creation & Multi-User Canvas Platform

---

## 1. Architecture Overview

AICanvas uses a shared workspace architecture.

- A Workspace represents a collaborative project.
- A Workspace can contain multiple Canvases.
- WorkspaceMember connects users to workspaces and defines their roles.
- CanvasObject represents an item placed on a canvas.
- REST APIs handle persistent data operations.
- Socket.IO handles real-time collaboration.
- PostgreSQL stores persistent application data.

## 2. Database Models

### 2.1 User

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Primary key |
| name | String | User's display name |
| email | String | Unique email |
| passwordHash | String | Hashed password |
| createdAt | DateTime | Account creation time |
| updatedAt | DateTime | Last update |

### 2.2 Workspace

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Primary key |
| name | String | Workspace name |
| description | String? | Workspace description |
| color | String | Workspace display color |
| ownerId | String | Creator's user ID |
| createdAt | DateTime | Creation time |
| updatedAt | DateTime | Last update |

### 2.3 WorkspaceMember

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Primary key |
| workspaceId | String | Workspace reference |
| userId | String | User reference |
| role | Enum | owner, editor, viewer |
| starred | Boolean | User-specific favorite status |
| joinedAt | DateTime | Membership creation time |

**Constraint:** A user can have only one membership per workspace. Use a unique constraint on `(workspaceId, userId)`.

### 2.4 Canvas

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Primary key |
| workspaceId | String | Parent workspace |
| name | String | Canvas name |
| createdAt | DateTime | Creation time |
| updatedAt | DateTime | Last update |

A workspace can contain multiple canvases.

### 2.5 CanvasObject

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Primary key |
| canvasId | String | Parent canvas |
| type | String | sticky-note, text, shape, connector, image |
| data | JSON | Object-specific properties |
| parentId | String? | Optional parent object |
| locked | Boolean | Whether editing is locked |
| version | Integer | Object version |
| createdBy | String | Creator's user ID |
| createdAt | DateTime | Creation time |
| updatedAt | DateTime | Last update |

**Object data conventions:**
- Position, dimensions and styling are stored in `data`.
- Connector source/target IDs and anchors are stored in `data`.
- Object-specific properties are stored in JSON.
- Selection, hover, cursor and presence are temporary states, not persisted CanvasObjects.

## 3. REST API Contract

Base URL: `/api`

All endpoints return JSON.

### 3.1 Workspaces

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workspaces` | List user's workspaces |
| POST | `/workspaces` | Create workspace |
| GET | `/workspaces/:id` | Get workspace details |
| PATCH | `/workspaces/:id` | Update workspace |
| DELETE | `/workspaces/:id` | Delete workspace |

**Create workspace request:**

```json
{
  "name": "Product Brainstorm",
  "description": "Ideas for our next product",
  "color": "#6366f1"
}
```

**Workspace response:**

```json
{
  "id": "workspace-UUID",
  "name": "Product Brainstorm",
  "description": "Ideas for our next product",
  "color": "#6366f1",
  "members": 1,
  "starred": false,
  "createdAt": "2026-12-09T10:00:00.000Z",
  "updatedAt": "2026-12-09T10:00:00.000Z"
}
```

`members` is derived from membership records. `starred` is specific to the requesting user.

### 3.2 Workspace Canvases

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workspaces/:id/canvases` | List workspace canvases |
| POST | `/workspaces/:id/canvases` | Create canvas |

### 3.3 Canvas

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/canvases/:id` | Get canvas and its objects |
| PATCH | `/canvases/:id` | Update canvas metadata |
| DELETE | `/canvases/:id` | Delete canvas |

### 3.4 Canvas Objects

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/canvases/:id/objects` | List canvas objects |
| POST | `/canvases/:id/objects` | Create object |
| PATCH | `/canvases/:id/objects/:objectId` | Update object |
| DELETE | `/canvases/:id/objects/:objectId` | Delete object |

**Create object request:**

```json
{
  "type": "sticky-note",
  "data": {
    "x": 100,
    "y": 150,
    "width": 200,
    "height": 150,
    "text": "New idea",
    "color": "#fef08a"
  }
}
```

**Object response:**

```json
{
  "id": "object-UUID",
  "canvasId": "canvas-UUID",
  "type": "sticky-note",
  "data": {
    "x": 100,
    "y": 150,
    "width": 200,
    "height": 150,
    "text": "New idea",
    "color": "#fef08a"
  },
  "locked": false,
  "version": 1
}
```

## 4. Socket.IO Contract

Socket.IO is used for real-time collaboration.

### 4.1 Client-to-Server Events

| Event | Purpose |
|---|---|
| `canvas:join` | Join a canvas room |
| `canvas:leave` | Leave a canvas room |
| `object:create` | Create object in real time |
| `object:update` | Update an object |
| `object:delete` | Delete an object |
| `cursor:move` | Broadcast cursor position |

### 4.2 Server-to-Client Events

| Event | Purpose |
|---|---|
| `user:joined` | Notify users when someone joins |
| `user:left` | Notify users when someone leaves |
| `canvas:sync` | Send current canvas state |
| `object:create` | Broadcast newly created object |
| `object:update` | Broadcast accepted object update |
| `object:delete` | Broadcast object deletion |
| `cursor:move` | Broadcast user cursor movement |

### 4.3 Canvas Join

Client sends:

```json
{
  "canvasId": "canvas-UUID"
}
```

Server responds with `canvas:sync` containing the current objects and connected users.

### 4.4 Object Update

Client sends:

```json
{
  "canvasId": "canvas-UUID",
  "objectId": "object-UUID",
  "baseVersion": 1,
  "data": {
    "x": 200,
    "y": 250
  }
}
```

Server validates the version, persists the update, increments the version and broadcasts the accepted update.

### 4.5 Acknowledgement Format

Successful operation:

```json
{
  "success": true,
  "data": {
    "id": "object-UUID",
    "version": 2
  }
}
```

Failed operation:

```json
{
  "success": false,
  "error": {
    "code": "VERSION_CONFLICT",
    "message": "Object has been modified by another user."
  },
  "latestObject": {}
}
```

## 5. Object Versioning and Conflict Handling

Every CanvasObject has an integer `version`.

1. New objects start at version `1`.
2. Client sends `baseVersion` when updating.
3. Server compares `baseVersion` with the current database version.
4. If versions match, the update is accepted.
5. Server increments the version.
6. Server persists and broadcasts the updated object.
7. If versions do not match, the server rejects the update and returns the latest object.

This prevents stale updates from silently overwriting newer changes.

## 6. Roles and Permissions

| Operation | Owner | Editor | Viewer |
|---|---|---|---|
| View workspace | Yes | Yes | Yes |
| Create canvas | Yes | Yes | No |
| Edit canvas objects | Yes | Yes | No |
| Delete canvas objects | Yes | Yes | No |
| Update workspace details | Yes | No | No |
| Manage members and roles | Yes | No | No |
| Delete workspace | Yes | No | No |

All permissions must be enforced by the backend, not only by the frontend.

## 7. General API Error Format

```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Requested resource was not found."
  }
}
```

Suggested HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Version conflict |
| 500 | Internal server error |

## 8. Important Implementation Rules

1. Workspace and Canvas are separate entities.
2. A workspace may contain multiple canvases.
3. Workspace favorites are stored per user in WorkspaceMember.
4. Member count is calculated from membership records.
5. Object updates must use version validation.
6. Ephemeral collaboration states must not be persisted as canvas objects.
7. Backend authorization is mandatory for all protected operations.
8. Password hashes must never be returned through APIs.
9. Database credentials and secrets must never be committed to Git.

## 9. Development Responsibilities

**Ayush — Frontend**
- Dashboard and workspace UI.
- Infinite canvas viewport.
- Canvas objects and interactions.
- REST API integration.
- Socket.IO client integration.
- Live cursors and presence.

**Ankur — Backend**
- Prisma schema and migrations.
- Workspace and membership APIs.
- Canvas and CanvasObject APIs.
- Authentication and authorization.
- Socket.IO server.
- Persistence and version conflict handling.

---

**Document status:** Initial shared contract draft. Both developers should review and agree on this contract before implementation.

## 10. Authentication and Security

### 10.1 Authentication Strategy

AICanvas uses JWT-based authentication with short-lived access tokens and
cryptographically secure opaque refresh tokens.

| Component | Specification |
|---|---|
| Access token | JWT |
| Access token expiry | 15 minutes |
| Refresh token | Cryptographically secure opaque token |
| Refresh token expiry | 7 days |
| Password hashing | Argon2id |
| Access token transport | Authorization: Bearer <token> |
| Refresh token transport | Secure, HttpOnly cookie |

Refresh tokens must be stored as hashes in the database, rotated on every
successful refresh, and revocable on logout.

Refresh-token reuse detection must invalidate the affected token family.

### 10.2 User Model Changes

The User model must use:

| Field | Type | Description |
|---|---|---|
| passwordHash | String | Argon2id password hash |

The password field must not be exposed through API responses.

### 10.3 RefreshToken Model

| Field | Type | Description |
|---|---|---|
| id | String | Primary key |
| userId | String | Associated user |
| tokenHash | String | Hashed refresh token |
| tokenFamilyId | String | Token rotation family |
| expiresAt | DateTime | Expiration time |
| revokedAt | DateTime? | Revocation time |
| createdAt | DateTime | Creation time |

Refresh tokens must be rotated on use. Previous tokens must not be reusable.

### 10.4 Authentication Endpoints

Base URL: /api/auth

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /register | Register a new user |
| POST | /login | Authenticate user |
| POST | /refresh | Rotate refresh token |
| POST | /logout | Revoke refresh token |
| GET | /me | Get authenticated user |

Registration and login accept email and password.
Registration also accepts the user's name.

Successful login returns an access token and sets the refresh token
in a Secure, HttpOnly cookie.

The refresh endpoint reads the refresh token from that cookie,
validates it, rotates it and issues a new access token.

Logout revokes the active refresh token and clears its cookie.

The refresh cookie must use appropriate SameSite and Path settings.
Cross-origin deployments must use credentialed CORS and appropriate
CSRF protections.

### 10.5 REST API Authentication

All protected REST endpoints must use JWT verification middleware.

The access token is sent through:

Authorization: Bearer <access-token>

The backend must validate:
- Token signature
- Expiration
- Issuer and audience, where configured
- Required user identity

Invalid or expired access tokens return HTTP 401.

### 10.6 Socket.IO Authentication

The frontend sends the access token during the Socket.IO handshake:

{
  auth: {
    token: accessToken
  }
}

The backend verifies the token before accepting the connection.

Unauthenticated connections must be rejected.

The server must also verify workspace membership and role permissions
before allowing canvas room access or collaboration events.

### 10.7 Workspace Authorization

The backend must enforce the workspace roles defined in Section 6.

Authentication identifies the user. Workspace membership determines
which resources and operations that user may access.

Frontend permission checks are for user experience only;
backend authorization is mandatory.

### 10.8 Security Rules

1. Never store plaintext passwords or refresh tokens.
2. Never return password hashes or refresh-token hashes in API responses.
3. Use HTTPS in production.
4. Keep access tokens short-lived.
5. Rotate refresh tokens on every successful refresh.
6. Revoke refresh tokens on logout.
7. Validate authorization for every protected REST and Socket.IO operation.
8. Never commit secrets or signing keys to Git.
9. Use environment variables for authentication secrets.
10. Apply rate limiting to registration, login and refresh endpoints.

### 10.9 Authentication Error Codes

| Code | Meaning |
|---|---|
| INVALID_CREDENTIALS | Email or password is incorrect |
| TOKEN_EXPIRED | Access token has expired |
| TOKEN_INVALID | Access token is invalid |
| REFRESH_TOKEN_INVALID | Refresh token is invalid or revoked |
| REFRESH_TOKEN_REUSED | Previously rotated token was reused |
| UNAUTHORIZED | Authentication is required |

---

**Authentication decision:** JWT access tokens with opaque rotating refresh
tokens, Argon2id password hashing, REST JWT middleware and Socket.IO
handshake authentication.

## 11. Workspace Member APIs

All endpoints require authentication. Only workspace owners can manage members.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workspaces/:id/members` | List members |
| POST | `/workspaces/:id/members` | Invite an existing registered user |
| PATCH | `/workspaces/:id/members/:userId` | Update member role |
| DELETE | `/workspaces/:id/members/:userId` | Remove member |

Invitation request:

```json
{
  "email": "teammate@example.com",
  "role": "editor"
}
```

Role update request:

```json
{
  "role": "viewer"
}
```

Only `editor` and `viewer` can be assigned. The owner role cannot be transferred through these endpoints.

## 12. CanvasObject Data Structures

Supported object types:

- `sticky-note`
- `text`
- `shape`
- `connector`
- `image`

### Sticky note

```json
{
  "x": 100,
  "y": 150,
  "width": 200,
  "height": 150,
  "text": "New idea",
  "color": "#fef08a"
}
```

### Text

```json
{
  "x": 120,
  "y": 180,
  "text": "Project title",
  "fontSize": 24,
  "fontFamily": "Inter",
  "color": "#111827"
}
```

### Shape

```json
{
  "x": 240,
  "y": 160,
  "width": 180,
  "height": 100,
  "shape": "rectangle",
  "fill": "#dbeafe",
  "stroke": "#2563eb",
  "strokeWidth": 2
}
```

Supported shapes: rectangle, ellipse, diamond.

### Connector

```json
{
  "x": 0,
  "y": 0,
  "sourceObjectId": "cuid-source",
  "targetObjectId": "cuid-target",
  "sourceAnchor": "right",
  "targetAnchor": "left",
  "style": "solid",
  "color": "#64748b"
}
```

### Image

```json
{
  "x": 300,
  "y": 200,
  "width": 320,
  "height": 200,
  "url": "https://cdn.example.com/image.png",
  "alt": "Reference image",
  "fit": "contain"
}
```

## 13. JSON Merge Patch

Object updates use partial JSON Merge Patch semantics.

- Unspecified properties remain unchanged.
- Properties set to `null` are removed.
- Arrays are replaced entirely.
- Object version validation is mandatory.

Example:

```json
{
  "baseVersion": 1,
  "data": {
    "x": 200,
    "text": "Updated idea"
  }
}
```

The backend merges the supplied properties into the existing JSON data and increments the version.

A stale version returns HTTP 409 with `VERSION_CONFLICT` and the latest object.

## 14. Authentication Endpoints

Base URL: `/api/auth`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/register` | Register user |
| POST | `/login` | Authenticate user |
| POST | `/refresh` | Rotate refresh token |
| POST | `/logout` | Revoke refresh token |
| GET | `/me` | Get authenticated user |

### Registration

Request:

```json
{
  "name": "Ankur",
  "email": "ankur@example.com",
  "password": "example-password"
}
```

### Login

Request:

```json
{
  "email": "ankur@example.com",
  "password": "example-password"
}
```

Successful registration and login return:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "cuid-user",
      "name": "Ankur",
      "email": "ankur@example.com"
    },
    "accessToken": "<jwt>",
    "expiresIn": 900
  }
}
```

The server sets the opaque refresh token in a Secure, HttpOnly cookie.

### Refresh

Request: Browser sends the refresh cookie. No JSON body is required.

Response:

```json
{
  "success": true,
  "data": {
    "accessToken": "<new-jwt>",
    "expiresIn": 900
  }
}
```

### Logout

Response:

```json
{
  "success": true,
  "data": {
    "loggedOut": true
  }
}
```

The server revokes the refresh token and clears its cookie.

### Current user

Response:

```json
{
  "success": true,
  "data": {
    "id": "cuid-user",
    "name": "Ankur",
    "email": "ankur@example.com"
  }
}
```

Password hashes and refresh-token hashes must never be returned.

## 15. Refresh Token Rotation

1. Refresh tokens are opaque, random and single-use.
2. Only their hashes are stored in the database.
3. Every successful refresh creates a replacement token.
4. Rotation must be atomic.
5. Concurrent refresh requests must use a single-flight mechanism on the frontend.
6. Reuse of an already-rotated token revokes its entire token family.
7. The user must log in again after token-family revocation.

## 16. Socket.IO Event Contract

Authentication:

```javascript
io(API_URL, {
  auth: {
    token: accessToken
  }
});
```

### canvas:join

Request:

```json
{
  "canvasId": "cuid-canvas"
}
```

Acknowledgement:

```json
{
  "success": true,
  "data": {
    "canvasId": "cuid-canvas",
    "joined": true
  }
}
```

### canvas:leave

Request:

```json
{
  "canvasId": "cuid-canvas"
}
```

Acknowledgement:

```json
{
  "success": true,
  "data": {
    "canvasId": "cuid-canvas",
    "left": true
  }
}
```

### object:create

Request:

```json
{
  "canvasId": "cuid-canvas",
  "type": "sticky-note",
  "data": {
    "x": 100,
    "y": 150,
    "width": 200,
    "height": 150,
    "text": "New idea",
    "color": "#fef08a"
  }
}
```

### object:update

Request:

```json
{
  "canvasId": "cuid-canvas",
  "objectId": "cuid-object",
  "baseVersion": 1,
  "data": {
    "x": 200
  }
}
```

### object:delete

Request:

```json
{
  "canvasId": "cuid-canvas",
  "objectId": "cuid-object",
  "baseVersion": 2
}
```

All object mutations require acknowledgements.

Success:

```json
{
  "success": true,
  "data": {
    "objectId": "cuid-object",
    "version": 2
  }
}
```

Failure:

```json
{
  "success": false,
  "error": {
    "code": "VERSION_CONFLICT",
    "message": "Object has been modified by another user."
  }
}
```

## 17. Canvas Synchronization

After joining a canvas, the server emits `canvas:sync`.

```json
{
  "canvasId": "cuid-canvas",
  "workspaceId": "cuid-workspace",
  "canvas": {
    "id": "cuid-canvas",
    "name": "Planning"
  },
  "objects": [
    {
      "id": "cuid-object",
      "canvasId": "cuid-canvas",
      "type": "sticky-note",
      "data": {
        "x": 100,
        "y": 150,
        "width": 200,
        "height": 150,
        "text": "New idea",
        "color": "#fef08a"
      },
      "locked": false,
      "version": 1
    }
  ],
  "users": [
    {
      "userId": "cuid-user",
      "name": "Ankur",
      "avatar": null
    }
  ]
}
```

Presence is temporary and is not stored as CanvasObject data.

## 18. Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Requested resource was not found."
  }
}
```

| HTTP status | Meaning |
|---|---|
| 400 | Validation error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not found |
| 409 | Conflict |
| 500 | Internal server error |

## 19. Identifier Convention

All database IDs use Prisma CUID identifiers.

This applies to User, Workspace, WorkspaceMember, Canvas, CanvasObject and RefreshToken.

Existing database migration history must be preserved. No UUID conversion or database reset is required.