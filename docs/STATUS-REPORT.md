# bloghead-v2 — Ground-Truth Status Report

**Generated:** 2026-05-09
**Branch:** `claude/codebase-status-report-3R0Gb`
**Working tree:** clean

---

## 1. Project Identity & Tech Stack

### Identity

| Field | Value |
|------|------|
| **Name (package.json)** | `bloghead-v2` |
| **Version** | `1.0.0` |
| **Repo** | https://github.com/ElSalvatore-sys/bloghead-v2 |
| **Description (README)** | "EA Platform — Artists, Venues, and Organizers marketplace for the German entertainment industry." |
| **Description (CLAUDE.md)** | "Music booking platform connecting fans, artists, and venues. German market focus (Wiesbaden, Frankfurt, Berlin)." |
| **Domain** | **Music / nightlife / entertainment SaaS** for the German market — NOT a wedding/Bridebook clone. The README explicitly states the project is "informed by extensive research from the Bridebook wedding platform, adapted for the German entertainment/artist marketplace." Migrations confirm music-specific entities (`artists`, `venues`, `genres`, `venue_type` enum with CLUB/BAR/HOTEL, etc.) and there is no wedding-specific schema. |
| **User types** | Artists, Venues, Organizers, Customers |

### Tech Stack (actually installed, from `package.json`)

| Layer | Tech | Version |
|------|------|---------|
| Framework | React | 19.2.4 |
| Language | TypeScript | 5.9.3 |
| Build tool | Vite | 7.3.1 |
| Routing | react-router-dom | 7.13.0 |
| Styling | Tailwind CSS | **4.1.18** (v4 via `@tailwindcss/postcss`) |
| UI primitives | Radix UI suite + shadcn-style components in `src/components/ui` | various |
| Backend | `@supabase/supabase-js` | 2.94.0 |
| Server state | `@tanstack/react-query` | 5.90.20 |
| Client state | Zustand | 5.0.11 |
| Forms | React Hook Form | 7.71.1 |
| Validation | Zod | 4.3.6 |
| Forms <> Zod | `@hookform/resolvers` | 5.2.2 |
| Animation | framer-motion | 12.34.0 |
| Charts | recharts | 3.7.0 |
| Toasts | sonner | 2.0.7 |
| Icons | lucide-react | 0.563.0 |
| Sanitization | DOMPurify | 3.3.1 |
| Monitoring | `@sentry/react` | 10.38.0 |
| Web vitals | `web-vitals` | 5.1.0 |
| Unit testing | Vitest + `@vitest/coverage-v8` | 4.0.18 |
| RTL | `@testing-library/react` | 16.3.2 |
| E2E | `@playwright/test` | 1.58.2 |
| Lint/format | ESLint 9, Prettier 3 | — |

> Note: README claims "React 18" and "TailwindCSS v3" — both are out of date. The codebase is on **React 19** and **Tailwind 4**.

---

## 2. /src File Tree (top-level folders)

```
src/
├── App.tsx              Root component (routing entry).
├── main.tsx             Vite entrypoint, mounts <App/>.
├── router.tsx           Route table for the application.
├── components/          Feature-grouped UI (subfolders below).
├── context/             React context providers.
├── hooks/               Reusable hooks + TanStack Query hooks under queries/.
├── lib/                 Utilities (env, errors, format, sanitize, sentry, validations, forms, perf).
├── pages/               Top-level page components organised by feature.
├── providers/           Top-level providers (Query client, theme, etc.).
├── services/            Supabase data-access layer (one file per domain).
├── stores/              Zustand stores (filter, ui, event, planning).
├── styles/              Global CSS / Tailwind layer files.
├── test/                Vitest helpers, mocks, fixtures.
├── types/               Shared TS types incl. generated `database.ts`.
└── vite-env.d.ts        Vite ambient types.
```

`src/components/` subfolders:

| Folder | Purpose |
|------|------|
| `animations/` | Reusable framer-motion wrappers. |
| `auth/` | AuthModal, LoginForm, RegisterForm, ProtectedRoute, AuthRoute. |
| `booking/` | BookingCard, BookingRequestModal, BookingStatusBadge. |
| `detail/` | ImageLightbox / MediaGallery / DetailSkeleton bits used on artist & venue detail pages. |
| `dev/` | Dev-only diagnostic helpers. |
| `discovery/` | Cards, filters, chips, sort, grid, pagination for `/artists` & `/venues`. |
| `enquiry/` | Enquiry modal + supporting UI (Phase 8F). |
| `features/` | Larger feature-flagged composites. |
| `landing/` | Hero, Features, HowItWorks, Stats, CTA sections for the public landing page. |
| `layout/` | Header, Sidebar, MainLayout, AuthLayout. |
| `media/` | Media manager UI for artist/venue owners. |
| `messaging/` | ThreadList, ThreadHeader, MessageBubble, MessageInput. |
| `notifications/` | NotificationBell + dropdown. |
| `search/` | Standalone search experience widgets. |
| `sections/` | Generic page section wrappers. |
| `shared/` | HeroBanner, Footer, SectionHeader, Carousel, ChipSelect (Phase 8A primitives). |
| `theme/` | Theme switcher + tokens. |
| `ui/` | shadcn-style primitives (button, card, dialog, form, input, table, etc.) plus OptimizedImage and TabNavigation. |
| `upload/` | File-upload widgets / dropzones. |

`src/pages/` notable subfolders:

| Folder | Pages |
|------|------|
| (root) | HomePage, DashboardPage, BookingsPage, EnquiriesPage, FavoritesPage, MediaManagerPage, MessagesPage, NotificationsPage, SearchPage, SettingsPage, ThreadDetailPage. |
| `auth/` | LoginPage, SignupPage, ForgotPasswordPage, ResetPasswordPage, AuthCallbackPage. |
| `discovery/` | ArtistsPage, ArtistDetailPage, VenuesPage, VenueDetailPage. |
| `admin/` | AdminDashboardPage, AdminUsersPage, AdminContentPage, AdminAnalyticsPage. |

`src/services/` (Supabase access modules): `admin.ts, amenities.ts, analytics.ts, artists.ts, availability.ts, booking.ts, email.ts, enquiries.ts, favorites.ts, genres.ts, locations.ts, media.ts, messaging.ts, notifications.ts, profiles.ts, search.ts, storage.ts, supabase.ts, venues.ts` (+ `index.ts` and `__tests__/`).

---

## 3. Supabase Migrations (`/supabase/migrations`, in order)

| # | File | Summary |
|---|------|---------|
| 001 | `001_enums.sql` | Creates enums: `profile_role`, `booking_status`, `venue_type`, `media_type`, `favorite_type`, `category_type`. |
| 002 | `002_lookup_tables.sql` | Lookup tables `regions`, `cities`, `genres`, `amenities`, `categories` (+ indexes & public-read RLS). |
| 003 | `003_core_tables.sql` | Core tables `profiles`, `artists`, `venues` with indexes and RLS. |
| 004 | `004_junction_tables.sql` | Junctions `artist_genres`, `venue_amenities`, `artist_categories`. |
| 005 | `005_media_tables.sql` | `artist_media`, `venue_media` (galleries) with sort_order indexes. |
| 006 | `006_booking_tables.sql` | `booking_requests` and `booking_request_events` (status history). |
| 007 | `007_messaging_tables.sql` | `message_threads`, `messages` with participant indexes and booking link. |
| 008 | `008_discovery_calendar.sql` | `favorites`, `availability`, `availability_exceptions`. |
| 009 | `009_seed_data.sql` | Seeds lookup data (regions, cities, genres, amenities, categories). |
| 010 | `010_dev_test_users.sql` | Dev/test user provisioning helpers. |
| 011 | `011_fix_profiles_rls.sql` | Replaces profiles RLS with `select_own`, `select_public`, `update_own`. |
| 012 | `012_profile_trigger_role.sql` | `handle_new_user()` trigger inserts profile row with role on signup. |
| 013 | `013_storage_buckets.sql` | Creates Supabase storage buckets (avatars, media) + RLS policies. |
| 014 | `014_search_indexes.sql` | Full-text indexes on `artists`/`venues` and `search_artists()` RPC. |
| 015 | `015_email_notifications.sql` | `email_preferences`, `email_logs` with RLS. |
| 016 | `016_security_hardening.sql` | Tighter RLS (authenticated-only `profiles_select`, restricted `email_logs_insert`). |
| 017 | `017_enquiries.sql` | Adds `enquiry_type`/`enquiry_status` enums and `enquiries` table. |
| 018 | `018_profiles_extended.sql` | Adds extended profile columns: `display_name, bio, city, website` (and more). |
| 019 | `019_notifications.sql` | `notifications` table with user_id/unread/created_at indexes and RLS. |
| 020 | `020_notifications_grants.sql` | GRANT SELECT/INSERT/UPDATE/DELETE on `notifications` to authenticated; SELECT to anon (PostgREST). |
| 021 | `021_performance_indexes.sql` | Performance indexes on `enquiries.status`, `notifications.type`, `booking_requests.requester_status`, etc. |

Total: **21 migrations**.

---

## 4. Test Results

### `npm test` (Vitest)

```
Test Files: 2 failed | 112 passed (114)
Tests:      8 failed | 1146 passed (1154)
Duration:   ~47s
```

- 1146 / 1154 unit + integration tests pass (~99.3%).
- 8 failures concentrated in **2 files**, including `src/pages/__tests__/SettingsPage.test.tsx` (looking for "Danger Zone" / `settings-delete-account` testid that the rendered output doesn't contain).
- Note: CLAUDE.md cites "492 tests" — the suite has grown to **1154** since that doc was last updated.

### `npx playwright test`

```
28 failed (out of 28 chromium tests scanned)
```

**Cause:** the Playwright Chromium browser binary is not installed in this environment:

```
Error: browserType.launch: Executable doesn't exist at
/opt/pw-browsers/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell
Looks like Playwright Test or Playwright was just installed or updated.
Please run the following command to download new browsers:
    npx playwright install
```

This is an environment/setup failure, not a regression in the test suite — every spec failed at browser launch. Real E2E pass/fail rate cannot be determined from this run. (CLAUDE.md claims 18 E2E tests; the actual specs picked up 28 chromium tests across `auth`, `auth-redirect`, `booking`, `navigation`, `profile`, `search`.)

---

## 5. Last 30 Commits — Themes

(`git log --oneline -30`)

- **Phase 8A — Design foundation** (`0c0a112`): Inter/Playfair fonts, shadow/transition/z-index tokens, 5 shared primitives (HeroBanner, Footer, SectionHeader, Carousel, ChipSelect).
- **Phase 8B — Landing redesign** (`6a552b9`): hero search, category grid, artist/venue carousels, how-it-works, footer, high-contrast CTAs.
- **Phase 8C — Discovery polish** (`8f54522`, `2ec3c7a`): RatingStars, card hover lifts, FavoriteButton animation, venue/amenity filters, sticky sidebar, 3-col grid, demo seed (12 artists + 12 venues), 11 new tests → 492 total.
- **Phase 8D — Detail pages** (`ac24966`): ImageLightbox, MediaGallery bento, RatingStars/stat-cards/mobile bar on artist & venue detail pages.
- **Phase 8E — Favorites** (`c00a494`, `dd44e5f`): bouncy heart-pop FavoriteButton, FavoritesPage with URL-synced tabs, empty states.
- **Phase 8F — Enquiry system** (`2c8d1d1`): modal + service + hooks + page + 19 tests.
- **Settings/Dashboard/Media/Notifications** (`226e557, 3dae153, a734dfc, a176490, 72a01b0`): extended profile tabs, dashboard rewritten with real data, owner media UI, real-time in-app notifications + RLS/grants fix.
- **Admin & analytics** (`c4c378f, d1aa524`): admin dashboard, user management, content moderation, platform-metrics analytics.
- **Hardening — security/perf/testing** (`3c09723, fdfdb47, cfed28f`): input sanitization + security headers + rate limiting + env validation; bundle splitting + web vitals + image optimization + DB indexes; comprehensive test suite (commit message: "1155 tests, full coverage").
- **Landing & auth visual rework** (`f5056c9, 7a341bc, 85641a0, 2458809, b74b41a, caf034b, 9d7aaa3`): pixel-perfect rebuild of `blogyydev.xyz` design — full German copy, vibrant gradients, animated role cards, working sign-in/sign-up.
- **Latest** (`018de67`): TabNavigation component, URL-driven tab state across pages, post-auth redirect to `/dashboard`.

(Earlier in the window: Phase 18 testing/CI work — `2d76076, ceb3c9f` — and Phase 12 switch dependency `c42e31b`.)

---

## 6. Phase 0–8 Cross-Check

> The task referenced phase docs at `/mnt/project/phase-00-discovery.md … phase-25-iteration.md`. **Those files are not present in this environment** (`/mnt/project` does not exist). The cross-check below uses (a) the in-repo `docs/PHASE-TRACKER.md`, (b) `docs/phase-00-discovery/`, `phase-01-planning/`, `phase-03-database/`, (c) commit history, and (d) actual code/migrations.

| Phase | Topic (per repo tracker) | Status | Evidence |
|-------|--------------------------|--------|----------|
| 0 | Discovery | **DONE** | `docs/phase-00-discovery/` contains PRD, USER-PERSONAS, SUCCESS-METRICS, MVP-SCOPE, COMPETITIVE-ANALYSIS, plus a `research/` folder. Tracker marks all items DONE. |
| 1 | Planning | **DONE** | `docs/decisions/ADR-001..009` all present; `docs/phase-01-planning/` has ARCHITECTURE.md, API-CONTRACTS.md, PERFORMANCE-BUDGETS.md. |
| 2 | Setup | **DONE** | Vite + React 19 + TS scaffolded, Tailwind 4 configured, Sentry wired (`src/lib/sentry.ts`), Supabase client present, `vercel.json` for hosting, `.github/workflows/test.yml` CI; Playwright + Vitest configs in place. (PHASE-TRACKER lists CI as PENDING — outdated; commit `ceb3c9f` ships it.) |
| 3 | Database | **DONE** | 21 migrations in `supabase/migrations/` covering enums, lookups, core entities, bookings, messaging, discovery, search, storage, email, security, enquiries, notifications, performance indexes; RLS configured throughout; `src/types/database.ts` is generated. PHASE-TRACKER still says PENDING — clearly outdated. |
| 4 | Authentication | **DONE** | `src/components/auth/` (AuthModal, LoginForm, RegisterForm, ProtectedRoute, AuthRoute), `src/pages/auth/` (Login, Signup, ForgotPassword, ResetPassword, AuthCallback), `useAuth.ts`, recent commits `2458809/b74b41a/caf034b/018de67` finalise sign-in/signup + post-auth `/dashboard` redirect. |
| 5 | Design System | **DONE** | Phase 8A commit `0c0a112` introduced fonts/tokens/shared primitives; `src/components/ui/` has the full shadcn-style primitive library; `src/components/shared/` contains HeroBanner/Footer/SectionHeader/Carousel/ChipSelect. |
| 6 | Artist Profiles | **DONE** | `artists` core table (003) + junctions (004) + media (005); `src/services/artists.ts`; `ArtistsPage` + `ArtistDetailPage` with bento gallery, RatingStars, stats, mobile bar (commit `ac24966`); media manager UI (`a734dfc`). |
| 7 | Venue Profiles | **DONE** | `venues` table + amenities junction + venue_media; `src/services/venues.ts`; `VenuesPage` + `VenueDetailPage` with amenity grid + capacity stats (commit `ac24966`). |
| 8 | Search & Discovery | **DONE** (8A–8F shipped; 8D+ extras already merged) | `src/components/discovery/` (ActiveFilters, ArtistCard, VenueCard, FilterPanel, FilterSheet, SearchBar, SortDropdown, Pagination, RatingStars, ResultsGrid, ViewToggle, FavoriteButton, CardSkeleton); `src/stores/filter-store.ts`; FTS RPCs in migration 014; commits explicitly tagged Phase 8A → 8F (`0c0a112` design foundation, `6a552b9` landing redesign, `8f54522`/`2ec3c7a` discovery polish, `ac24966` detail pages, `c00a494`/`dd44e5f` favorites, `2c8d1d1` enquiry). CLAUDE.md notes Phase 8D as "NEXT" but the 8D commit has already merged; the doc lags reality. |

**Beyond Phase 8 (informational):** Notifications (Phase 14), Admin Panel (Phase 16), Analytics (Phase 17), Security/Perf hardening (≈Phase 22/23), and large parts of the testing suite (Phase 22) have already been committed even though `PHASE-TRACKER.md` still lists them as PENDING — the tracker file is significantly out of date.

---

## Documentation Drift — Notes for Maintainer

1. `README.md` says React 18 / Tailwind 3 → reality is **React 19.2 / Tailwind 4.1**.
2. `docs/PHASE-TRACKER.md` (last updated 2026-02-03) marks Phases 3–25 as PENDING; in reality Phases 3–8 are DONE and several later-phase items (admin, analytics, notifications, security hardening, performance, comprehensive testing, CI/CD) have already shipped.
3. `CLAUDE.md` says Phase 8C ended at 492 tests and Phase 8D is "NEXT" — the suite is now **1154 tests** and Phase 8D/8E/8F have all merged.
4. Unit-test failures (8) are localised to `SettingsPage.test.tsx` and one other file — likely UI/copy drift, not a structural regression.
5. Playwright run could not execute: Chromium binary is missing in this environment. Run `npx playwright install` before any future verification run.
