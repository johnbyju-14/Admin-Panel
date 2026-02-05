# Admin Panel Documentation

Welcome to the Quest and Games Admin Panel documentation!

---

## 📚 Documentation Index

### **Next.js Routing**
- **[NEXTJS_ROUTING.md](./NEXTJS_ROUTING.md)** - Complete routing guide
  - Static routes
  - Dynamic routes
  - Catch-all routes
  - Route groups
  - Real-world examples with diagrams

### **Games** (`games/`)
- **[GAME_EDIT_FLOW.md](./games/GAME_EDIT_FLOW.md)** - Game Edit button flow
  - Edit button → form open → API update → list refresh
  - Step-by-step flowcharts and diagrams

### **Authentication** (`auth/`)
- **[AUTH_FLOW.md](./auth/AUTH_FLOW.md)** - Complete authentication flow documentation
  - Architecture overview
  - Login/logout flows
  - Session management
  - Security features
  - Troubleshooting guide

- **[AUTH_QUICK_REFERENCE.md](./auth/AUTH_QUICK_REFERENCE.md)** - Quick reference guide
  - Common code snippets
  - API reference
  - Quick fixes

- **[AUTH_CONTEXT_USAGE.md](./auth/AUTH_CONTEXT_USAGE.md)** - Auth Context usage guide
  - How to use useAuth hook
  - Component examples
  - Best practices

- **[AUTH_DIAGRAMS.md](./auth/AUTH_DIAGRAMS.md)** - Visual flow diagrams
  - System architecture
  - Login/logout flows
  - API call flows
  - Security layers

- **[LOCALSTORAGE_CLEANUP.md](./auth/LOCALSTORAGE_CLEANUP.md)** - localStorage cleanup summary
  - What was removed
  - Why it was removed
  - Current storage strategy

---

## 🚀 Quick Start

### 1. **Check Authentication**
```typescript
import { useAuth } from '@/contexts/auth-context'

const { isAuthenticated, user } = useAuth()
```

### 2. **Make API Call**
```typescript
import { apiGet } from '@/lib/api-helper'

const data = await apiGet('/games')
```

### 3. **Protect a Page**
```typescript
// Pages are automatically protected!
// Just use AdminLayout
import AdminLayout from '@/components/layout/admin-layout'

export default function MyPage() {
  return (
    <AdminLayout>
      <div>Protected content</div>
    </AdminLayout>
  )
}
```

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────┐
│         Authentication Layers            │
├─────────────────────────────────────────┤
│ 1. HTTP-only Cookies (Real Security)    │
│ 2. Next.js Middleware (Route Protection)│
│ 3. React Context (State Management)     │
│ 4. Protected Routes (Component Guards)  │
│ 5. API Validation (Backend Checks)      │
│ 6. 401 Handler (Auto Refresh)           │
└─────────────────────────────────────────┘
```

---

## 🔐 Security Features

✅ **XSS Protection** - HTTP-only cookies  
✅ **CSRF Protection** - SameSite cookies  
✅ **Token Security** - Short-lived tokens  
✅ **Role-Based Access** - ADMIN validation  
✅ **Session Management** - Auto-refresh  

---

## 📁 Project Structure

```
questandgames_adminPannel/
├── app/                    # Next.js pages
├── components/             # React components
├── contexts/               # React contexts
├── lib/                    # Utilities
├── middleware.ts           # Route protection
└── docs/                   # Documentation (you are here!)
```

---

## 🎯 Key Concepts

### **HTTP-only Cookies**
- Real authentication mechanism
- Cannot be accessed by JavaScript
- Automatically sent with requests
- Set by backend, validated by backend

### **React Context**
- UI state management
- Stored in memory only
- Fast access from any component
- Single source of truth

### **localStorage**
- Performance optimization only
- NOT used for security
- Just a hint to skip API calls
- Cleared on logout

---

## 🔄 Common Workflows

### **Login Flow**
```
User clicks login → OAuth with Google → Backend sets cookies → 
Frontend updates Context → Redirect to dashboard
```

### **API Call Flow**
```
Make request → Backend validates → If 401: refresh token → 
Retry request → If fail: redirect to login
```

### **Logout Flow**
```
User clicks logout → Call backend → Clear cookies → 
Clear Context → Clear localStorage → Redirect to login
```

---

## 📖 Additional Resources

### **External Documentation**
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [React Context](https://react.dev/reference/react/useContext)
- [HTTP-only Cookies](https://owasp.org/www-community/HttpOnly)

### **Related Files**
- `middleware.ts` - Route protection
- `contexts/auth-context.tsx` - Auth state
- `lib/api-helper.ts` - API wrapper
- `lib/admin-auth.ts` - Auth utilities

---

## 🐛 Troubleshooting

Common issues and solutions:

| Issue | Solution |
|-------|----------|
| Can't access auth state | Wrap component in AuthProvider |
| Infinite redirects | Check public routes configuration |
| 401 errors | Ensure credentials: 'include' |
| Session expires | Check token refresh logic |

See [AUTH_FLOW.md](./auth/AUTH_FLOW.md) for detailed troubleshooting.

---

## 🤝 Contributing

When adding new features:

1. **Protected Routes** - Automatically protected by middleware + AuthProvider
2. **API Calls** - Use `apiGet`, `apiPost` from `lib/api-helper.ts`
3. **Auth State** - Access via `useAuth()` hook
4. **Documentation** - Update relevant docs

---

## 📝 Version History

- **v1.0.0** (2026-01-31) - Initial documentation
  - Complete auth flow documentation
  - Quick reference guide
  - Auth context usage guide
  - localStorage cleanup summary

---

## 📧 Support

For questions or issues:
1. Check [AUTH_FLOW.md](./AUTH_FLOW.md) troubleshooting section
2. Review [AUTH_QUICK_REFERENCE.md](./AUTH_QUICK_REFERENCE.md)
3. Check related documentation files

---

**Happy Coding!** 🚀
