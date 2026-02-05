---
name: Leaderboard APIs in Admin UI
overview: Implement Promo Leaderboard and Referral Leaderboard in the admin panel. Promo leaderboard is on a separate page with a dedicated API file; the existing Promos page gets a top-right "Promo Leaderboard" button linking to it. Referrals get a new page and API layer.
todos: []
---

# Plan: Implement Promo and Referral Leaderboards in Admin UI

## Scope

- **Promo leaderboard**: Backend exposes `GET /promos/leaderboard` (paginated, admin). Implement on a **separate page** (e.g. `/promos/leaderboard`). Use a **dedicated API file** for promo leaderboard only (`lib/promo-leaderboard-api.ts`). On the existing Promos (creation) page, add a **top-right button** "Promo Leaderboard" that links to this page.
- **Referral leaderboard**: Backend exposes `GET /referrals/leaderboard` (paginated, admin; optional `?userId=` returns referees). Add new Referrals section (page + sidebar + API layer).

## Architecture

```mermaid
flowchart LR
  subgraph promo [Promos Page]
    PromoForm[PromoCodeForm]
    PromoList[PromoCodesList]
    PromoLeaderboardButton[Promo Leaderboard button top right]
  end
  subgraph promoLeaderboard [Promo Leaderboard Page NEW]
    PromoLeaderboardTable[PromoLeaderboardTable NEW]
  end
  subgraph referrals [Referrals Page NEW]
    ReferralLeaderboard[ReferralLeaderboardClient NEW]
  end
  subgraph lib [API Layer]
    promoLeaderboardApi[promo-leaderboard-api.ts NEW]
    referralApi[referral-api.ts NEW]
  end
  PromoLeaderboardButton -->|Link| promoLeaderboard
  PromoLeaderboardTable --> promoLeaderboardApi
  ReferralLeaderboard --> referralApi
  promoLeaderboardApi --> api-helper
  referralApi --> api-helper
```

---

## 1. API layer

### 1.1 Promo leaderboard (dedicated file)

- **New file**: `lib/promo-leaderboard-api.ts` (promo leaderboard only; do not add to [lib/promo-api.ts](questandgames_adminPannel/lib/promo-api.ts)).
- Add types: `PromoLeaderboardEntry` (userId, userName, totalPromocodes, claimed, unclaimed, balanceToken), `PromoLeaderboardResponse` (data, meta with page, limit, total, totalPages, hasNextPage, hasPreviousPage).
- Add `getPromoLeaderboard(page?: number, limit?: number)` calling `apiGet('/promos/leaderboard?' + query)` via [lib/api-helper.ts](questandgames_adminPannel/lib/api-helper.ts).

### 1.2 Referral API (new file)

- **New file**: `lib/referral-api.ts` (or `referrals-api.ts`).
- Add types for referral leaderboard: `ReferralLeaderboardItem` (id, userId, username, tokenBalance, count, dateOfJoin), `ReferralLeaderboardResponse` (data, meta), and for referees list if needed.
- Add:
  - `getReferralLeaderboard(page?: number, limit?: number)` → `apiGet('/referrals/leaderboard?' + query)`.
  - `getRefereesByReferrerId(userId: string)` → `apiGet('/referrals/leaderboard?userId=' + userId)` (backend returns referees when `userId` is set).

---

## 2. Promo leaderboard UI (separate page)

### 2.1 Dedicated page and component

- **New file**: `app/promos/leaderboard/page.tsx` (separate route: `/promos/leaderboard`).
  - Use `AdminLayout`, header (e.g. "Promo Creation Leaderboard"), optional Back button to `/promos`, and a single client component that renders the table.
- **New file**: `components/promos/promo-leaderboard-table.tsx` (client component).
  - Import `getPromoLeaderboard` from `lib/promo-leaderboard-api.ts`.
  - `useState` for `data`, `meta`, `loading`, `error`, `page` (and optionally `limit`).
  - `useEffect` that calls `getPromoLeaderboard(page, limit)` and sets state.
  - Render a table: rank (derived from index + (page-1)*limit), userName, totalPromocodes, claimed, unclaimed, balanceToken.
  - Pagination controls using `meta` (previous/next or page numbers), updating `page` and re-fetching.
- Follow the same patterns as [components/promos/promo-codes-list.tsx](questandgames_adminPannel/components/promos/promo-codes-list.tsx) (loading/error states, card layout).

### 2.2 Promos (creation) page: top-right button only

- In [app/promos/page.tsx](questandgames_adminPannel/app/promos/page.tsx): add a single button in the top right of the header area, label "Promo Leaderboard", that links to `/promos/leaderboard` (e.g. using `Link` from `next/link`). Do not add the leaderboard table or any leaderboard section on this page.

---

## 3. Referral leaderboard UI (new section)

### 3.1 Page and component

- **New file**: `app/referrals/page.tsx`.
  - Client page (or minimal server page that renders a client component).
  - Use `AdminLayout`, header (e.g. "Referral Leaderboard"), and a single client component for the table and optional referees view.
- **New file**: `components/referrals/referral-leaderboard-client.tsx` (client component).
  - Fetch referral leaderboard via `getReferralLeaderboard(page, limit)`.
  - Table: rank, username, count (referrals), tokenBalance, dateOfJoin, optional "View referees" action per row.
  - When "View referees" is clicked: call `getRefereesByReferrerId(userId)` and show result in a modal or expandable row (backend returns list of referees when `userId` is provided).
  - Pagination using response `meta`, same pattern as promo leaderboard table.

### 3.2 Navigation

- In [components/layout/sidebar.tsx](questandgames_adminPannel/components/layout/sidebar.tsx): add a new nav item (e.g. "Referrals") linking to `/referrals`, with an icon (e.g. `UserPlus` or `Share2` from lucide-react), and pathname highlight for `pathname === '/referrals'` or `pathname.startsWith('/referrals')`.

---

## 4. File and route summary

| Action | Path |

|--------|------|

| New | `lib/promo-leaderboard-api.ts` – types + `getPromoLeaderboard()` (dedicated file) |

| New | `lib/referral-api.ts` – types + `getReferralLeaderboard()`, `getRefereesByReferrerId()` |

| New | `components/promos/promo-leaderboard-table.tsx` |

| New | `app/promos/leaderboard/page.tsx` – separate Promo Leaderboard page |

| Edit | [app/promos/page.tsx](questandgames_adminPannel/app/promos/page.tsx) – add top-right "Promo Leaderboard" button linking to `/promos/leaderboard` |

| New | `app/referrals/page.tsx` |

| New | `components/referrals/referral-leaderboard-client.tsx` |

| Edit | [components/layout/sidebar.tsx](questandgames_adminPannel/components/layout/sidebar.tsx) – link to `/referrals` |

---

## 5. Implementation notes

- Use `apiGet` from [lib/api-helper.ts](questandgames_adminPannel/lib/api-helper.ts) for all calls so cookies (admin auth) are sent and 401 handling is centralised.
- Backend base path: `getBackendUrl()` (e.g. `.../api`); request paths are `/promos/leaderboard` and `/referrals/leaderboard` (no prefix change needed).
- Tables: reuse existing admin styling (e.g. `bg-card border border-border rounded-xl`, table with `thead`/`tbody`, muted text for secondary info) for consistency with [components/games/games-list-with-boost.tsx](questandgames_adminPannel/components/games/games-list-with-boost.tsx) and [components/promos/promo-codes-list.tsx](questandgames_adminPannel/components/promos/promo-codes-list.tsx).
- Pagination: `meta.totalPages`, `meta.hasNextPage`, `meta.hasPreviousPage`; buttons to set `page` and trigger re-fetch.
- Referral "referees" view: keep scope minimal (e.g. modal with list of usernames/ids from backend response); no extra backend changes.

---

## 6. Optional follow-ups (out of scope for this plan)

- Promo leaderboard on a separate route (e.g. `/promos/leaderboard`) if you later want a dedicated page.
- Export or filters for referral leaderboard.
- Caching or refetch intervals for leaderboards.
