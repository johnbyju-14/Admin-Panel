# Games Page – API and UI Flow

How the admin Games page works: APIs used, list/create/edit/boost flows, and where each piece lives.

---

## Scope

- **Games page** (`/games`): List all games, create new game, edit existing game, boost/unboost, delete (deactivate). Boosted games are shown in a preview block and via `GET /games/boosted`.
- **API layer**: [lib/quest-api.ts](questandgames_adminPannel/lib/quest-api.ts) – all game calls go through here. Backend: [QuestAndGames-BE](QuestAndGames-BE) `games` and `games/admin` controllers.

---

## Architecture

**To see the diagram:** open [games_page_architecture.html](games_page_architecture.html) in a browser (same folder as this doc). Or install the **Markdown Preview Mermaid Support** extension in Cursor and use Markdown Preview (`Cmd+Shift+V`).

```mermaid
flowchart LR
  subgraph gamesPage [Games Page]
    CreateGameForm[CreateGameForm]
    GamesListWithBoost[GamesListWithBoost]
    BoostedPreview[Boosted Preview]
  end
  subgraph apiLayer [API Layer]
    questApi[quest-api.ts]
  end
  CreateGameForm -->|create/update| questApi
  GamesListWithBoost -->|list/boost/delete/edit| questApi
  BoostedPreview -->|boosted list| questApi
  questApi --> apiHelper[api-helper]
```

---

## 1. API layer (admin panel)

All game APIs are in [lib/quest-api.ts](questandgames_adminPannel/lib/quest-api.ts). They use [lib/api-helper.ts](questandgames_adminPannel/lib/api-helper.ts) (cookies, 401 handling) except multipart uploads, which use `fetch` with `credentials: 'include'`.

| Admin UI function | HTTP | Backend path | Purpose |
|-------------------|------|--------------|---------|
| `getGames()` | GET | `/games` | List games for the table (currently public list; backend also has GET `/games/admin` for full admin list with meta). |
| `getBoostedGames()` | GET | `/games/boosted` | Boosted games for the preview block. |
| `createGame(data)` | POST | `/games/admin` | Create game (JSON). |
| `createGameWithFile(data, file)` | POST | `/games/admin` | Create game with thumbnail (multipart/form-data). |
| `updateGame(gameId, data)` | PUT | `/games/admin/:id` | Update game (JSON). |
| `updateGameWithFile(gameId, data, file?)` | PUT | `/games/admin/:id` | Update game, optional new thumbnail (multipart if file provided). |
| `getGameById(gameId)` | GET | `/games/admin/:id` | Single game (e.g. for detail). |
| `deleteGame(gameId)` | DELETE | `/games/admin/:id` | Soft delete (set `isActive = false`). |
| `boostGame(gameId, priority)` | PATCH | `/games/admin/:id/boost` | Set boost and priority (1–10). |
| `unboostGame(gameId)` | PATCH | `/games/admin/:id/unboost` | Remove boost. |

Types: `Game`, `CreateGameDto` in the same file. Responses use `success`, `data`, and for list endpoints `{ success, data: Game[] }`.

---

## 2. Backend routes (Games)

- **Public** ([QuestAndGames-BE/src/games/controllers/games.controller.ts](QuestAndGames-BE/src/games/controllers/games.controller.ts)): `@Controller('games')` → under `/api/games` (global prefix `api`).
  - `GET /api/games` – list active games (paginated).
  - `GET /api/games/boosted` – boosted games (used by admin “Boosted Games” preview).
- **Admin** ([QuestAndGames-BE/src/games/controllers/games-admin.controller.ts](QuestAndGames-BE/src/games/controllers/games-admin.controller.ts)): `@Controller('games/admin')` → under `/api/games/admin`, with `JwtAuthGuard` and `AdminGuard`.
  - `GET /api/games/admin` – list all games (including inactive), with `priority` and `isBoosted`.
  - `POST /api/games/admin` – create game (multipart/form-data for thumbnail).
  - `PUT /api/games/admin/:id` – update game (JSON or multipart).
  - `DELETE /api/games/admin/:id` – soft delete.
  - `PATCH /api/games/admin/:id/boost` – body `{ priority }`.
  - `PATCH /api/games/admin/:id/unboost` – no body.

---

## 3. Games page UI (how it’s rendered)

- **Page**: [app/games/page.tsx](questandgames_adminPannel/app/games/page.tsx)
  - Header: “Games Management”, short description.
  - **Boosted Games Preview**: calls `getBoostedGames()` on load and when `listRefreshTrigger` changes; shows count and list (name, mode, type, priority).
  - **Create New Game**: button toggles `showGameForm` and clears `editingGame`.
  - **Create/Edit form**: shown when `showGameForm || editingGame`. Renders `CreateGameForm` with `mode={editingGame ? 'edit' : 'create'}`, `gameId={editingGame?.id}`, `initialData={editingGame}`, and success/cancel callbacks.
  - **All Games**: `GamesListWithBoost` with `refreshToken={listRefreshTrigger}` and `onEdit={handleEdit}`.
  - Notes block at bottom (boost priority, slider, status).

- **List**: [components/games/games-list-with-boost.tsx](questandgames_adminPannel/components/games/games-list-with-boost.tsx)
  - Loads list with `getGames()` when `refreshToken` changes.
  - Table: name, mode, status, boost status, priority, actions (Boost / Unboost, Edit, Delete).
  - Boost: optional priority selector then `boostGame(id, priority)`; unboost: `unboostGame(id)`; priority slider on boosted rows calls `boostGame(id, newPriority)`.
  - Edit: `onEdit(game)` with full `Game` object.
  - Delete: `deleteGame(id)` then reload list.

- **Form**: [components/games/create-game-form.tsx](questandgames_adminPannel/components/games/create-game-form.tsx)
  - Props: `mode`, `gameId`, `initialData`, `onSuccess`, `onCancel`.
  - In edit mode, `useEffect` fills form from `initialData` and sets thumbnail preview from `initialData.image`.
  - Submit: create → `createGameWithFile(payload, thumbnailFile)`; edit → `updateGameWithFile(gameId, payload, thumbnailFile || undefined)`.
  - On success: toast, `onSuccess()`, and in create mode resets form and file.

---

## 4. Edit flow (short)

1. User clicks **Edit** on a row → `GamesListWithBoost` calls `onEdit(game)`.
2. Page `handleEdit(game)` sets `editingGame = game`, `showGameForm = true`.
3. Form section renders; `CreateGameForm` gets `mode="edit"`, `gameId=editingGame.id`, `initialData=editingGame` and pre-fills fields.
4. User changes fields and submits → `updateGameWithFile(gameId, payload, file?)` → backend `PUT /api/games/admin/:id`.
5. Page `handleEditSuccess()` runs: `setEditingGame(null)`, `setShowGameForm(false)`, `setListRefreshTrigger(t => t + 1)`, toast. Form hides and list reloads.

Detailed step-by-step and diagrams: [docs/games/GAME_EDIT_FLOW.md](questandgames_adminPannel/docs/games/GAME_EDIT_FLOW.md).

---

## 5. File and route summary

| Role | Path |
|------|------|
| Page | `app/games/page.tsx` – state, boosted preview, form visibility, list, handlers |
| List | `components/games/games-list-with-boost.tsx` – table, getGames, boost/unboost/delete, onEdit |
| Form | `components/games/create-game-form.tsx` – create/edit, createGameWithFile, updateGameWithFile |
| API | `lib/quest-api.ts` – getGames, getBoostedGames, createGame, createGameWithFile, updateGame, updateGameWithFile, deleteGame, boostGame, unboostGame |
| Backend list/create/update/delete/boost | `QuestAndGames-BE/src/games/controllers/games-admin.controller.ts` |
| Backend public list + boosted | `QuestAndGames-BE/src/games/controllers/games.controller.ts` |

---

## 6. Implementation notes

- List currently uses `getGames()` → `GET /games` (public active list). To show inactive games and full meta, the list could call a new wrapper around `GET /games/admin` and map to the same `Game[]` shape.
- Create/update with thumbnail: multipart request built in `quest-api.ts`, no `Content-Type` header (browser sets boundary); `credentials: 'include'` so cookies are sent.
- Boost priority: 1–10; slider on boosted rows updates priority via `PATCH .../boost` and optimistic update in state.
- Delete is soft delete (backend sets `isActive = false`). List refresh after create/edit/delete/boost is driven by `listRefreshTrigger` and `refreshToken`.
