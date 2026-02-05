# Next.js App Router - Routing Guide

Complete guide to routing in Next.js 13+ App Router with examples and diagrams.

---

## 📚 Table of Contents

1. [Static Routes](#static-routes)
2. [Dynamic Routes](#dynamic-routes)
3. [Catch-all Routes](#catch-all-routes)
4. [Route Groups](#route-groups)
5. [Parallel Routes](#parallel-routes)

---

## 🎯 Static Routes

### **Concept**
Fixed routes that don't change.

### **Folder Structure**
```
app/
├── page.tsx                    → /
├── games/
│   └── page.tsx                → /games
├── promos/
│   └── page.tsx                → /promos
└── quests/
    └── page.tsx                → /quests
```

### **Diagram**
```
URL Request          Folder Structure          Component
─────────────────────────────────────────────────────────
/                →   app/page.tsx          →  HomePage
/games           →   app/games/page.tsx   →  GamesPage
/promos          →   app/promos/page.tsx  →  PromosPage
```

### **Example**
```typescript
// app/games/page.tsx
export default function GamesPage() {
  return <h1>Games Page</h1>
}
```

**✅ Use when:** You have fixed, known routes

---

## 🔄 Dynamic Routes

### **Concept**
Routes with variable segments (like IDs, slugs, categories).

### **Folder Structure**
```
app/
└── games/
    ├── page.tsx                          → /games
    └── [gameId]/
        └── page.tsx                      → /games/123
                                          → /games/456
                                          → /games/racing
```

### **Diagram**
```
URL Request              Folder Structure                  Params
────────────────────────────────────────────────────────────────────
/games/123          →   app/games/[gameId]/page.tsx   →  { gameId: "123" }
/games/456          →   app/games/[gameId]/page.tsx   →  { gameId: "456" }
/games/racing       →   app/games/[gameId]/page.tsx   →  { gameId: "racing" }
```

### **Visual Flow**
```
┌─────────────────────────────────────────────────────────────┐
│  User visits: /games/racing                                 │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Next.js matches: app/games/[gameId]/page.tsx               │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Extracts param: gameId = "racing"                          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Passes to component: { params: { gameId: "racing" } }      │
└─────────────────────────────────────────────────────────────┘
```

### **Example**
```typescript
// app/games/[gameId]/page.tsx
import { use } from "react"

interface PageProps {
  params: Promise<{
    gameId: string
  }>
}

export default function GameDetailPage({ params }: PageProps) {
  const { gameId } = use(params)
  
  return (
    <div>
      <h1>Game ID: {gameId}</h1>
      {/* Fetch game data using gameId */}
    </div>
  )
}
```

**✅ Use when:** You have variable segments (IDs, slugs)

---

## 🌲 Nested Dynamic Routes

### **Folder Structure**
```
app/
└── games/
    ├── page.tsx                                    → /games
    └── [category]/
        ├── page.tsx                                → /games/racing
        └── [gameId]/
            └── page.tsx                            → /games/racing/123
```

### **Diagram**
```
URL Request                   Folder Structure                        Params
──────────────────────────────────────────────────────────────────────────────────
/games                   →    app/games/page.tsx                  →  {}
/games/racing            →    app/games/[category]/page.tsx       →  { category: "racing" }
/games/racing/123        →    app/games/[category]/[gameId]/...   →  { category: "racing", gameId: "123" }
```

### **Visual Flow**
```
┌─────────────────────────────────────────────────────────────┐
│  User visits: /games/racing/123                             │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Next.js matches: app/games/[category]/[gameId]/page.tsx    │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Extracts params:                                           │
│  - category = "racing"                                      │
│  - gameId = "123"                                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Passes to component:                                       │
│  { params: { category: "racing", gameId: "123" } }          │
└─────────────────────────────────────────────────────────────┘
```

### **Example**
```typescript
// app/games/[category]/[gameId]/page.tsx
import { use } from "react"

interface PageProps {
  params: Promise<{
    category: string
    gameId: string
  }>
}

export default function GamePage({ params }: PageProps) {
  const { category, gameId } = use(params)
  
  return (
    <div>
      <h1>Category: {category}</h1>
      <h2>Game ID: {gameId}</h2>
    </div>
  )
}
```

---

## 🎪 Catch-all Routes

### **Concept**
Match multiple segments at any depth.

### **Folder Structure**
```
app/
└── docs/
    ├── page.tsx                        → /docs
    └── [...slug]/
        └── page.tsx                    → /docs/getting-started
                                        → /docs/api/auth
                                        → /docs/api/auth/login
```

### **Diagram**
```
URL Request                    Folder Structure                 Params
────────────────────────────────────────────────────────────────────────────────
/docs                     →    app/docs/page.tsx           →  {}
/docs/intro               →    app/docs/[...slug]/...      →  { slug: ["intro"] }
/docs/api/auth            →    app/docs/[...slug]/...      →  { slug: ["api", "auth"] }
/docs/api/auth/login      →    app/docs/[...slug]/...      →  { slug: ["api", "auth", "login"] }
```

### **Visual Flow**
```
┌─────────────────────────────────────────────────────────────┐
│  User visits: /docs/api/auth/login                          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Next.js matches: app/docs/[...slug]/page.tsx               │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Extracts params:                                           │
│  slug = ["api", "auth", "login"]                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Passes to component:                                       │
│  { params: { slug: ["api", "auth", "login"] } }             │
└─────────────────────────────────────────────────────────────┘
```

### **Example**
```typescript
// app/docs/[...slug]/page.tsx
import { use } from "react"

interface PageProps {
  params: Promise<{
    slug: string[]
  }>
}

export default function DocsPage({ params }: PageProps) {
  const { slug } = use(params)
  
  // slug is an array: ["api", "auth", "login"]
  const path = slug.join('/')
  
  return (
    <div>
      <h1>Documentation</h1>
      <p>Path: /{path}</p>
    </div>
  )
}
```

### **Optional Catch-all: `[[...slug]]`**
```
app/
└── docs/
    └── [[...slug]]/
        └── page.tsx                    → /docs (matches root too!)
                                        → /docs/intro
                                        → /docs/api/auth
```

---

## 🎨 Route Groups

### **Concept**
Organize routes without affecting URL structure.

### **Folder Structure**
```
app/
├── (admin)/                    # Group name (not in URL)
│   ├── games/
│   │   └── page.tsx            → /games (not /admin/games)
│   ├── promos/
│   │   └── page.tsx            → /promos
│   └── layout.tsx              # Shared layout for admin routes
└── (public)/
    ├── login/
    │   └── page.tsx            → /login (not /public/login)
    └── layout.tsx              # Shared layout for public routes
```

### **Diagram**
```
Folder Structure                      URL                Layout Used
──────────────────────────────────────────────────────────────────────────
app/(admin)/games/page.tsx       →    /games         →  (admin)/layout.tsx
app/(admin)/promos/page.tsx      →    /promos        →  (admin)/layout.tsx
app/(public)/login/page.tsx      →    /login         →  (public)/layout.tsx
```

### **Visual Flow**
```
┌─────────────────────────────────────────────────────────────┐
│  Folder: app/(admin)/games/page.tsx                         │
│  Parentheses () = Route Group (ignored in URL)              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  URL becomes: /games (not /admin/games)                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  Uses layout: app/(admin)/layout.tsx                        │
│  (Shared sidebar, header for all admin routes)              │
└─────────────────────────────────────────────────────────────┘
```

### **Example**
```typescript
// app/(admin)/layout.tsx
export default function AdminLayout({ children }) {
  return (
    <div>
      <AdminSidebar />
      <main>{children}</main>
    </div>
  )
}

// app/(public)/layout.tsx
export default function PublicLayout({ children }) {
  return (
    <div>
      <PublicHeader />
      <main>{children}</main>
    </div>
  )
}
```

**✅ Use when:** You want to organize routes with different layouts

---

## 📊 Route Comparison

| Type | Folder | URL | Use Case |
|------|--------|-----|----------|
| **Static** | `app/games/page.tsx` | `/games` | Fixed routes |
| **Dynamic** | `app/games/[id]/page.tsx` | `/games/123` | Variable segments |
| **Nested Dynamic** | `app/games/[cat]/[id]/page.tsx` | `/games/racing/123` | Multiple variables |
| **Catch-all** | `app/docs/[...slug]/page.tsx` | `/docs/a/b/c` | Any depth |
| **Optional Catch-all** | `app/docs/[[...slug]]/page.tsx` | `/docs` or `/docs/a/b` | Root + any depth |
| **Route Group** | `app/(admin)/games/page.tsx` | `/games` | Organization only |

---

## 🎯 Real-World Examples

### **Example 1: E-commerce**
```
app/
└── products/
    ├── page.tsx                              → /products (list)
    ├── [category]/
    │   ├── page.tsx                          → /products/electronics
    │   └── [productId]/
    │       └── page.tsx                      → /products/electronics/laptop-123
    └── search/
        └── page.tsx                          → /products/search
```

### **Example 2: Blog**
```
app/
└── blog/
    ├── page.tsx                              → /blog (list)
    ├── [slug]/
    │   └── page.tsx                          → /blog/my-first-post
    └── category/
        └── [category]/
            └── page.tsx                      → /blog/category/tech
```

### **Example 3: Admin Panel (Your Case)**
```
app/
├── (auth)/
│   └── login/
│       └── page.tsx                          → /login
└── (admin)/
    ├── games/
    │   ├── page.tsx                          → /games
    │   └── [gameId]/
    │       └── page.tsx                      → /games/123
    ├── quests/
    │   ├── page.tsx                          → /quests
    │   └── [questId]/
    │       └── page.tsx                      → /quests/456
    └── layout.tsx                            # Shared admin layout
```

---

## 🚀 Navigation Between Routes

### **Using Link (Client-side)**
```typescript
import Link from "next/link"

// Static route
<Link href="/games">Games</Link>

// Dynamic route
<Link href={`/games/${gameId}`}>View Game</Link>

// With query params
<Link href="/games?category=racing">Racing Games</Link>
```

### **Using Router (Programmatic)**
```typescript
import { useRouter } from "next/navigation"

const router = useRouter()

// Navigate
router.push('/games')
router.push(`/games/${gameId}`)

// Go back
router.back()

// Replace (no history)
router.replace('/games')
```

---

## 🎨 Complete Example: Games with Categories

### **Folder Structure**
```
app/
└── games/
    ├── page.tsx                              # /games
    ├── popular/
    │   ├── page.tsx                          # /games/popular
    │   └── [category]/
    │       ├── page.tsx                      # /games/popular/racing
    │       └── [gameId]/
    │           └── page.tsx                  # /games/popular/racing/123
    └── [gameId]/
        └── page.tsx                          # /games/456
```

### **URLs That Work**
```
/games                          → List all games
/games/popular                  → Popular games
/games/popular/racing           → Popular racing games
/games/popular/racing/123       → Specific racing game
/games/456                      → Any game by ID
```

### **Code Examples**

**`app/games/popular/[category]/page.tsx`**
```typescript
import { use } from "react"

interface PageProps {
  params: Promise<{ category: string }>
}

export default function CategoryPage({ params }: PageProps) {
  const { category } = use(params)
  
  return (
    <div>
      <h1>{category} Games</h1>
      {/* List games in this category */}
    </div>
  )
}
```

**`app/games/popular/[category]/[gameId]/page.tsx`**
```typescript
import { use } from "react"

interface PageProps {
  params: Promise<{
    category: string
    gameId: string
  }>
}

export default function GamePage({ params }: PageProps) {
  const { category, gameId } = use(params)
  
  return (
    <div>
      <p>Category: {category}</p>
      <h1>Game ID: {gameId}</h1>
      {/* Fetch and display game details */}
    </div>
  )
}
```

---

## 🔍 Debugging Routes

### **Check Current Route**
```typescript
import { usePathname } from "next/navigation"

export default function MyComponent() {
  const pathname = usePathname()
  console.log('Current path:', pathname)
  // /games/popular/racing
}
```

### **Check Params**
```typescript
import { useParams } from "next/navigation"

export default function MyComponent() {
  const params = useParams()
  console.log('Params:', params)
  // { category: "racing", gameId: "123" }
}
```

### **Check Search Params**
```typescript
import { useSearchParams } from "next/navigation"

export default function MyComponent() {
  const searchParams = useSearchParams()
  const category = searchParams.get('category')
  // ?category=racing → "racing"
}
```

---

## 📝 Best Practices

1. **Use Static Routes** when possible (better performance)
2. **Use Dynamic Routes** for variable content (IDs, slugs)
3. **Use Catch-all Routes** for flexible, deep structures
4. **Use Route Groups** to organize without affecting URLs
5. **Keep folder names lowercase** and use hyphens (kebab-case)
6. **Use meaningful param names** (`[gameId]` not `[id]`)

---

## 🎯 Summary

```
Static Route:          app/games/page.tsx              → /games
Dynamic Route:         app/games/[id]/page.tsx         → /games/123
Nested Dynamic:        app/games/[cat]/[id]/page.tsx   → /games/racing/123
Catch-all:            app/docs/[...slug]/page.tsx     → /docs/a/b/c
Optional Catch-all:   app/docs/[[...slug]]/page.tsx   → /docs or /docs/a
Route Group:          app/(admin)/games/page.tsx      → /games
```

---

**For more details, see:**
- [Next.js Routing Documentation](https://nextjs.org/docs/app/building-your-application/routing)
- [Dynamic Routes](https://nextjs.org/docs/app/building-your-application/routing/dynamic-routes)
- [Route Groups](https://nextjs.org/docs/app/building-your-application/routing/route-groups)
