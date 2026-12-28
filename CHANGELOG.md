# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

- **AI-Ready configuration** — AGENTS.md, copilot-instructions.md, copilot-setup-steps.yml, issue templates, PR template, dependabot, and AI-Ready badge
- **Playwright E2E tests** — one suite that runs against all 4 frontend apps, with accessibility and phone-size checks. Thanks to [@zynp-KC](https://github.com/zynp-KC) for the ideas in #310
- **Live demos** — all four apps on [GitHub Pages](https://johnpapa.github.io/shopathome/), with sample data in the browser
- **All four together** — [one page](https://johnpapa.github.io/shopathome/all/) with the four apps side by side, sharing one live list. The start page leads with it
- **CI** — builds each app and runs the browser tests on every pull request
- **`npm run install:all`** — installs every app and the Fastify API from the root

### Changed

- **Angular 18 → 22** — standalone components, new control flow (`@if`/`@for`), TypeScript 6, NgRx 22. Needs Node.js 22.22.3 or later
- **React 17 → 19** — `createRoot` API, CRA replaced with Vite, functional components, Redux v5, React Router v7
- **Svelte 4 → 5** — runes (`$state`, `$derived`, `$props`), new event handlers (`onclick`), Vite 8, TypeScript 6
- **Vue 3.0 → 3.5** — Vuex replaced with Pinia 4, Vue Router 5, Sass 2, updated Composition API
- **Bulma 0.9 → 1** — in all four apps, kept on its light colors
- **Fastify 4 → 5** — updated plugin registration, `@fastify/cors` and `@fastify/helmet` updated
- **Azure Functions API** — migrated from v3 folder-based model to v4 programmatic model (`app.http()`)
- **Default branch** renamed from `master` to `main`
- **Fastify API** — reads its port from `PORT`, and the `start-*-fastify` scripts run it on 7071 so it no longer collides with React
- **Dependencies** — all minor and patch updates, and Dependabot now groups them into one pull request per app
- **README** updated with current framework versions and fixed links

### Fixed

- **Svelte** — pages were blank after the Svelte 5 upgrade, the add button did nothing, and the login state never updated
- **React, Svelte and Vue** — adding an item failed with the Fastify API, which answered 200 instead of 201
- **Angular and React** — `start-*-fastify` scripts did not run
- **Angular, React and Vue** — home page buttons reloaded the whole app, and Angular's header link did nothing
- **Fastify API** — saving an item that was already deleted replaced the last item in the list
- **All apps** — pages scrolled a little sideways, and the logo and buttons did not line up the same way in each app

### Removed

- **Azure deploy workflows** — the sites they deployed to are gone
- **Azure live demo links** — the sites are down
- **Unused packages** — Karma and Jasmine in Angular (there were no unit tests), Font Awesome packages in React, Svelte and Vue (icons load from the web), and `helmet` in the Fastify API
