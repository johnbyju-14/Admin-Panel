# Auth Context Usage Guide

## Overview

The admin panel now uses **React Context** for authentication state management. This provides:

- ✅ **Single auth check** on app load (not on every page)
- ✅ **Instant page navigation** (no API calls)
- ✅ **Centralized auth state** accessible from any component
- ✅ **Automatic 401 handling** with token refresh

---

## Architecture

```
App loads
    ↓
AuthProvider checks auth ONCE → Stores in context
    ↓
All pages read from context (instant, no API)
    ↓
API calls happen → Backend validates
    ↓
If 401 → Auto refresh token → Retry
    ↓
If refresh fails → Redirect to login
```

---

## How to Use Auth Context

### 1. Access Auth State in Any Component

```tsx
import { useAuth } from "@/contexts/auth-context"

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

### 2. Logout from Any Component

```tsx
import { useAuth } from "@/contexts/auth-context"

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

### 3. Refresh Auth State

```tsx
import { useAuth } from "@/contexts/auth-context"

export default function RefreshButton() {
  const { refreshAuth } = useAuth()

  const handleRefresh = async () => {
    await refreshAuth()
    console.log("Auth state refreshed!")
  }

  return (
    <button onClick={handleRefresh}>
      Refresh Session
    </button>
  )
}
```

---

## Auth Context API

### Properties

| Property | Type | Description |
|----------|------|-------------|
| `user` | `User \| null` | Current user object with email and role |
| `isLoading` | `boolean` | True while checking authentication |
| `isAuthenticated` | `boolean` | True if user is authenticated |

### Methods

| Method | Parameters | Description |
|--------|-----------|-------------|
| `login(user)` | `User` | Set user as authenticated |
| `logout()` | - | Clear auth and redirect to login |
| `refreshAuth()` | - | Re-check auth with backend |

---

## How It Works

### 1. App Initialization

```tsx
// app/layout.tsx
<AuthProvider>
  <ProtectedRoute>
    {children}
  </ProtectedRoute>
</AuthProvider>
```

- `AuthProvider` wraps entire app
- Checks auth ONCE on mount
- Stores result in React Context

### 2. Route Protection

```tsx
// components/auth/protected-route.tsx
- Public routes (/, /admin) → Always accessible
- Protected routes → Check context
  - If authenticated → Show page
  - If not authenticated → Redirect to login
```

### 3. API Calls

```tsx
// lib/api-helper.ts
- Every API call includes cookies automatically
- If 401 → Try to refresh token
- If refresh succeeds → Retry request
- If refresh fails → Redirect to login
```

---

## Benefits

### Before (Without Context)

```
User visits /games → No auth check
User visits /quests → No auth check
User visits /users → No auth check

Each page fetches data → Backend validates
If expired → 401 → Redirect

= Multiple 401 errors, bad UX
```

### After (With Context)

```
App loads → Check auth ONCE → Store in context

User visits /games → Read context (instant)
User visits /quests → Read context (instant)
User visits /users → Read context (instant)

If session expires → API returns 401 → Auto refresh → Redirect if needed

= Single auth check, smooth UX
```

---

## Example: Showing User Info

```tsx
// components/user-profile.tsx
import { useAuth } from "@/contexts/auth-context"

export default function UserProfile() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) return null

  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
        {user?.email?.[0]?.toUpperCase()}
      </div>
      <div>
        <p className="text-sm font-medium">{user?.email}</p>
        <p className="text-xs text-gray-500">{user?.role}</p>
      </div>
    </div>
  )
}
```

---

## Important Notes

1. **No need to check auth on every page** - Context handles it
2. **Pages load instantly** - No waiting for auth check
3. **401 errors handled automatically** - Token refresh built-in
4. **Logout from anywhere** - Just call `logout()` from context
5. **User info available everywhere** - Access via `useAuth()`

---

## Migration from Old Approach

### Old Way (Manual checks)

```tsx
// ❌ Old approach
useEffect(() => {
  const checkAuth = async () => {
    const session = await checkAdminSession()
    if (!session) {
      router.push('/admin')
    }
  }
  checkAuth()
}, [])
```

### New Way (Context)

```tsx
// ✅ New approach
const { isAuthenticated } = useAuth()
// That's it! No manual checks needed
```

---

## Troubleshooting

### Issue: "useAuth must be used within an AuthProvider"

**Solution:** Make sure component is inside `<AuthProvider>` in layout.tsx

### Issue: Auth state not updating

**Solution:** Call `refreshAuth()` to manually refresh from backend

### Issue: Infinite redirect loop

**Solution:** Check that public routes (/, /admin) are excluded in ProtectedRoute

---

## Summary

✅ Auth checked **once** on app load
✅ State stored in **React Context**
✅ All pages read from **context** (instant)
✅ API calls have **automatic 401 handling**
✅ Token refresh **built-in**
✅ Clean, modern, efficient approach
