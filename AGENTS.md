# Shop at Home — Contributor & Agent Guide

## Project Overview

Shop at Home is a full-stack shopping list application that lets customers securely add, edit, view, and remove grocery and household items. The project is designed as a learning resource for Azure Static Web Apps and Azure Container Apps, providing **four frontend implementations** (Angular, React, Svelte, Vue) backed by **two API options** (Azure Functions and Fastify).

---

## Repository Structure

```
shopathome/
├── angular-app/          # Angular 22 frontend (NgRx state management)
│   ├── src/app/          # Components, services, routing, store
│   └── package.json
├── react-app/            # React 19 frontend (Vite, Redux + Redux-Saga)
│   ├── src/              # Components, store, product views
│   └── package.json
├── svelte-app/           # Svelte 5 frontend (Vite build, TypeScript)
│   ├── src/              # Components, store, models
│   └── package.json
├── vue-app/              # Vue 3.5 frontend (Pinia state management)
│   ├── src/              # Components, views, store, router
│   └── package.json
├── api/                  # Azure Functions API (serverless)
│   ├── products-get/     # GET /api/products
│   ├── products-post/    # POST /api/products
│   ├── products-put/     # PUT /api/products
│   ├── products-delete/  # DELETE /api/products
│   ├── discounts-get/    # GET /api/discounts
│   └── shared/           # Shared data layer (in-memory)
├── fastify-api-server/   # Fastify 5 API (containerized)
│   └── src/
│       ├── server.js     # Server entry point (port 3000)
│       ├── routes/       # Route handlers (products, discounts)
│       └── shared/       # Shared data layer (in-memory)
├── pages/                # The live demo site: start page, sample data and build
├── e2e/                  # Playwright tests, run against all four apps
├── .devcontainer/        # Dev container config (Svelte + API)
├── .github/workflows/    # Build and browser tests
├── CONTRIBUTING.md       # Contribution guidelines
└── README.md             # Project overview and deployment guide
```

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Angular frontend** | Angular, NgRx, TypeScript | Angular 22, TS ~6.0 |
| **React frontend** | React, Redux, Redux-Saga, Vite, JavaScript | React 19 |
| **Svelte frontend** | Svelte, TypeScript, Vite | Svelte 5, Vite 8 |
| **Vue frontend** | Vue 3, Pinia, Vue Router, JavaScript | Vue 3.5 |
| **Azure Functions API** | Azure Functions (Node.js) | v4 runtime |
| **Fastify API** | Fastify, CORS, Helmet | Fastify 5 |
| **CSS** | Bulma, SCSS, Font Awesome | Bulma 1 |
| **Runtime** | Node.js | ≥ 22.22.3 |
| **Package manager** | npm | (lockfiles present per app) |
| **Deployment** | Azure Static Web Apps, Azure Container Apps | — |
| **Dev tools** | Prettier, ESLint, TSLint (Angular), SWA CLI | — |

---

## Build & Run

Each frontend app and each API is an independent npm project. Install and run them separately.

### Prerequisites

- Node.js ≥ 22.22.3 (Angular 22 needs it)
- [Azure Functions Core Tools](https://docs.microsoft.com/azure/azure-functions/functions-run-local) (for the Azure Functions API)
- [SWA CLI](https://www.npmjs.com/package/@azure/static-web-apps-cli) (for local integration)

### Install dependencies (per app)

```bash
cd angular-app && npm install
cd react-app && npm install
cd svelte-app && npm install
cd vue-app && npm install
cd api && npm install
cd fastify-api-server && npm install
```

### Run a frontend with the Azure Functions API

```bash
# Example: Svelte + Azure Functions
cd svelte-app
npm run start-svelte-func-swa
```

### Run a frontend with the Fastify API

```bash
# Example: Svelte + Fastify
cd svelte-app
npm run start-svelte-fastify
```

### Build a frontend

```bash
cd angular-app && npm run build     # ng build --configuration production
cd react-app && npm run build       # vite build
cd svelte-app && npm run build      # vite build
cd vue-app && npm run build         # vue-cli-service build
```

### Run the Fastify API standalone

```bash
cd fastify-api-server && npm start  # Starts on http://localhost:3000
```

### Run the Azure Functions API standalone

```bash
cd api && npm start                 # func start (port 7071)
```

---

## Testing

One Playwright suite in `e2e/` runs against all four apps:

```bash
npm run install:all          # once, from the repo root
npx playwright install chromium
npm run test:e2e             # all four apps
npm run test:e2e:svelte      # one app
```

Playwright starts the Fastify API on port 7071 and all four dev servers, so install every app first. Tests check what is on the page and not only the address: an app can build and route but render nothing. When you add a feature, add it to all four apps and add a test in `e2e/`. There are no unit tests.

---

## Key Patterns and Conventions

### Frontend architecture (all four apps)

All four frontends implement the same UI and feature set. They share:

- **Bulma CSS framework** with SCSS for styling. The apps only have light colors, so each `<html>` has `data-theme="light"`; without it Bulma turns dark with the computer
- **Font Awesome** icons
- **State management**: Angular uses NgRx, React uses Redux + Saga, Vue uses Pinia, Svelte uses a custom store
- **Component structure**: Each app has reusable UI components (HeaderBar, NavBar, Modal, CardContent, ButtonFooter, etc.) and feature-specific views (Products, Discounts, Home)
- **API proxy**: Configured to call `/api/*` which proxies to either Azure Functions or Fastify

### API architecture

Both API implementations expose the same CRUD endpoints under `/api/`:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/products` | GET | List all products |
| `/api/products` | POST | Add a product |
| `/api/products` | PUT | Update a product |
| `/api/products` | DELETE | Delete a product |
| `/api/discounts` | GET | List all discounts |

Data is stored **in-memory** (no database). The shared data layer (`shared/product-data.js` and `shared/discount-data.js`) is identical between both APIs.

### Azure Functions structure

Each function is a directory with `function.json` (bindings) and `index.js` (handler). Routes are defined in the function bindings.

### Fastify structure

Routes are registered via `fastify.register()` in `src/routes/index.js`, prefixed with `/api`. Individual route files (`products.js`, `discounts.js`) export route handler functions.

### Naming conventions

- **Angular**: PascalCase components, kebab-case filenames, `.component.ts` / `.service.ts` suffixes
- **React**: PascalCase components, PascalCase filenames (`.js`)
- **Svelte**: PascalCase components (`.svelte` files)
- **Vue**: kebab-case component filenames (`.vue`), PascalCase in templates
- **API**: lowercase kebab-case directory and filenames

---

## CI/CD

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`. It builds each app and runs the browser tests against all four. It also builds the live demo site and tests it.

`.github/workflows/pages.yml` publishes that site to GitHub Pages on every push to `main`.

---

## Adding a New Frontend Implementation

1. Create a new directory at the repo root: `{framework}-app/`
2. Initialize with `npm init` and add framework dependencies
3. Set `engines.node` to `>=20.0.0` in `package.json`
4. Add Bulma (`bulma`) and Font Awesome as dependencies for UI consistency
5. Add SCSS support and create `src/styles.scss` importing Bulma
6. Implement the same components: HeaderBar, NavBar, CardContent, ButtonFooter, Modal, etc.
7. Implement product CRUD views (list, add, edit, delete) and a discounts view
8. Configure API proxy to forward `/api/*` requests
9. Add convenience scripts in `package.json`:
   - `start-{framework}-func-swa` — run with Azure Functions via SWA CLI
   - `start-{framework}-fastify` — run with Fastify API
   - `start-{framework}-fastify-swa` — run with Fastify via SWA CLI
10. Update the root `README.md` table with the new app
11. Update this `AGENTS.md` file

---

## Adding a New API Endpoint

### Azure Functions API

1. Create a new directory in `api/` named `{resource}-{method}` (e.g., `categories-get`)
2. Add `function.json` with HTTP trigger bindings (set `authLevel`, `methods`, `route`)
3. Add `index.js` handler importing from `../shared/`
4. If needed, add data functions to `api/shared/` data files

### Fastify API

1. Create a new route file in `fastify-api-server/src/routes/` (e.g., `categories.js`)
2. Export an async route handler function using `fastify.get()`, `fastify.post()`, etc.
3. Register the route in `src/routes/index.js` via `fastify.register()`
4. If needed, add data functions to `fastify-api-server/src/shared/`

**Keep both APIs in sync** — any new endpoint must be added to both implementations.

---

## Common Pitfalls

- **The live demo is not at the root of its site** — it runs under `/shopathome/<framework>/`. Use the router's own links and never write `href="/products"`. In Svelte, wrap paths in `appPath()`.
- **All four apps also run side by side** — `pages/all/index.html` shows each one in a frame. `pages/demo.js` passes on list changes by pressing each app's `.refresh-button`, and waits while `.edit-detail` or `.modal.is-active` is on screen. Keep those class names, or update that file. Its `COMPACT` styles fit each app in its frame, so check every page there after a style change. `pages/all/preview.webp` is the picture on the start page: take a new one when the look changes.
- **The live demo has no API** — `pages/demo.js` answers `/api` calls in the browser. When you add an endpoint, add it there too.
- **Each frontend is independent** — there is no npm workspace. `npm run install:all` at the root installs them all.
- **Both APIs use in-memory data** — data resets on every restart. Do not assume persistence.
- **SWA CLI must be installed globally** — `npm install -g @azure/static-web-apps-cli`
- **Azure Functions Core Tools required** — for the `api/` project, install `azure-functions-core-tools@4`
- **Frontends use different ports**: Angular (4200), React (3000), Svelte (5001), Vue (8080), Fastify (3000 on its own). The `start-*-fastify` scripts run Fastify on 7071, where every app's dev server sends `/api`.
- **TypeScript is used only in Angular and Svelte** — React and Vue apps are plain JavaScript.
- **Svelte routes nest their page** — write `<Route path="/x"><Page /></Route>`. The `component` prop of `svelte-routing` renders nothing with Svelte 5.
- **Angular uses the older TSLint** — not ESLint. When modifying the Angular app, respect `tslint.json`.
