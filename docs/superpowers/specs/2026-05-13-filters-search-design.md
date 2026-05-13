# Filters & Search — SafeZone

**Date:** 2026-05-13  
**Scope:** `app/page.tsx`, `app/explorar/page.tsx`  
**Approach:** Option 1 — minimal client islands + URL searchParams

---

## Architecture

```
app/page.tsx (Server Component)
  └─ DB fetch: 4 recent reports (unchanged)
  └─ <RecentReportsSearch reports={recent} />   ← NEW 'use client'
       ├─ useState(query) → filters in memory: zone | title | description
       ├─ <input> → real-time filter
       └─ <button "Explorar"> → router.push('/explorar?q=...')

app/explorar/page.tsx (Server Component, async searchParams)
  ├─ await searchParams → validates filter (RiskLevel | 'Todos') + q (string)
  ├─ getZoneData(filter, q) → MongoDB aggregate with $match
  └─ <ZoneFilterControls filter={filter} q={q} />  ← NEW 'use client'
       ├─ filter pills → <Link href="/explorar?filter=...&q=...">
       └─ search → <form> GET, router.replace on submit
```

---

## Component Specs

### `components/RecentReportsSearch.tsx`

- **Type:** `'use client'`
- **Props:** `reports: (IReport & { _id: string })[]`
- **State:** `useState<string>('')` — search query
- **Filter logic:** case-insensitive match on `zone`, `title`, `description`
- **"Explorar" button:** `useRouter().push('/explorar?q=' + encodeURIComponent(query))`
- **Empty state:** reuses existing empty state JSX from `app/page.tsx`
- **Renders:** search input bar + button + ReportCard grid

### `components/ZoneFilterControls.tsx`

- **Type:** `'use client'`
- **Props:** `filter: RiskLevel | 'Todos'`, `q: string`
- **Filter pills:** `<Link>` components — href builds `/explorar?filter=<pill>&q=<current-q>`
  - Active pill: `i === 0` style replaced with URL-driven active check
- **Search input:** `<form>` with GET `action=""` — native browser submit navigates to `/explorar?filter=<current>&q=<input-value>`
- **No useState** for filter/search values — controlled by URL

---

## `app/explorar/page.tsx` Changes

```typescript
// Page props — Next.js 15 async searchParams
type Props = { searchParams: Promise<{ filter?: string; q?: string }> }

// Type guard
function isRiskLevel(v: string): v is RiskLevel {
  return ['Seguro', 'Precaución', 'Riesgo'].includes(v)
}

// getZoneData signature
async function getZoneData(
  filter: RiskLevel | 'Todos',
  q: string
): Promise<{ zones: ZoneAgg[]; globalScore: number }>
```

**MongoDB aggregate change** — prepend `$match` stage before `$group`:
```javascript
{
  $match: {
    ...(filter !== 'Todos' && { riskLevel: filter }),
    ...(q && { zone: { $regex: q, $options: 'i' } }),
  }
}
```

---

## `app/page.tsx` Changes

- Remove inline `<input>` + `<button>` + `recent.map` grid
- Replace with `<RecentReportsSearch reports={recent} />`
- Fix `<Link href="/reportes">Ver todos</Link>` → `<Link href="/explorar">Ver todos</Link>`

---

## TypeScript Constraints

- `filter` param validated with type guard before use — never passed as raw `string` to query
- `q` sanitized: `typeof q === 'string' ? q.trim().slice(0, 100) : ''`
- `RecentReportsSearch` props typed with imported `IReport` — no `any`
- `ZoneFilterControls` props typed as `{ filter: RiskLevel | 'Todos'; q: string }`

---

## Files Created / Modified

| File | Action |
|---|---|
| `components/RecentReportsSearch.tsx` | **CREATE** |
| `components/ZoneFilterControls.tsx` | **CREATE** |
| `app/page.tsx` | **MODIFY** — swap search+grid section |
| `app/explorar/page.tsx` | **MODIFY** — async searchParams, getZoneData args, swap filter UI |

No changes to: `models/Report.ts`, `lib/actions/`, API routes, `ReportCard`, `SafetyBadge`, `ZoneCard`.

---

## Out of Scope

- Pagination
- Debounce (search submits on form submit, not keystroke — avoids complexity)
- Sort order controls
- Map filtering
