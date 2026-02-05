# Quest and Games Admin Panel

A Next.js admin panel application built with TypeScript, Tailwind CSS, and Radix UI components.

## Getting Started

First, install the dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible component primitives
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Sonner** - Toast notifications
- **Next Themes** - Theme management

## Project Structure

```
├── app/              # Next.js app directory
├── components/       # React components
├── lib/             # Utility functions
└── public/          # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## App Pages

- `/` – Admin login page (Google OAuth)
- `/admin-dashboard` – Dashboard overview with analytics
- `/all-users` – User management
- `/games` – Games management with boost controls
- `/quests` – Quest management
- `/quest-approvals` – Quest approval workflow
- `/quest-verifications` – Quest verification
- `/partners` – Partner management
- `/promos` – Promo code management
- `/notifications` – Notification management

## 📚 Documentation

Comprehensive documentation is available in the [`docs/`](./docs/) folder:

### **Next.js Routing**
- **[Next.js Routing Guide](./docs/NEXTJS_ROUTING.md)** - Complete guide to App Router routing
  - Static, dynamic, and catch-all routes
  - Route groups and nested routes
  - Visual diagrams and examples

### **Authentication Documentation** (`docs/auth/`)
- **[Authentication Flow](./docs/auth/AUTH_FLOW.md)** - Complete auth system documentation
- **[Quick Reference](./docs/auth/AUTH_QUICK_REFERENCE.md)** - Quick code snippets and API reference
- **[Auth Context Usage](./docs/auth/AUTH_CONTEXT_USAGE.md)** - How to use the auth context
- **[Auth Diagrams](./docs/auth/AUTH_DIAGRAMS.md)** - Visual flow diagrams
- **[localStorage Cleanup](./docs/auth/LOCALSTORAGE_CLEANUP.md)** - Storage strategy

## 🔐 Authentication

This admin panel uses a secure multi-layer authentication system:

- **HTTP-only Cookies** - Real authentication (XSS protection)
- **React Context** - UI state management
- **Next.js Middleware** - Server-side route protection
- **Automatic Token Refresh** - Seamless session management

See [docs/auth/AUTH_FLOW.md](./docs/auth/AUTH_FLOW.md) for complete details.

