# Task Manager Dashboard

A standalone Angular 21 task-management dashboard based on the supplied Figma overview screen and assignment brief. The implementation lives entirely in this repository; the Figma source file is treated as a read-only design reference.

## Stack

- Angular 21 standalone components, lazy route loading, Signals and `OnPush`.
- `httpResource` for reactive GET requests; `HttpClient` for create/update/delete mutations.
- JSON Server as the local mock REST API.
- Angular CDK drag-and-drop for status changes and ordering.
- Angular Material buttons, CDK focus trapping, and custom SCSS.
- Strict TypeScript, reactive forms, accessible labels, loading/error states and responsive breakpoints.

> `httpResource` is experimental in Angular 20/21. Angular's current documentation describes it as a reactive wrapper around `HttpClient`; GETs are eager and mutations should use `HttpClient` directly. Review the Angular docs before upgrading the framework version.

## Requirements mapped

- Task create/edit/delete, title/description search, and status/priority/assignee filters.
- Three-column To Do / In Progress / Done board with drag-and-drop status changes and persisted column order.
- Live statistic cards calculated from all tasks, status and priority charts, and recent activity.
- Mock team/assignee data.
- Reactive form validation with dynamic tag controls, confirmation before delete, loading skeletons, and API error feedback with manual retry.
- 30-second GET response cache invalidated after mutations.
- Lazy-loaded dashboard route and responsive desktop/tablet/mobile layouts.

## Run locally

Use Node.js 24.15 or newer within the Node 24 release line, and npm. CI uses Node 24.

```bash
npm ci
npm run dev
```

This starts:

- Angular dev server at `http://localhost:4200`
- JSON Server at `http://localhost:3000`

The dev-server proxy in `proxy.conf.json` forwards `/api/*` to JSON Server and strips the `/api` prefix. Local development requires no environment variables. When hosting a production build, configure the host to serve the SPA and proxy the same API prefix to a backend. If you prefer separate terminals:

```bash
npm run mock-api
npm start
```

## Useful commands

```bash
npm run build
npm test
npm run test:coverage
npm run lint
npm run format
npm run format:check
```

## API

The mock API reads `db.json`:

- `GET /tasks`
- `POST /tasks`
- `PUT /tasks/:id`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `GET /statistics`

Run `node data-fetching/generate-data.js` to generate fresh `tasks.json` and `statistics.json` snapshots in `data-fetching/`. JSON Server reads the root `db.json`, whose top-level `tasks` and `statistics` properties are arrays. To refresh the seed before submission, copy the generated arrays into those properties after backing up any local task edits.

## Architecture

- `core/models.ts`: domain contracts.
- `core/task-api.service.ts`: API boundary, `httpResource` read models and mutation methods.
- `core/cache.interceptor.ts`: small TTL cache for GET responses; writes invalidate task/statistics entries.
- `features/dashboard`: dashboard composition with separate header, sidenav, stats, analytics, task board, filters, cards and task form components. Each presentation component has colocated TypeScript, HTML, SCSS and a focused spec.
- `app.routes.ts`: lazy-loaded feature entry.

## Testing and quality notes

The project uses the Angular unit-test target with Vitest and jsdom, plus strict TypeScript. Component specs cover dashboard filtering and task actions, analytics, header, sidenav, statistics, board, filters, cards and task form. API mutation and cache behavior also have tests. Dashboard integration specs cover live statistics with an active filter and the HTTP create-and-reload flow. The coverage command enforces a global 80% minimum in each category. The latest local run reported 90.51% lines, 90.54% statements, 85.51% branches, and 84.61% functions.

Husky runs ESLint and Prettier checks before committing. GitHub Actions runs the production build, lint, formatting check, and coverage suite.

## Follow-up improvements

- Replace JSON Server with a typed backend and authentication.
- Add real activity events rather than deriving activity from task `updatedAt`.
- Add optimistic rollback for partial order updates and cover drag/drop with integration tests.
- Add drag/drop browser integration coverage, then run Lighthouse and accessibility audits.
