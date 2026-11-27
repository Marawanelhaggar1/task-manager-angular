# Task Manager Dashboard

A standalone Angular 21 task-management dashboard based on the supplied Figma overview screen and assignment brief. The implementation lives entirely in this repository; the Figma source file is treated as a read-only design reference.

## Stack

- Angular 21 standalone components, lazy route loading, Signals and `OnPush`.
- `httpResource` for reactive GET requests; `HttpClient` for create/update/delete mutations.
- JSON Server as the local mock REST API.
- Angular CDK drag-and-drop for status changes and ordering.
- Angular Material theme foundation with custom SCSS to match the supplied design.
- Strict TypeScript, reactive forms, accessible labels, loading/error states and responsive breakpoints.

> `httpResource` is experimental in Angular 20/21. Angular's current documentation describes it as a reactive wrapper around `HttpClient`; GETs are eager and mutations should use `HttpClient` directly. Review the Angular docs before upgrading the framework version.

## Requirements mapped

- Task create/edit/delete, title/description search, and status/priority/assignee filters.
- Three-column To Do / In Progress / Done board with drag-and-drop status changes and persisted column order.
- Statistic cards, status distribution visualization, priority breakdown and recent activity feed.
- Mock team/assignee data.
- Reactive form validation, confirmation before delete, loading skeleton and API error feedback.
- 30-second GET response cache invalidated after mutations.
- Lazy-loaded dashboard route and responsive desktop/tablet/mobile layouts.

## Run locally

Requirements: Node.js compatible with Angular 21 and npm.

```bash
npm install
npm run dev
```

This starts:

- Angular dev server at `http://localhost:4200`
- JSON Server at `http://localhost:3000`

The Angular dev-server proxy maps `/api/*` to JSON Server. If you prefer separate terminals:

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
```

## API

The mock API reads `db.json`:

- `GET /tasks`
- `POST /tasks`
- `PUT /tasks/:id`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `GET /statistics`

To regenerate assignment-style sample data, use the supplied `generate-data.js` script in the `data-fetching/` directory (or copy it to the repository root and run `node generate-data.js`).

## Architecture

- `core/models.ts`: domain contracts.
- `core/task-api.service.ts`: API boundary, `httpResource` read models and mutation methods.
- `core/cache.interceptor.ts`: small TTL cache for GET responses; writes invalidate task/statistics entries.
- `features/dashboard`: dashboard composition with separate header, sidenav, stats, analytics, task board, filters, cards and task form components. Each presentation component has colocated TypeScript, HTML, SCSS and a focused spec.
- `app.routes.ts`: lazy-loaded feature entry.

## Testing and quality notes

The project uses the Angular unit-test target with Vitest and jsdom, plus strict TypeScript. Component specs cover dashboard filtering and task actions, analytics, header, sidenav, statistics, board, filters, cards and task form. API mutation and cache behavior also have tests. Current full-source coverage reports 84.48% lines and 85.36% statements; function coverage is 76.69%, so edge-case and integration coverage remains useful.

ESLint/Prettier scripts are provided as a starting point. For a team repository, add the Angular ESLint packages and configure Husky + lint-staged as part of the final quality pass.

## Follow-up improvements

- Replace JSON Server with a typed backend and authentication.
- Add real activity events rather than deriving activity from task `updatedAt`.
- Add optimistic rollback for partial order updates and cover drag/drop with integration tests.
- Add drag/drop browser integration coverage, then run Lighthouse and accessibility audits.
