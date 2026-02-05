# Authentication Flow Diagrams

Visual representations of the authentication system.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              React Application                         │    │
│  │                                                         │    │
│  │  ┌──────────────────────────────────────────────┐     │    │
│  │  │  AuthProvider (React Context)                │     │    │
│  │  │  - user: { email, role }                     │     │    │
│  │  │  - isAuthenticated: boolean                  │     │    │
│  │  │  - isLoading: boolean                        │     │    │
│  │  └──────────────────┬───────────────────────────┘     │    │
│  │                     │                                  │    │
│  │  ┌──────────────────▼───────────────────────────┐     │    │
│  │  │  ProtectedRoute                              │     │    │
│  │  │  - Guards all pages                          │     │    │
│  │  │  - Redirects if not authenticated            │     │    │
│  │  └──────────────────┬───────────────────────────┘     │    │
│  │                     │                                  │    │
│  │  ┌──────────────────▼───────────────────────────┐     │    │
│  │  │  Page Components                             │     │    │
│  │  │  - /games, /quests, /users, etc.             │     │    │
│  │  └──────────────────────────────────────────────┘     │    │
│  │                                                         │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Browser Storage                                       │    │
│  │                                                         │    │
│  │  HTTP-only Cookies (Backend controlled):               │    │
│  │  ├─ accessToken  (15 min)                              │    │
│  │  └─ refreshToken (7 days)                              │    │
│  │                                                         │    │
│  │  localStorage (Performance hint):                      │    │
│  │  └─ admin_is_authenticated (boolean)                   │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           │ HTTPS Requests
                           │ (Cookies sent automatically)
                           │
┌──────────────────────────▼───────────────────────────────────────┐
│                     BACKEND SERVER                                │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Next.js Middleware                                     │    │
│  │  - Runs before page loads                               │    │
│  │  - Checks if cookies exist                              │    │
│  │  - Redirects if no cookies                              │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  API Endpoints                                          │    │
│  │  ├─ POST /webapp/auth (OAuth)                           │    │
│  │  ├─ GET  /auth/check-auth                               │    │
│  │  ├─ POST /auth/refresh                                  │    │
│  │  ├─ POST /auth/logout                                   │    │
│  │  └─ Protected endpoints (/games, /quests, etc.)         │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Authentication Service                                 │    │
│  │  - Validates JWT tokens                                 │    │
│  │  - Checks user roles                                    │    │
│  │  - Generates new tokens                                 │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Login Flow Diagram

```
┌─────────┐
│  USER   │
└────┬────┘
     │
     │ 1. Clicks "Sign in with Google"
     │
     ▼
┌─────────────────────┐
│  Login Page (/)     │
│  adminLoginClient   │
└────┬────────────────┘
     │
     │ 2. Redirect to OAuth
     │
     ▼
┌──────────────────────────────────────┐
│  Backend: /webapp/auth               │
│  ?provider=google&type=admin         │
└────┬─────────────────────────────────┘
     │
     │ 3. OAuth with Google
     │
     ▼
┌──────────────────────────────────────┐
│  Google OAuth                        │
│  - User authenticates                │
│  - Google returns user info          │
└────┬─────────────────────────────────┘
     │
     │ 4. User info returned
     │
     ▼
┌──────────────────────────────────────┐
│  Backend: Process OAuth              │
│  - Verify user is ADMIN              │
│  - Generate accessToken (15min)      │
│  - Generate refreshToken (7days)     │
│  - Set HTTP-only cookies             │
└────┬─────────────────────────────────┘
     │
     │ 5. Redirect with cookies
     │
     ▼
┌──────────────────────────────────────┐
│  Frontend: /?auth=success            │
│  - Detect success parameter          │
│  - Call GET /auth/check-auth         │
└────┬─────────────────────────────────┘
     │
     │ 6. Verify session
     │
     ▼
┌──────────────────────────────────────┐
│  Backend: /auth/check-auth           │
│  - Validate cookies                  │
│  - Return user info                  │
└────┬─────────────────────────────────┘
     │
     │ 7. User info returned
     │
     ▼
┌──────────────────────────────────────┐
│  Frontend: Update State              │
│  - login({ email, role })            │
│  - localStorage = true               │
│  - Redirect to /admin-dashboard      │
└──────────────────────────────────────┘
```

---

## 📄 Page Load Flow Diagram

```
┌─────────┐
│  USER   │
└────┬────┘
     │
     │ Visits /games
     │
     ▼
┌──────────────────────────────────────┐
│  LAYER 1: Middleware                 │
│  - Check if cookies exist            │
│  - accessToken OR refreshToken?      │
└────┬─────────────────────────────────┘
     │
     ├─ No cookies ❌
     │  └─> Redirect to /
     │
     └─ Cookies found ✅
        │
        ▼
┌──────────────────────────────────────┐
│  LAYER 2: App Layout                 │
│  - AuthProvider initializes          │
│  - ProtectedRoute wraps page         │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  LAYER 3: AuthContext                │
│  - Check localStorage hint           │
│  - admin_is_authenticated?           │
└────┬─────────────────────────────────┘
     │
     ├─ FALSE ❌
     │  └─> Skip API, show login
     │
     └─ TRUE ✅
        │
        ▼
┌──────────────────────────────────────┐
│  LAYER 4: Backend Verification       │
│  - Call GET /auth/check-auth         │
│  - Send cookies automatically        │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  Backend: Validate                   │
│  - Check cookie signature            │
│  - Check expiration                  │
│  - Check user role = ADMIN           │
└────┬─────────────────────────────────┘
     │
     ├─────────────┬─────────────┐
     │             │             │
  Valid ✅    Invalid ❌   Expired ⏰
     │             │             │
     ▼             ▼             ▼
┌─────────┐  ┌─────────┐  ┌─────────┐
│ Context │  │ Context │  │ Try     │
│ auth=   │  │ auth=   │  │ Refresh │
│ true    │  │ false   │  │ Token   │
└────┬────┘  └────┬────┘  └────┬────┘
     │            │            │
     ▼            ▼            ▼
┌─────────┐  ┌─────────┐  ┌─────────┐
│ Show    │  │ Redirect│  │ Retry   │
│ Page    │  │ to /    │  │ or      │
│ ✅      │  │ ❌      │  │ Redirect│
└─────────┘  └─────────┘  └─────────┘
```

---

## 🔄 API Call Flow with Token Refresh

```
┌─────────┐
│  USER   │
└────┬────┘
     │
     │ Clicks button / Fetches data
     │
     ▼
┌──────────────────────────────────────┐
│  Component                           │
│  await apiGet('/games')              │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  API Helper                          │
│  - Add credentials: 'include'        │
│  - Send request                      │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  Backend: Validate Request           │
│  - Check accessToken cookie          │
│  - Verify signature                  │
│  - Check expiration                  │
└────┬─────────────────────────────────┘
     │
     ├──────────────┬──────────────┐
     │              │              │
  Valid ✅     Expired ⏰    Invalid ❌
     │              │              │
     ▼              ▼              ▼
┌─────────┐  ┌──────────────┐  ┌─────────┐
│ Return  │  │ Return 401   │  │ Return  │
│ Data    │  │              │  │ 401     │
│ 200 ✅  │  └──────┬───────┘  └────┬────┘
└─────────┘         │               │
                    │               │
                    ▼               │
            ┌──────────────┐        │
            │ 401 Handler  │◄───────┘
            │ (api-helper) │
            └──────┬───────┘
                   │
                   ▼
            ┌──────────────┐
            │ Try Refresh  │
            │ POST /auth/  │
            │ refresh      │
            └──────┬───────┘
                   │
                   ▼
            ┌──────────────┐
            │ Backend:     │
            │ Check        │
            │ refreshToken │
            └──────┬───────┘
                   │
        ┌──────────┴──────────┐
        │                     │
   Valid ✅              Invalid ❌
        │                     │
        ▼                     ▼
┌──────────────┐      ┌──────────────┐
│ Generate New │      │ Clear State  │
│ accessToken  │      │ Redirect to  │
│ Set Cookie   │      │ Login /      │
│ Return 200   │      │              │
└──────┬───────┘      └──────────────┘
       │
       ▼
┌──────────────┐
│ Retry        │
│ Original     │
│ Request      │
│ ✅           │
└──────────────┘
```

---

## 🚪 Logout Flow Diagram

```
┌─────────┐
│  USER   │
└────┬────┘
     │
     │ Clicks Logout button
     │
     ▼
┌──────────────────────────────────────┐
│  TopHeader Component                 │
│  const { logout } = useAuth()        │
│  logout()                            │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  AuthContext                         │
│  logout() function                   │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  Call: logoutAdmin()                 │
│  (lib/admin-auth.ts)                 │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  Backend Request                     │
│  POST /auth/logout                   │
│  - Send cookies with request         │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  Backend: Clear Cookies              │
│  - Delete accessToken cookie         │
│  - Delete refreshToken cookie        │
│  - Return 200                        │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  Frontend: Cleanup                   │
│  - Clear localStorage flag           │
│  - Clear React Context               │
│  - user = null                       │
│  - isAuthenticated = false           │
└────┬─────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│  Redirect                            │
│  window.location.href = "/"          │
└──────────────────────────────────────┘
```

---

## ⏰ Session Expiry Flow

```
┌─────────────────────────────────────┐
│  User is idle                       │
│  accessToken expires (15 min)       │
└────┬────────────────────────────────┘
     │
     │ User makes API call
     │
     ▼
┌─────────────────────────────────────┐
│  Backend: Check accessToken         │
│  - Token expired ⏰                 │
│  - Return 401                       │
└────┬────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────┐
│  API Helper: Catch 401              │
│  - Attempt token refresh            │
└────┬────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────┐
│  Backend: POST /auth/refresh        │
│  - Check refreshToken cookie        │
└────┬────────────────────────────────┘
     │
     ├──────────────┬──────────────┐
     │              │              │
refreshToken    refreshToken   refreshToken
  Valid ✅       Expired ⏰     Invalid ❌
     │              │              │
     ▼              ▼              ▼
┌─────────┐  ┌──────────┐  ┌──────────┐
│Generate │  │ Return   │  │ Return   │
│New      │  │ 401      │  │ 401      │
│Access   │  │          │  │          │
│Token    │  │          │  │          │
└────┬────┘  └────┬─────┘  └────┬─────┘
     │            │              │
     ▼            │              │
┌─────────┐       │              │
│ Retry   │       │              │
│Original │       │              │
│Request  │       │              │
│ ✅      │       │              │
└─────────┘       │              │
                  │              │
                  ▼              ▼
           ┌──────────────────────┐
           │ Clear All State      │
           │ - Clear localStorage │
           │ - Clear Context      │
           │ - Redirect to /      │
           │ User must login again│
           └──────────────────────┘
```

---

## 🔒 Security Layers Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                      │
└─────────────────────────────────────────────────────────┘

Layer 1: HTTP-only Cookies
┌─────────────────────────────────────────────────────────┐
│ ✅ Cannot be accessed by JavaScript                     │
│ ✅ Automatically sent with requests                     │
│ ✅ SameSite attribute (CSRF protection)                 │
│ ✅ Secure flag (HTTPS only)                             │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
Layer 2: Next.js Middleware
┌─────────────────────────────────────────────────────────┐
│ ✅ Server-side route protection                         │
│ ✅ Blocks requests without cookies                      │
│ ✅ Runs before page loads                               │
│ ✅ Adds security headers                                │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
Layer 3: React Context
┌─────────────────────────────────────────────────────────┐
│ ✅ Verifies session with backend                        │
│ ✅ Stores auth state in memory                          │
│ ✅ Single source of truth                               │
│ ✅ Validates on every app load                          │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
Layer 4: Protected Routes
┌─────────────────────────────────────────────────────────┐
│ ✅ Component-level guards                               │
│ ✅ Redirects unauthenticated users                      │
│ ✅ Shows loading states                                 │
│ ✅ Prevents unauthorized access                         │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
Layer 5: Backend Validation
┌─────────────────────────────────────────────────────────┐
│ ✅ Validates every API request                          │
│ ✅ Checks JWT signature                                 │
│ ✅ Verifies token expiration                            │
│ ✅ Validates user role (ADMIN)                          │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
Layer 6: 401 Handler
┌─────────────────────────────────────────────────────────┐
│ ✅ Automatic token refresh                              │
│ ✅ Request retry logic                                  │
│ ✅ Graceful session expiry                              │
│ ✅ Auto-redirect on failure                             │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                      DATA FLOW                               │
└──────────────────────────────────────────────────────────────┘

User Action
    │
    ▼
┌─────────────────┐
│ React Component │
└────────┬────────┘
         │
         │ useAuth() hook
         │
         ▼
┌─────────────────┐
│ AuthContext     │◄─────┐
│ (Memory)        │      │
└────────┬────────┘      │
         │               │
         │               │ Updates
         │               │
         ▼               │
┌─────────────────┐      │
│ API Helper      │      │
└────────┬────────┘      │
         │               │
         │ HTTP Request  │
         │ (with cookies)│
         │               │
         ▼               │
┌─────────────────┐      │
│ Backend API     │      │
│ - Validates     │      │
│ - Returns data  │──────┘
└────────┬────────┘
         │
         │ Response
         │
         ▼
┌─────────────────┐
│ Component       │
│ (Renders UI)    │
└─────────────────┘
```

---

## 🎯 Summary

These diagrams illustrate:

✅ **Multi-layer security** - 6 layers of protection  
✅ **Automatic token refresh** - Seamless user experience  
✅ **Clear data flow** - Easy to understand and debug  
✅ **Comprehensive coverage** - All scenarios handled  

For detailed explanations, see [AUTH_FLOW.md](./AUTH_FLOW.md)
