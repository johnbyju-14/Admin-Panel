# Authentication Documentation

Complete documentation for the Quest and Games Admin Panel authentication system.

---

## 📚 Documentation Files

### **[AUTH_FLOW.md](./AUTH_FLOW.md)** - Main Documentation ⭐
Complete authentication flow documentation covering:
- 🏗️ Architecture overview
- 🔄 Login/logout flows
- 📄 Page load flow
- 🔄 API call flow with token refresh
- ⏰ Session expiry handling
- 🔐 Security features
- 📁 File structure
- 🎯 Key components
- 🚀 Usage examples
- 🐛 Troubleshooting guide

**Start here for comprehensive understanding!**

---

### **[AUTH_QUICK_REFERENCE.md](./AUTH_QUICK_REFERENCE.md)** - Quick Reference
Quick lookup guide for developers:
- ⚡ Common code snippets
- 📊 Auth state API
- 🔐 Storage locations
- 🛡️ Protection layers
- 🔄 Common flows
- 🐛 Quick fixes

**Use this for quick lookups during development!**

---

### **[AUTH_CONTEXT_USAGE.md](./AUTH_CONTEXT_USAGE.md)** - Usage Guide
Practical guide for using the auth system:
- 💡 How to use `useAuth()` hook
- 📝 Component examples
- 🎯 Best practices
- ⚠️ Common mistakes
- 🔄 Migration guide

**Reference this when implementing auth in components!**

---

### **[AUTH_DIAGRAMS.md](./AUTH_DIAGRAMS.md)** - Visual Diagrams
Visual representations of the auth system:
- 🏗️ System architecture
- 🔄 Login flow diagram
- 📄 Page load flow
- 🔄 API call with refresh
- 🚪 Logout flow
- ⏰ Session expiry flow
- 🔒 Security layers
- 📊 Data flow

**Great for visual learners and presentations!**

---

### **[LOCALSTORAGE_CLEANUP.md](./LOCALSTORAGE_CLEANUP.md)** - Storage Strategy
Documentation of localStorage cleanup:
- 🗑️ What was removed and why
- ✅ Current storage strategy
- 🔐 Security notes
- 📊 Before/after comparison
- 🎯 Benefits

**Understand the minimal storage approach!**

---

## 🚀 Quick Start

### **For New Developers:**
1. Read [AUTH_FLOW.md](./AUTH_FLOW.md) - Understand the system
2. Check [AUTH_DIAGRAMS.md](./AUTH_DIAGRAMS.md) - Visualize the flows
3. Use [AUTH_QUICK_REFERENCE.md](./AUTH_QUICK_REFERENCE.md) - Quick lookups

### **For Implementation:**
1. Reference [AUTH_CONTEXT_USAGE.md](./AUTH_CONTEXT_USAGE.md) - Code examples
2. Use [AUTH_QUICK_REFERENCE.md](./AUTH_QUICK_REFERENCE.md) - Common patterns

### **For Troubleshooting:**
1. Check [AUTH_FLOW.md](./AUTH_FLOW.md) - Troubleshooting section
2. Review [AUTH_QUICK_REFERENCE.md](./AUTH_QUICK_REFERENCE.md) - Quick fixes

---

## 🏗️ System Overview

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

## 🔐 Key Principles

### **Security First**
- ✅ HTTP-only cookies for tokens (XSS protection)
- ✅ Backend validates every request
- ✅ Multi-layer protection
- ✅ Automatic token refresh

### **User Experience**
- ✅ Seamless session management
- ✅ Automatic error handling
- ✅ Fast page loads
- ✅ Minimal API calls

### **Developer Experience**
- ✅ Simple API (`useAuth()` hook)
- ✅ Automatic route protection
- ✅ Clear documentation
- ✅ Easy to maintain

---

## 📊 Storage Strategy

| Data | Location | Purpose |
|------|----------|---------|
| `accessToken` | HTTP-only Cookie | Real authentication |
| `refreshToken` | HTTP-only Cookie | Token refresh |
| `user` | React Context | UI state (memory) |
| `admin_is_authenticated` | localStorage | Performance hint |

---

## 🔄 Common Workflows

### **Login**
```
Google OAuth → Backend sets cookies → Context updates → Redirect
```

### **Page Load**
```
Middleware checks → Context verifies → Route guards → Page renders
```

### **API Call**
```
Request → Backend validates → If 401: refresh → Retry → Success
```

### **Logout**
```
Backend clears cookies → Context clears → localStorage clears → Redirect
```

---

## 🐛 Troubleshooting

| Issue | Documentation |
|-------|--------------|
| Understanding flows | [AUTH_FLOW.md](./AUTH_FLOW.md) |
| Quick fixes | [AUTH_QUICK_REFERENCE.md](./AUTH_QUICK_REFERENCE.md) |
| Implementation help | [AUTH_CONTEXT_USAGE.md](./AUTH_CONTEXT_USAGE.md) |
| Visual understanding | [AUTH_DIAGRAMS.md](./AUTH_DIAGRAMS.md) |

---

## 📝 Documentation Index

```
docs/auth/
├── README.md                    # This file (overview)
├── AUTH_FLOW.md                 # Complete auth flow (main doc)
├── AUTH_QUICK_REFERENCE.md      # Quick reference guide
├── AUTH_CONTEXT_USAGE.md        # Usage examples
├── AUTH_DIAGRAMS.md             # Visual diagrams
└── LOCALSTORAGE_CLEANUP.md      # Storage strategy
```

---

## 🎯 Next Steps

1. **Understand the system**: Read [AUTH_FLOW.md](./AUTH_FLOW.md)
2. **See it visually**: Check [AUTH_DIAGRAMS.md](./AUTH_DIAGRAMS.md)
3. **Start coding**: Use [AUTH_CONTEXT_USAGE.md](./AUTH_CONTEXT_USAGE.md)
4. **Quick lookups**: Bookmark [AUTH_QUICK_REFERENCE.md](./AUTH_QUICK_REFERENCE.md)

---

**Happy coding!** 🚀
