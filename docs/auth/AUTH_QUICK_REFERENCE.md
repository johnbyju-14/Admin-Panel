# Authentication Quick Reference

## 🚀 Quick Start

### Check if User is Authenticated
```typescript
import { useAuth } from '@/contexts/auth-context'

const { isAuthenticated, user, isLoading } = useAuth()
```

### Logout User
```typescript
import { useAuth } from '@/contexts/auth-context'

const { logout } = useAuth()
logout() // Clears everything and redirects to login
```

### Make API Call
```typescript
import { apiGet, apiPost } from '@/lib/api-helper'

// GET
const data = await apiGet('/games')

// POST
const result = await apiPost('/games', { name: 'Game' })
```

---

## 📊 Auth State

| Property | Type | Description |
|----------|------|-------------|
| `user` | `{ email, role }` or `null` | Current user object |
| `isAuthenticated` | `boolean` | True if user is logged in |
| `isLoading` | `boolean` | True while checking auth |
| `login(user)` | `function` | Set user as authenticated |
| `logout()` | `function` | Clear auth and redirect |
| `refreshAuth()` | `function` | Re-check with backend |

---

## 🔐 Storage Locations

| Data | Stored In | Purpose |
|------|-----------|---------|
| `accessToken` | HTTP-only Cookie | Real authentication |
| `refreshToken` | HTTP-only Cookie | Token refresh |
| `user` | React Context | UI state (memory) |
| `admin_is_authenticated` | localStorage | Performance hint |

---

## 🛡️ Protection Layers

```
1. Middleware → Checks cookies exist
2. AuthContext → Verifies with backend
3. ProtectedRoute → Guards components
4. API Calls → Backend validates
5. 401 Handler → Auto refresh/redirect
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `middleware.ts` | Server-side route protection |
| `contexts/auth-context.tsx` | Auth state management |
| `components/auth/protected-route.tsx` | Component guards |
| `lib/admin-auth.ts` | Auth utilities |
| `lib/api-helper.ts` | API wrapper with auto-retry |

---

## 🔄 Common Flows

### Login
```
Google OAuth → Backend sets cookies → Frontend updates Context → Redirect to dashboard
```

### Page Load
```
Middleware checks cookies → AuthContext verifies → ProtectedRoute guards → Page renders
```

### API Call
```
Send request → Backend validates → If 401: refresh token → Retry → If fail: redirect
```

### Logout
```
Call backend → Clear cookies → Clear Context → Clear localStorage → Redirect to login
```

---

## ⚡ Token Lifetimes

- **accessToken**: 15 minutes
- **refreshToken**: 7 days
- **Auto-refresh**: Transparent to user

---

## 🐛 Quick Fixes

### "useAuth must be used within AuthProvider"
→ Component not inside `<AuthProvider>` in layout

### Infinite redirect loop
→ Check public routes in middleware/ProtectedRoute

### 401 on every request
→ Ensure `credentials: 'include'` in API calls

### Session expires immediately
→ Check backend token expiry settings

---

## 📚 Full Documentation

See [AUTH_FLOW.md](./AUTH_FLOW.md) for complete details.
