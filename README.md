<div align="center">

<img src="public/favicon.svg" alt="MercatoIQ" width="52" height="52" />

# MercatoIQ Frontend

**European Football Performance & Financial Intelligence Web Application**  
*Interactive Moneyball analytics across the UEFA Champions League & Top 5 European Leagues, paired with Silver domain management and real-time pipeline controls.*

[![React](https://img.shields.io/badge/React-19-1E293B?style=flat-square&logo=react&logoColor=61DAFB&labelColor=0F172A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-1E293B?style=flat-square&logo=typescript&logoColor=3178C6&labelColor=0F172A)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-1E293B?style=flat-square&logo=vite&logoColor=A78BFA&labelColor=0F172A)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-1E293B?style=flat-square&logo=tailwindcss&logoColor=38BDF8&labelColor=0F172A)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-v5-1E293B?style=flat-square&logo=reactquery&logoColor=FF4154&labelColor=0F172A)](https://tanstack.com/query/latest)
[![Recharts](https://img.shields.io/badge/Recharts-2.15-1E293B?style=flat-square&labelColor=0F172A)](https://recharts.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-1E293B?style=flat-square&logo=leaflet&logoColor=199900&labelColor=0F172A)](https://leafletjs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-3-1E293B?style=flat-square&logo=vitest&logoColor=A3E635&labelColor=0F172A)](https://vitest.dev/)

[Architecture](#architecture) · [Fixed Top-5 League Charts](#fixed-top-5-league-chart-grids) · [Routes & Features](#routes--features) · [API Integration](#backend-api-integration) · [Quick Start](#quick-start) · [Environment](#environment-variables) · [Project Structure](#project-structure) · [Scripts & Testing](#scripts--testing)

</div>

## Architecture

The frontend is a **React 19 + TypeScript 5.8** single-page application built with **Vite 6** and **Tailwind CSS v4**. Route views in `src/app/router.tsx` are lazy-loaded via `React.lazy`, while `vite.config.ts` splits third-party dependencies into dedicated Rollup vendor chunks (`vendor-react`, `vendor-router`, `vendor-query`, `vendor-charts`, `vendor-i18n`, `vendor-icons`).

- **Server State:** **TanStack Query v5** (`useQuery` and parallel `useQueries` with `keepPreviousData`) manages caching, filtering, and pagination across analytics and Silver CRUD views, with automatic Gold analytics cache invalidation and delayed refetch on Player/Transfer CRUD mutations (`invalidateAnalyticsCache.ts`).
- **HTTP & Auth Layer:** A centralized Axios client (`src/shared/api/httpClient.ts`) injects stored JWT Bearer tokens (`mercatoiq_token`), normalizes NestJS `ValidationPipe` errors into `AppApiError`, and dispatches `mercatoiq:unauthorized` on `401` responses (outside `/auth/*`) to trigger automatic logout.
- **Opt-In Demo Mode:** `DemoModeContext` allows switching seamlessly between the live NestJS API and an offline mock service (`demoDataService` backed by `analyticsFixtures.ts` and `silverFixtures.ts`).

```mermaid
flowchart LR
    Views["React Router v7 Views<br/>/dashboard · Q1 to Q4 · Silver CRUD · /system"] --> Query["TanStack Query v5<br/>useQuery & parallel useQueries"]
    Query --> Api["Feature API Clients<br/>analyticsApi · playersApi · transfersApi · referenceApi · adminApi · authApi · healthApi"]
    Api -->|Live API Mode<br/>Axios + JWT Bearer| Backend["NestJS REST API<br/>http://localhost:3000/api/v1"]
    Api -.->|Opt-in Demo Mode| Demo["demoDataService<br/>analyticsFixtures & silverFixtures"]
```

## Fixed Top-5 League Chart Grids

Across `/dashboard` and all four Gold analytical pages (`/club-roi`, `/scouting`, `/ucl-vs-domestic`, `/super-subs`), charts are organized into fixed multi-league grids powered by `LeagueChartsGrid` and parallel `use*ByLeagueQueries` hooks:

- `useClubRoiByLeagueQueries`, `useScoutingU23ByLeagueQueries`, `useUclVsDomesticByLeagueQueries`, and `useSuperSubsByLeagueQueries` fetch series in parallel for the Top 5 European leagues:
  - **Premier League (`GB1`)**
  - **LaLiga (`ES1`)**
  - **Serie A (`IT1`)**
  - **Bundesliga (`L1`)**
  - **Ligue 1 (`FR1`)**
- Selecting a league in `AnalyticsFilterBar` or clicking **Focus** on a league card filters the grid to isolate that competition without mutating chart definitions; **Season**, **Position**, and **Club ID** filters update all visible league charts simultaneously, and multi-season clubs are deduplicated when viewing `All seasons`.
- Custom data visualizations in `src/shared/components/charts/` include:
  - `StripedBarChart` (angled X-axis labels, custom ROI ticks, tooltip rows)
  - `CapsuleComparisonChart` (bench vs. starter G+A/90 capsule comparison with interactive hover tooltips)
  - `StripedProgressBar`, `ChartTooltip`, and `PlayerValuationChart` (market value trajectory)

## Routes & Features

| Route | View | Access | Capabilities |
| :--- | :--- | :---: | :--- |
| `/` | `LandingPage` | Public | Product overview, live entry points, theme & language controls |
| `/about`, `/contact`, `/privacy`, `/terms` | Info & Legal | Public | Platform background, contact info, privacy & terms pages |
| `/login`, `/register` | Auth Pages | `GuestRoute` | Email/password JWT auth with inline validation, forgot-password modal, official Google Identity Services (GIS) rendered button (`GoogleAuthButton.tsx`) & optional OAuth redirect |
| `/auth/callback` | `AuthCallbackPage` | Public | OAuth redirect token & user session ingestion |
| `/dashboard` | `DashboardPage` | AppShell | Gold KPIs, freshness timestamp, Interactive Club Crest Explorer (`ClubExplorerSection`), Static Top-5 League Club ROI benchmark grid, `/command` Explorer Command Bar, snapshot progress bars, Q2/Q4 preview cards |
| `/europe-map` | `EuropeMapPage` | AppShell | **Interactive European Club Map (`Leaflet.js`):** Real geography via keyless Esri World Light/Dark Gray Canvas tiles, 19 Top-5 European club pins, league filters, stadium/pitch specs, tactical identity (`PPDA`, possession, academy index), Gold ROI & squad inspector (`ClubMapInspector`) |
| `/club-roi` | `ClubRoiPage` | AppShell | **Q1 · Club Transfer ROI:** Fixed Top-5 League ROI bar charts, paginated table, CSV export |
| `/scouting` | `ScoutingU23Page` | AppShell | **Q2 · ML U23 Scouting:** Fixed Top-5 League market value vs. ML fair value scatter charts, undervalued ratio rankings, CSV export |
| `/ucl-vs-domestic` | `UclVsDomesticPage` | AppShell | **Q3 · UCL vs Domestic:** Fixed Top-5 League diverging Goals/90 delta charts, paginated comparison table, CSV export |
| `/super-subs` | `SuperSubsPage` | AppShell | **Q4 · Super-Subs:** Fixed Top-5 League `CapsuleComparisonChart` (bench vs. starter G+A/90 with hover tooltips), Super-Sub Score leaderboard, CSV export |
| `/players`, `/players/:id` | `PlayersPage`, `PlayerDetailPage` | AppShell | **Silver Players & Scouting Suite:** Searchable `<ClubSelect />`, paginated RBAC-gated CRUD (write actions hidden for unauthenticated visitors), automatic Gold analytics invalidation on mutations, Official FUT Shield Card (`OfficialEaShieldCard`) with background-free `700x700` PNG cutouts (`playerCutoutApi.ts`) & PlayStyles+, Top-Down 2D Match Movement & Replay Simulator (`PlayerMovementSimulator`), Top-5 Percentile Radar & 12 per-90 indicators (`PlayerTacticalDossier`), valuation trajectory, transfer history, CSV export |
| `/transfers` | `TransfersPage` | AppShell | **Silver Transfers CRUD:** Multi-filter paginated table, transfer detail modal, RBAC-gated create/edit/delete modals (hidden for unauthenticated visitors) with automatic Gold analytics invalidation on mutations, CSV export |
| `/profile` | `ProfilePage` | `ProtectedRoute` | Authenticated user account & session details |
| `/system`, `/admin` | `SystemPage` | AppShell / `admin` (`ProtectedRoute`) | Live `GET /health` latency & status check, Live API vs. Demo Mode switcher, RBAC role display, and Admin Pipeline Console (`adminApi.ts`, `AdminKpiCards`, `AdminMonitoringCharts`, `PipelineRunsTable`) with layer selector (`all \| bronze \| silver \| gold`), `POST /admin/pipeline/trigger` (`202`/`409`), and `GET /admin/metrics` polling (`5s` while running) feeding 3 operational Recharts views (Medallion document volume, pipeline execution duration history & trigger/status breakdown; `/admin` enforces `allowedRoles={['admin']}`) |

### Cross-Cutting UX
- **2-Tier Domain Navbar & Contextual Sub-Navbar (`AppShell.tsx`):** Clean 5-domain primary bar (`Overview`, `Europe Map`, `Analytics`, `Scouting Data`, `System`) paired with a contextual sub-navigation bar for multi-view sections.
- **Recruiter Scouting Copilot (`ScoutingCopilotWidget.tsx`):** Global floating assistant answering niche player/club tactical, academy, terrain, and comparison queries locally (`$0` deterministic engine) with optional `VITE_AI_COPILOT_URL` remote hook.
- **Cookie & Privacy Preferences (`CookieConsentBanner.tsx`):** Immediate consent banner & granular preference modal persisted in `localStorage`.
- **Bilingual UI (`i18next`):** English default with live English / French (`EN` / `FR`) switching persisted in `localStorage`, plus locale-aware EUR currency, compact number, and date formatting.
- **Dual Theme (`ThemeContext`):** Instant toggle between `data-theme="light"` (editorial canvas) and `data-theme="dark"` (obsidian contrast).
- **CSV Export (`exportToCsv`):** One-click export across all Q1 to Q4 analytics views, Players, and Transfers.
- **Responsive Design:** Adaptive grid and navigation layout verified across desktop and `390px` mobile viewports.

## Backend API Integration

All requests target `VITE_API_BASE_URL` (default: `http://localhost:3000/api/v1`) via `httpClient`.

| Module | Endpoints Used | Notes |
| :--- | :--- | :--- |
| `healthApi.ts` | `GET /health` | Measures round-trip latency and displays service version/timestamp on `/system` |
| `authApi.ts` | `POST /auth/login`, `POST /auth/register`, `POST /auth/google` | Stores JWT access token & user profile (`user` or `admin`) |
| `referenceApi.ts` | `GET /competitions`, `GET /clubs` | Loads competition and club options for `<ClubSelect />` and analytics filters |
| `analyticsApi.ts` | `GET /analytics/kpis`, `/analytics/club-roi`, `/analytics/scouting-u23`, `/analytics/ucl-vs-domestic`, `/analytics/super-subs` | Supports season, `competition_id` / `domestic_competition_id`, position, `club_id`, and pagination params |
| `playersApi.ts` | `GET /players`, `GET /players/:id`, `POST /players`, `PATCH /players/:id`, `DELETE /players/:id` | Supports `PlayerFormModal` CRUD, `PlayerDetailPage` profile view & Gold cache invalidation |
| `transfersApi.ts` | `GET /transfers`, `GET /transfers/:id`, `POST /transfers`, `PATCH /transfers/:id`, `DELETE /transfers/:id` | Supports `TransferFormModal` CRUD, `TransferDetailModal` & Gold cache invalidation |
| `adminApi.ts` | `GET /admin/metrics`, `POST /admin/pipeline/trigger` | Admin Pipeline Console (`AdminKpiCards`, `AdminMonitoringCharts`, `PipelineRunsTable`, layer-scoped trigger with `409` lock handling & Demo Mode fixtures) |

> **Offline / Demo Mode:** When Demo Mode is enabled in the UI, `analyticsApi`, `playersApi`, `transfersApi`, and `AuthContext` resolve against local in-memory fixtures in `src/shared/mocks/demoData.ts`.

## Quick Start

### Prerequisites
- **Node.js 20+** and **npm**
- Optional: the MercatoIQ **NestJS backend** running on `http://localhost:3000/api/v1` *(or enable **Demo Mode** inside `/system` or the navbar for offline preview)*

### Setup & Run
```bash
cp .env.example .env
npm install
npm run dev
```

The Vite dev server runs with `strictPort: true` on **`http://localhost:5173`**, matching the backend default `CORS_ORIGIN=http://localhost:5173`.

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:3000/api/v1` | Base URL for all NestJS REST API calls |
| `VITE_GOOGLE_CLIENT_ID` | *(optional, empty by default)* | Google Identity Services (GIS) Web Client ID |
| `VITE_GOOGLE_OAUTH_URL` | *(optional, empty by default)* | Backend Google OAuth redirect URL (e.g. `http://localhost:3000/api/v1/auth/google`) |
| `VITE_AI_COPILOT_URL` | *(optional, empty by default)* | Custom remote endpoint for Recruiter Copilot (falls back to built-in local scouting engine when unset) |

## Production Deployment (Vercel / Netlify)

The repository includes zero-config hosting manifests for both **Vercel** ([`vercel.json`](vercel.json)) and **Netlify** ([`netlify.toml`](netlify.toml) + [`public/_redirects`](public/_redirects)):

- **Build command:** `npm run build` · **Output directory:** `dist`
- **SPA Routing Fallback:** All deep-linked React Router routes (`/dashboard`, `/europe-map`, `/players/:id`, `/admin`, etc.) rewrite to `/index.html` (`200`) so browser refreshes never return `404`.
- **Caching & Security Headers:** Long-lived immutable caching on `/assets/*` plus `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`.

### Required Production Configuration
1. Connect `420-514-MV-Collecte-MercatoIQ/MercatoIQ-frontend` to **Vercel** or **Netlify** (branch `main`).
2. Set `VITE_API_BASE_URL` in the hosting dashboard to the live HTTPS backend URL from **`DEPLOY-02` (`#24`)** (e.g., `https://<api-host>/api/v1`), plus optional `VITE_GOOGLE_CLIENT_ID` / `VITE_GOOGLE_OAUTH_URL` if Google OAuth is enabled.
3. Ensure the backend `CORS_ORIGIN` environment variable includes the deployed frontend HTTPS origin.
4. Smoke-test `/dashboard` (KPIs, club explorer, Q1–Q4 Gold charts, Silver CRUD), `/admin` (pipeline trigger & metrics), and a hard refresh on a nested route such as `/club-roi`.

## Project Structure

```text
frontend/
├── public/                              # Static public assets
├── src/
│   ├── app/
│   │   ├── App.tsx                      # Root providers (QueryClient, Theme, DemoMode, Toast, Auth)
│   │   └── router.tsx                   # Lazy-loaded routes, GuestRoute & ProtectedRoute guards
│   ├── features/
│   │   ├── about/                       # AboutPage
│   │   ├── analytics/                   # analyticsApi, AnalyticsFilterBar, LeagueChartsGrid, invalidateAnalyticsCache, hooks
│   │   ├── auth/                        # authApi, AuthContext, GoogleAuthButton, RouteGuards, Login/Register/AuthCallback
│   │   ├── club-roi/                    # Q1 ClubRoiPage
│   │   ├── contact/                     # ContactPage & ContactInfoPanel
│   │   ├── copilot/                     # ScoutingCopilotWidget & local tactical/scouting assistant
│   │   ├── dashboard/                   # DashboardPage, ClubExplorerSection, ExplorerCommandBar, DashboardPreviewCards
│   │   ├── europe-map/                  # EuropeMapPage (Leaflet), club pins & ClubMapInspector
│   │   ├── landing/                     # Public LandingPage
│   │   ├── legal/                       # Privacy & Terms LegalPage
│   │   ├── players/                     # playersApi, hooks, PlayersPage, PlayerDetailPage, FUT card, pitch replay, dossier
│   │   ├── profile/                     # Authenticated ProfilePage
│   │   ├── scouting/                    # Q2 ScoutingU23Page
│   │   ├── super-subs/                  # Q4 SuperSubsPage
│   │   ├── system/                      # SystemPage (/system & /admin), adminApi, AdminKpiCards, AdminMonitoringCharts, adminChartData & PipelineRunsTable
│   │   ├── transfers/                   # transfersApi, hooks, TransfersPage, TransferFormModal, TransferDetailModal
│   │   └── ucl-performance/             # Q3 UclVsDomesticPage
│   ├── i18n/                            # i18next configuration + en.ts & fr.ts locales
│   ├── shared/
│   │   ├── api/                         # httpClient, healthApi, referenceApi, queryParams
│   │   ├── components/
│   │   │   ├── charts/                  # StripedBarChart, CapsuleComparisonChart, StripedProgressBar, ChartTooltip
│   │   │   ├── layout/                  # AppShell, PublicNavbar, BrandLogo, Footer, UserSessionMenu
│   │   │   └── ui/                      # Button, Card, DataTable, FilterBar, Input, Modal, Pagination, StateFeedback, etc.
│   │   ├── context/                     # DemoModeContext, ThemeContext, ToastContext
│   │   ├── hooks/                       # useDebounce, useDocumentTitle, usePagination
│   │   ├── mocks/                       # analyticsFixtures, silverFixtures, demoData
│   │   ├── types/                       # common.types, domain.types, constants (TOP_FIVE_LEAGUES, etc.)
│   │   └── utils/                       # formatters, exportCsv, jwtUtils, payloadMappers
│   ├── styles/
│   │   └── theme.css                    # Tailwind CSS v4 & light/dark theme tokens
│   ├── test/
│   │   └── setup.ts                     # Vitest & Testing Library setup
│   └── main.tsx                         # Application entrypoint
├── .env.example                         # Environment template
├── index.html                           # HTML shell
├── package.json                         # Dependencies & npm scripts
└── vite.config.ts                       # Vite, Tailwind CSS v4, chunking & Vitest config
```

## Scripts & Testing

```bash
npm run dev          # Start Vite dev server on http://localhost:5173
npm run typecheck    # Run TypeScript compiler check (tsc -b --noEmit)
npm run build        # Type-check (tsc -b) and build production bundle into dist/
npm run preview      # Preview production build on http://localhost:5173
npm test             # Run Vitest unit tests in watch mode
npx vitest run       # Run all Vitest unit tests once (single-run verification)
```

### Unit Test Suite
Powered by **Vitest** (`jsdom`) and **Testing Library** across **29 test suites (92 tests)**:
- **Scouting, Map & Copilot:** `EuropeMapPage.test.tsx`, `PlayerOfficialCard.test.tsx`, `PlayerMovementSimulator.test.tsx`, `PlayerAvatar.test.tsx`, `ScoutingCopilotWidget.test.tsx`, `ClubExplorerSection.test.tsx`
- **Components, Auth, RBAC & Admin:** `LeagueChartsGrid.test.tsx`, `CapsuleComparisonChart.test.tsx`, `ClubSelect.test.tsx`, `CookieConsentBanner.test.tsx`, `GoogleAuthSection.test.tsx`, `LoginPage.test.tsx`, `RouteGuards.test.tsx`, `CrudRbac.test.tsx`, `AdminConsole.test.tsx`, `SystemPage.test.tsx`, `adminChartData.test.ts`, `PlayerFormModal.test.tsx`, `ErrorBoundary.test.tsx`
- **Utilities, Hooks, Config & API Clients:** `deploymentConfig.test.ts`, `crudAnalyticsInvalidation.test.tsx`, `cleanCodeHelpers.test.ts`, `formatters.test.ts`, `i18n.test.ts`, `jwtUtils.test.ts`, `payloadMappers.test.ts`, `httpClient.test.ts`, `referenceApi.test.ts`, `useCompetitionOptions.test.ts`

## Origin, Reuse & Adaptations

The MercatoIQ web client in `frontend/` was created specifically for the 420-514 final project, combining AI-assisted UI scaffolding and visual component prototyping with manual full-stack architecture, security alignment, and API integration by the team.

- **Key Adaptations & Integration:** Centralized Axios JWT Bearer interceptor and `401` session expiry dispatch (`httpClient.ts`), client-side validation aligned with NestJS `ValidationPipe` (`whitelist` and `forbidNonWhitelisted`), parallel Top-5 European league TanStack Query hooks (`use*ByLeagueQueries`), custom SVG and Recharts analytical visualizations (`StripedBarChart`, `CapsuleComparisonChart`, `PlayerValuationChart`), bilingual EN/FR `i18next` localization, and opt-in offline `DemoModeContext`.
- **Open-Source Reuse & Governance:** Core libraries (`React`, `Vite`, `Tailwind CSS`, `TanStack Query`, `Recharts`, `i18next`, `Lucide`) are used under their respective open-source MIT/ISC licenses. Individual `IAGraphie` integrity declarations are submitted separately outside the public repository in accordance with course rules.

## Git Flow

1. Always branch off **`develop`**: `git checkout develop && git pull origin develop`
2. Create a feature branch: `git checkout -b feature/<ticket>-<short-name>` *(e.g. `feature/front-03-analytics`)*
3. Ensure `npm run build` and `npx vitest run` pass before merging back into **`develop`**.
