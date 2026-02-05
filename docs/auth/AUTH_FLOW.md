# Authentication Flow Documentation

## Overview

This admin panel uses a **multi-layer authentication system** combining HTTP-only cookies, React Context, and middleware protection for maximum security and optimal user experience.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Authentication Layers                     │
├─────────────────────────────────────────────────────────────┤
│ Layer 1: HTTP-only Cookies (Real Security)                  │
│ Layer 2: Next.js Middleware (Route Protection)              │
│ Layer 3: React Context (State Management)                   │
│ Layer 4: Protected Routes (Component Guards)                │
│ Layer 5: API Validation (Backend Checks)                    │
│ Layer 6: 401 Handler (Auto Refresh & Redirect)              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Storage Strategy

### **HTTP-only Cookies** (Backend Controlled)
```
✅ accessToken  - Short-lived JWT token
✅ refreshToken - Long-lived refresh token
```
- Set by backend during OAuth flow
- Cannot be accessed by JavaScript (XSS protection)
- Automatically sent with every request
- **This is the REAL authentication mechanism**

### **React Context** (Memory Only)
```
✅ user: { email, role }
✅ isAuthenticated: boolean
✅ isLoading: boolean
```
- Stored in memory only
- Lost on page refresh (re-fetched from backend)
- Fast access from any component
- Single source of truth for UI state

### **localStorage** (Performance Hint)
```
✅ admin_is_authenticated: boolean
```
- **NOT used for security decisions**
- Only purpose: Skip API call if user is logged out
- Cleared when session expires
- Just a performance optimization

---

## 🔄 Complete Authentication Flow

### **1. Login Flow**

```
┌─────────────────────────────────────────────────────────┐
│ User clicks "Sign in with Google"                       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Redirect to: /webapp/auth?provider=google&type=admin    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend: OAuth Flow with Google                         │
│ - User authenticates with Google                        │
│ - Backend receives user info                            │
│ - Backend checks if user has ADMIN role                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend: Generate Tokens                                │
│ - Create accessToken (JWT, 15min expiry)                │
│ - Create refreshToken (JWT, 7day expiry)                │
│ - Set as HTTP-only cookies                              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend: Redirect to Admin Panel                        │
│ URL: /?auth=success                                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Frontend: Login Page Detects Success                    │
│ - Calls: GET /auth/check-auth                           │
│ - Verifies user is ADMIN                                │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Frontend: Update State                                  │
│ - Store user in Context: { email, role: "ADMIN" }       │
│ - Set localStorage: admin_is_authenticated = true       │
│ - Redirect to: /admin-dashboard                         │
└─────────────────────────────────────────────────────────┘
```

**Key Files:**
- `app/admin/adminLoginClient.tsx` - Login UI and OAuth handling
- `lib/admin-auth.ts` - Auth utility functions
- `contexts/auth-context.tsx` - Auth state management

---

### **2. Page Load Flow (Authenticated User)**

```
┌─────────────────────────────────────────────────────────┐
│ User visits any page (e.g., /games)                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ LAYER 1: Next.js Middleware (middleware.ts)             │
│ - Check if cookies exist (accessToken OR refreshToken)  │
│ - If NO cookies → Redirect to /                         │
│ - If cookies exist → Allow request to proceed           │
└────────────────────┬────────────────────────────────────┘
                     │ Cookies found ✅
                     ▼
┌─────────────────────────────────────────────────────────┐
│ LAYER 2: App Layout Loads (app/layout.tsx)              │
│ - AuthProvider wraps entire app                         │
│ - ProtectedRoute wraps all pages                        │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ LAYER 3: AuthContext Initializes (contexts/auth-context)│
│ - Check localStorage: admin_is_authenticated            │
│ - If FALSE → Skip API call, show login                  │
│ - If TRUE → Verify with backend                         │
└────────────────────┬────────────────────────────────────┘
                     │ localStorage = TRUE
                     ▼
┌─────────────────────────────────────────────────────────┐
│ LAYER 4: Backend Verification                           │
│ - Call: GET /auth/check-auth (with cookies)             │
│ - Backend validates HTTP-only cookies                   │
│ - Backend checks user role = ADMIN                      │
└────────────────────┬────────────────────────────────────┘
                     │
              ┌──────┴──────┐
              │             │
       Valid ✅            Invalid ❌
              │             │
              ▼             ▼
┌──────────────────┐ ┌──────────────────┐
│ Context Update   │ │ Context Update   │
│ - user = data    │ │ - user = null    │
│ - auth = true    │ │ - auth = false   │
│ - loading = false│ │ - Clear storage  │
└────────┬─────────┘ └────────┬─────────┘
         │                    │
         ▼                    ▼
┌──────────────────┐ ┌──────────────────┐
│ ProtectedRoute   │ │ ProtectedRoute   │
│ - Sees auth=true │ │ - Sees auth=false│
│ - Render page ✅ │ │ - Redirect to / ❌│
└──────────────────┘ └──────────────────┘
```

**Key Files:**
- `middleware.ts` - Route protection at server level
- `contexts/auth-context.tsx` - Auth state verification
- `components/auth/protected-route.tsx` - Component-level guards

---

### **3. API Call Flow (With Token Refresh)**

```
┌─────────────────────────────────────────────────────────┐
│ User action triggers API call (e.g., GET /games)        │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ API Helper (lib/api-helper.ts)                          │
│ - Add credentials: 'include' (sends cookies)            │
│ - Send request to backend                               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend Validates Request                               │
│ - Check HTTP-only cookies                               │
│ - Verify accessToken signature                          │
│ - Check token expiration                                │
└────────────────────┬────────────────────────────────────┘
                     │
              ┌──────┴──────┐
              │             │
       Valid ✅       Expired/Invalid ❌
              │             │
              ▼             ▼
┌──────────────────┐ ┌──────────────────┐
│ Return Data      │ │ Return 401       │
│ Status: 200      │ │ Unauthorized     │
└──────────────────┘ └────────┬─────────┘
                              │
                              ▼
                     ┌──────────────────┐
                     │ 401 Handler      │
                     │ (api-helper.ts)  │
                     └────────┬─────────┘
                              │
                              ▼
                     ┌──────────────────┐
                     │ Try Token Refresh│
                     │ POST /auth/refresh│
                     └────────┬─────────┘
                              │
                       ┌──────┴──────┐
                       │             │
                Success ✅      Failed ❌
                       │             │
                       ▼             ▼
              ┌─────────────┐ ┌─────────────┐
              │ Retry API   │ │ Clear State │
              │ Call ✅     │ │ Redirect to │
              │             │ │ Login /     │
              └─────────────┘ └─────────────┘
```

**Key Files:**
- `lib/api-helper.ts` - API wrapper with auto-retry
- `lib/quest-api.ts` - Specific API endpoints

---

### **4. Logout Flow**

```
┌─────────────────────────────────────────────────────────┐
│ User clicks Logout button (TopHeader)                   │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Call: logoutAdmin() (lib/admin-auth.ts)                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend Request: POST /auth/logout                      │
│ - Send cookies with request                             │
│ - Backend clears HTTP-only cookies                      │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Frontend Cleanup                                        │
│ - Clear localStorage: admin_is_authenticated            │
│ - Clear React Context: user = null, auth = false        │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Redirect to Login: window.location.href = "/"           │
└─────────────────────────────────────────────────────────┘
```

**Key Files:**
- `components/layout/top-header.tsx` - Logout button
- `lib/admin-auth.ts` - Logout function
- `contexts/auth-context.tsx` - State cleanup

---

### **5. Session Expiry Flow**

```
┌─────────────────────────────────────────────────────────┐
│ User is idle, accessToken expires (15 min)              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ User makes API call                                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend: accessToken expired → Return 401               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ API Helper: Catch 401 → Try Refresh                     │
│ - Call: POST /auth/refresh (sends refreshToken cookie)  │
└────────────────────┬────────────────────────────────────┘
                     │
              ┌──────┴──────┐
              │             │
    refreshToken valid ✅  refreshToken expired ❌
              │             │
              ▼             ▼
┌──────────────────┐ ┌──────────────────┐
│ Backend:         │ │ Backend:         │
│ - Generate new   │ │ - Return 401     │
│   accessToken    │ │                  │
│ - Set new cookie │ │                  │
│ - Return 200     │ │                  │
└────────┬─────────┘ └────────┬─────────┘
         │                    │
         ▼                    ▼
┌──────────────────┐ ┌──────────────────┐
│ Retry Original   │ │ Clear All State  │
│ API Call ✅      │ │ Redirect to /    │
│ (Transparent to  │ │ User must login  │
│  user)           │ │ again            │
└──────────────────┘ └──────────────────┘
```

**Token Lifetimes:**
- `accessToken`: 15 minutes
- `refreshToken`: 7 days

**Key Files:**
- `lib/api-helper.ts` - Automatic token refresh logic

---

## 🔒 Security Features

### **1. XSS Protection**
```
✅ Tokens in HTTP-only cookies (JavaScript can't access)
✅ No sensitive data in localStorage
✅ Content Security Policy headers
```

### **2. CSRF Protection**
```
✅ SameSite cookie attribute
✅ Origin validation on backend
✅ Credentials mode: 'include'
```

### **3. Token Security**
```
✅ Short-lived access tokens (15 min)
✅ Refresh token rotation
✅ Automatic token refresh
✅ Secure token storage (HTTP-only)
```

### **4. Role-Based Access**
```
✅ Backend validates ADMIN role
✅ Frontend checks role in Context
✅ Middleware blocks non-authenticated requests
```

### **5. Session Management**
```
✅ Automatic session refresh
✅ Graceful session expiry handling
✅ Logout clears all state
✅ Multi-tab sync (via cookies)
```

---

## 📁 File Structure

```
questandgames_adminPannel/
├── app/
│   ├── layout.tsx                    # Root layout with AuthProvider
│   ├── page.tsx                      # Login page (root)
│   ├── admin/
│   │   ├── page.tsx                  # Admin login wrapper
│   │   └── adminLoginClient.tsx      # Login UI & OAuth handling
│   └── admin-dashboard/
│       ├── page.tsx                  # Dashboard wrapper
│       └── AdminDashboardClient.tsx  # Dashboard UI
│
├── components/
│   ├── auth/
│   │   └── protected-route.tsx       # Route protection component
│   └── layout/
│       ├── top-header.tsx            # Header with logout button
│       ├── sidebar.tsx               # Navigation sidebar
│       └── admin-layout.tsx          # Layout wrapper
│
├── contexts/
│   ├── auth-context.tsx              # Auth state management
│   └── index.ts                      # Context exports
│
├── lib/
│   ├── admin-auth.ts                 # Auth utility functions
│   ├── api-helper.ts                 # API wrapper with auto-retry
│   ├── local-storage.ts              # localStorage utilities
│   └── env-config.ts                 # Environment configuration
│
└── middleware.ts                     # Next.js middleware (route protection)
```

---

## 🎯 Key Components

### **1. AuthProvider** (`contexts/auth-context.tsx`)

**Purpose:** Centralized authentication state management

**Responsibilities:**
- Check auth on app mount (once per session)
- Store user data in memory
- Provide auth state to all components
- Handle login/logout actions

**API:**
```typescript
const {
  user,              // { email, role } or null
  isAuthenticated,   // boolean
  isLoading,         // boolean
  login,             // (user) => void
  logout,            // () => void
  refreshAuth        // () => Promise<void>
} = useAuth()
```

---

### **2. ProtectedRoute** (`components/auth/protected-route.tsx`)

**Purpose:** Guard components from unauthenticated access

**Behavior:**
- Shows loading spinner while checking auth
- Redirects to `/` if not authenticated
- Renders children if authenticated
- Allows public routes (`/`, `/admin`)

**Usage:**
```typescript
<ProtectedRoute>
  <YourProtectedPage />
</ProtectedRoute>
```

---

### **3. Middleware** (`middleware.ts`)

**Purpose:** Server-side route protection

**Behavior:**
- Runs before page loads
- Checks for cookie presence
- Redirects to `/` if no cookies
- Allows public routes (`/`, `/admin`)
- Adds security headers

**Protected Routes:**
- All routes except: `/`, `/admin`, `/_next/*`, `/api/*`, static files

---

### **4. API Helper** (`lib/api-helper.ts`)

**Purpose:** Centralized API request handling

**Features:**
- Automatic cookie inclusion
- 401 error handling
- Token refresh on expiry
- Request retry logic
- Payload encryption support
- Error handling

**Usage:**
```typescript
import { apiGet, apiPost } from '@/lib/api-helper'

// GET request
const data = await apiGet('/games')

// POST request
const result = await apiPost('/games', { name: 'New Game' })
```

---

## 🚀 Usage Examples

### **1. Access Auth State in Component**

```typescript
import { useAuth } from '@/contexts/auth-context'

export default function MyComponent() {
  const { user, isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (!isAuthenticated) {
    return <div>Please login</div>
  }

  return (
    <div>
      <h1>Welcome, {user?.email}!</h1>
      <p>Role: {user?.role}</p>
    </div>
  )
}
```

---

### **2. Logout from Any Component**

```typescript
import { useAuth } from '@/contexts/auth-context'

export default function LogoutButton() {
  const { logout } = useAuth()

  return (
    <button onClick={logout}>
      Logout
    </button>
  )
}
```

---

### **3. Make Authenticated API Call**

```typescript
import { apiGet } from '@/lib/api-helper'

export default function GamesPage() {
  const [games, setGames] = useState([])

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const data = await apiGet('/games')
        setGames(data)
      } catch (error) {
        // 401 errors handled automatically
        // User redirected to login if needed
        console.error('Failed to fetch games:', error)
      }
    }
    
    fetchGames()
  }, [])

  return <div>{/* Render games */}</div>
}
```

---

### **4. Protect a New Page**

```typescript
// app/my-new-page/page.tsx
import AdminLayout from '@/components/layout/admin-layout'

export default function MyNewPage() {
  // No need to check auth manually!
  // ProtectedRoute in layout.tsx handles it
  
  return (
    <AdminLayout>
      <div>
        <h1>My Protected Page</h1>
        {/* Your content */}
      </div>
    </AdminLayout>
  )
}
```

**That's it!** The page is automatically protected by:
1. Middleware (checks cookies)
2. AuthProvider (verifies with backend)
3. ProtectedRoute (guards component)

---

## 🐛 Troubleshooting

### **Issue: "useAuth must be used within an AuthProvider"**

**Cause:** Component is not wrapped by AuthProvider

**Solution:** Make sure component is inside `<AuthProvider>` in `app/layout.tsx`

---

### **Issue: Infinite redirect loop**

**Cause:** Public routes not excluded in ProtectedRoute or middleware

**Solution:** Check that `/` and `/admin` are in public routes list

---

### **Issue: 401 errors on every request**

**Cause:** Cookies not being sent with requests

**Solution:** Ensure `credentials: 'include'` in fetch options

---

### **Issue: Auth state not updating**

**Cause:** Context not refreshing after login/logout

**Solution:** Call `refreshAuth()` or ensure login updates Context

---

### **Issue: Session expires too quickly**

**Cause:** accessToken lifetime too short

**Solution:** Backend should refresh token automatically (already implemented)

---

## 📊 Performance Considerations

### **Optimizations:**

1. **Single Auth Check**
   - Auth verified once on app load
   - Subsequent navigations use cached Context
   - No repeated `/check-auth` calls

2. **localStorage Hint**
   - Skip API call if user is logged out
   - Faster for logged-out users
   - Minimal storage footprint

3. **Automatic Token Refresh**
   - Transparent to user
   - No login interruptions
   - Seamless session extension

4. **Middleware Pre-check**
   - Server-side cookie validation
   - Blocks requests before page load
   - Reduces unnecessary renders

---

## 🔄 Migration Guide

### **From Old Auth System:**

If migrating from a different auth system:

1. **Remove old auth checks:**
```typescript
// ❌ Old way
useEffect(() => {
  const checkAuth = async () => {
    const session = await checkAdminSession()
    if (!session) router.push('/admin')
  }
  checkAuth()
}, [])

// ✅ New way (automatic)
const { isAuthenticated } = useAuth()
// That's it! No manual checks needed
```

2. **Update API calls:**
```typescript
// ❌ Old way
fetch('/api/games', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})

// ✅ New way
import { apiGet } from '@/lib/api-helper'
await apiGet('/games')
// Cookies sent automatically
```

3. **Update logout:**
```typescript
// ❌ Old way
localStorage.clear()
router.push('/login')

// ✅ New way
const { logout } = useAuth()
logout()
// Handles everything automatically
```

---

## 📚 Related Documentation

- [Auth Context Usage Guide](../AUTH_CONTEXT_USAGE.md)
- [localStorage Cleanup Summary](../LOCALSTORAGE_CLEANUP.md)
- [API Helper Documentation](../lib/api-helper.ts)

---

## 🎯 Summary

**Your authentication system is:**

✅ **Secure** - HTTP-only cookies, XSS protection, CSRF protection  
✅ **Performant** - Single auth check, localStorage hint, auto-refresh  
✅ **User-friendly** - Seamless session management, auto-retry  
✅ **Maintainable** - Centralized state, clear separation of concerns  
✅ **Production-ready** - Industry-standard patterns, comprehensive error handling

**Key Principle:**
```
HTTP-only Cookies = Real Security
React Context = UI State
localStorage = Performance Hint
Backend Validation = Final Authority
```

---

**Last Updated:** 2026-01-31  
**Version:** 1.0.0
