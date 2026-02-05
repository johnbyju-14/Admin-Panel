---
name: Admin Auth and Storage Flow
overview: Document how the questandgames_adminPannel uses auth (backend session + httpOnly cookies) and a single localStorage flag to gate access, and explain the end-to-end flow from login to protected routes.
todos: []
---

# Admin Panel: Auth and Local Storage Flow

## Summary

Access is allowed when **both** of these are true:

1. **Backend session** – The backend confirms the user is authenticated and has role `ADMIN` via `/auth/check-auth` (cookies sent automatically).
2. **Local storage flag** – `admin_is_authenticated` in localStorage is used only as a **fast path**: if it is `false`, the app skips the API call and treats the user as unauthenticated. It is set to `true` only after a successful backend verification.

**Important:** Tokens are **not** stored in localStorage. The backend uses **httpOnly cookies** for the real session. localStorage holds only the boolean `admin_is_authenticated` for UX (avoid unnecessary API calls when the user has never logged in or has logged out).

---

## Key Files

| Purpose | File |

|--------|------|

| Auth state + “should we call backend?” | [contexts/auth-context.tsx](questandgames_adminPannel/contexts/auth-context.tsx) |

| Backend session check / logout | [lib/admin-auth.ts](questandgames_adminPannel/lib/admin-auth.ts) |

| LocalStorage flag read/write/clear | [lib/local-storage.ts](questandgames_adminPannel/lib/local-storage.ts) |

| Route guard (redirect if not authenticated) | [components/auth/protected-route.tsx](questandgames_adminPannel/components/auth/protected-route.tsx) |

| Login page + OAuth callback handling | [app/admin/adminLoginClient.tsx](questandgames_adminPannel/app/admin/adminLoginClient.tsx) |

| App wrap: AuthProvider + ProtectedRoute | [app/layout.tsx](questandgames_adminPannel/app/layout.tsx) |

---

## How Auth + Local Storage Allow Access

- **Backend**  
  - Session is stored in **httpOnly cookies** (set by backend during OAuth).  
  - Every “am I logged in?” check is done by calling the backend: `GET /auth/check-auth` with `credentials: "include"` so cookies are sent.  
  - Response must have `authenticated === true` and `user.role === "ADMIN"` for access to be allowed.

- **Local storage**  
  - Only one key is used: `admin_is_authenticated` (see [local-storage.ts](questandgames_adminPannel/lib/local-storage.ts) – `ADMIN_STORAGE_KEYS.IS_AUTHENTICATED`).  
  - It is set to `true` only when the backend has already confirmed an admin session (in AuthContext after `verifyAdminSession()` and in adminLoginClient after successful `checkAdminSession()`).  
  - It is cleared on logout or when the backend says the session is invalid.  
  - **Role:** If this flag is `false`, the app does **not** call `/auth/check-auth` on initial load (see auth-context `checkAuth`). So: no flag ⇒ no API call ⇒ user is treated as not allowed. Flag `true` ⇒ app calls backend; access is allowed only if the backend says admin.

So “auth and local storage check” together mean: **local storage tells the app whether it’s worth asking the backend; the backend’s answer is what actually allows or denies access.**

---

## End-to-End Flow

```mermaid
sequenceDiagram
  participant User
  participant App as Admin App
  participant LS as localStorage
  participant API as Backend API

  Note over App: App load (any route)
  App->>App: AuthProvider mount
  App->>LS: getAdminAuthenticated()
  alt Flag is false
    LS-->>App: false
    App->>App: Set isAuthenticated = false, skip API
  else Flag is true
    LS-->>App: true
    App->>API: GET /auth/check-auth (credentials: include)
    API-->>App: { authenticated, user }
    alt Valid + role ADMIN
      App->>App: Set user, isAuthenticated = true
      App->>LS: setAdminAuthenticated(true)
    else Invalid or not ADMIN
      App->>App: Set isAuthenticated = false
      App->>LS: clearAdminStorage()
    end
  end

  App->>App: ProtectedRoute runs
  alt Path is / or /admin
    App->>User: Show page (login UI)
  else Protected path
    alt isAuthenticated
      App->>User: Show protected content
    else Not authenticated
      App->>User: Redirect to /?redirect=<path>
    end
  end
```

### 1. Initial load (e.g. user opens `/admin-dashboard`)

- **Layout** ([app/layout.tsx](questandgames_adminPannel/app/layout.tsx)) wraps the app in `AuthProvider` then `ProtectedRoute`.
- **AuthProvider** ([contexts/auth-context.tsx](questandgames_adminPannel/contexts/auth-context.tsx)):
  - On mount it runs `checkAuth()`.
  - Reads `getAdminAuthenticated()` from localStorage.
  - If **false**: sets `user = null`, `isAuthenticated = false`, `isLoading = false`. **No** call to `/auth/check-auth`.
  - If **true**: calls `verifyAdminSession()` (GET `/auth/check-auth` with cookies). If response is valid and role is ADMIN, sets user and `isAuthenticated = true` and keeps `setAdminAuthenticated(true)`; otherwise clears storage and sets `isAuthenticated = false`.
- **ProtectedRoute** ([components/auth/protected-route.tsx](questandgames_adminPannel/components/auth/protected-route.tsx)):
  - For `/` or `/admin`: always renders children (login page).
  - For any other path: if `!isLoading && !isAuthenticated`, redirects to `/?redirect=<current path>`; otherwise renders children.

So: **local storage** decides whether we even call the backend; **backend response** decides if the user is allowed in.

### 2. Login (user on `/` or `/admin`)

- User clicks “Sign in with Google”.
- [adminLoginClient.tsx](questandgames_adminPannel/app/admin/adminLoginClient.tsx) redirects to backend OAuth URL (e.g. `/webapp/auth?provider=google&type=admin`).
- Backend completes OAuth, sets httpOnly cookies, and redirects back to the app with `?auth=success` (and optionally `?redirect=...`).
- Same component sees `auth=success`, calls `checkAdminSession()`:
  - GET `/auth/check-auth` with `credentials: "include"`.
  - If response has `authenticated` and `user.role === "ADMIN"`:
    - Calls `login({ email, role })` from AuthContext, which sets `user`, `isAuthenticated`, and **`setAdminAuthenticated(true)`** (writes to localStorage).
    - Redirects to `redirect` param or `/admin-dashboard`.
- If `auth=failed`, error message is shown and storage is cleared.

### 3. Visiting a protected route when “already logged in”

- User has previously logged in; localStorage has `admin_is_authenticated === true` and backend still has a valid session (cookies).
- On load, AuthProvider runs `checkAuth()` → sees flag true → calls `verifyAdminSession()` → backend returns valid admin → context has `isAuthenticated = true`.
- ProtectedRoute sees `isAuthenticated` and allows the page to render.

### 4. Logout

- User triggers logout (e.g. from header). Code calls `logoutAdmin()` in [admin-auth.ts](questandgames_adminPannel/lib/admin-auth.ts): POST to backend logout (to clear server session/cookies), then `clearAdminStorage()` (removes `admin_is_authenticated`), then `window.location.href = "/"`.
- Next load: `getAdminAuthenticated()` is false → no backend call → `isAuthenticated = false` → ProtectedRoute redirects to `/` for any protected path.

---

## Flow Diagram (High Level)

```mermaid
flowchart LR
  subgraph entry [Entry]
    A[User opens app]
  end

  subgraph layout [Layout]
    B[AuthProvider]
    C[ProtectedRoute]
  end

  subgraph authCheck [Auth Check]
    D[Read localStorage flag]
    E{Flag true?}
    F[Call /auth/check-auth]
    G[Set isAuthenticated from API]
    H[Set isAuthenticated false]
  end

  subgraph routeGuard [Route Guard]
    I{Path / or /admin?}
    J[Show page]
    K{isAuthenticated?}
    L[Show content]
    M[Redirect to /?redirect=path]
  end

  A --> B
  B --> D
  D --> E
  E -->|Yes| F
  E -->|No| H
  F --> G
  B --> C
  C --> I
  I -->|Yes| J
  I -->|No| K
  K -->|Yes| L
  K -->|No| M
```

---

## Note on AdminAuthGuard

[components/admin/admin-auth-guard.tsx](questandgames_adminPannel/components/admin/admin-auth-guard.tsx) is an alternative guard that calls `verifyAdminSession()` directly and does not use AuthContext or the localStorage flag. It is **not** used in the main layout; the app relies on **AuthProvider + ProtectedRoute** for auth and localStorage behavior described above.