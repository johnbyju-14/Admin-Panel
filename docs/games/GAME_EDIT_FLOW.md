# Game Edit API Flow

Flowchart for the Edit button on the Games page: from click to form open, API update, and list refresh.

---

## 1. User Action

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   👆 User clicks "Edit" on a game row in the table          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
```

---

## 2. List Component

```
┌─────────────────────────────────────────────────────────────┐
│  📄 GamesListWithBoost (games-list-with-boost.tsx)          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   <button onClick={() => onEdit(game)}>                     │
│        Edit                                                 │
│   </button>                                                 │
│                                                             │
│   • Calls: onEdit(game)                                     │
│   • Passes: full game object (id, name, mode, type, etc.)  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    │  onEdit(game)
                                    ▼
```

---

## 3. Parent Page Handler

```
┌─────────────────────────────────────────────────────────────┐
│  📄 Games Page (app/games/page.tsx)                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   handleEdit(game) {                                        │
│       setEditingGame(game)   ← Store which game to edit     │
│       setShowGameForm(true)  ← Show the form                 │
│   }                                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
```

---

## 4. State Update

```
┌─────────────────────────────────────────────────────────────┐
│  📊 State Changes                                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   editingGame  ──────►  { id, name, mode, type, ... }        │
│   showGameForm ──────►  true                                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
```

---

## 5. Form Visibility

```
┌─────────────────────────────────────────────────────────────┐
│  🔀 Conditional Render                                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   (showGameForm || editingGame)  ───►  true                 │
│                                                             │
│   ► "Edit Game" form section is shown                       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
```

---

## 6. Form in Edit Mode

```
┌─────────────────────────────────────────────────────────────┐
│  📝 CreateGameForm (edit mode)                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   mode         = "edit"                                     │
│   gameId       = editingGame.id                             │
│   initialData  = editingGame  (pre-fills all fields)        │
│                                                             │
│   ► User sees form with existing game data                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
```

---

## 7. User Submits

```
┌─────────────────────────────────────────────────────────────┐
│  👤 User edits fields and clicks Save / Submit              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   CreateGameForm → API call (PUT/PATCH) → Backend            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
```

---

## 8. Success Callback

```
┌─────────────────────────────────────────────────────────────┐
│  ✅ handleEditSuccess()                                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   setEditingGame(null)   ← Clear selected game              │
│   setShowGameForm(false) ← Hide form                        │
│   setListRefreshTrigger(t => t + 1)  ← Refresh list          │
│   toast.success("Game updated successfully!")               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
```

---

## 9. Result

```
┌─────────────────────────────────────────────────────────────┐
│  🎉 Result                                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   • Form closes                                             │
│   • Games list reloads with updated data                   │
│   • Success toast shown                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Single-Page Flow (Overview)

```
    ┌──────────────┐
    │  Click Edit  │
    └──────┬───────┘
           │
           ▼
    ┌──────────────┐     onEdit(game)      ┌──────────────┐
    │ GamesList    │ ───────────────────► │ Games Page   │
    │ WithBoost    │                      │ handleEdit() │
    └──────────────┘                      └──────┬───────┘
                                                 │
                                                 ▼
    ┌──────────────┐                      ┌──────────────┐
    │  Form        │ ◄───────────────────│ setState:    │
    │  (Edit mode) │   showGameForm=true  │ editingGame  │
    │  Pre-filled  │   editingGame=game   │ showGameForm │
    └──────┬───────┘                      └──────────────┘
           │
           │  User saves
           ▼
    ┌──────────────┐
    │ API update   │
    └──────┬───────┘
           │
           ▼
    ┌──────────────┐
    │ handleEdit   │
    │ Success()    │
    │ • Close form │
    │ • Refresh    │
    └──────────────┘
```

---

## Data Flow (Props)

```
  Games Page                    GamesListWithBoost
  ───────────                   ──────────────────

  handleEdit(game)  ──onEdit──►  (game) => onEdit(game)
       ▲                              │
       │                              │  user clicks Edit
       │                              │
  editingGame ◄───────────────────────┘
  showGameForm
       │
       ▼
  CreateGameForm
  mode="edit"
  gameId={editingGame.id}
  initialData={editingGame}
```

---

## Summary Table

| Step | Location | Action |
|------|----------|--------|
| 1 | List | User clicks **Edit** on a row |
| 2 | List | `onEdit(game)` is called with that game |
| 3 | Page | `handleEdit(game)` runs |
| 4 | Page | `editingGame = game`, `showGameForm = true` |
| 5 | Page | Form section renders (`showGameForm \|\| editingGame`) |
| 6 | Form | Renders in **edit** mode with `initialData={editingGame}` |
| 7 | User | Edits and submits → API update |
| 8 | Page | `handleEditSuccess()` → clear state, refresh list, toast |

---

## Related Files

| File | Role |
|------|------|
| `app/games/page.tsx` | Parent page, `handleEdit`, `handleEditSuccess`, state |
| `components/games/games-list-with-boost.tsx` | List with Edit button, calls `onEdit(game)` |
| `components/games/create-game-form.tsx` | Form in create/edit mode, calls API on submit |
