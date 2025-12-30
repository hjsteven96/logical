# Logical Academy Backoffice – Technical Architecture

## Stack Overview
- **Framework**: Next.js 16 (App Router, Server Components, Server Actions)
- **Styling**: Tailwind CSS v4 + shadcn/ui component primitives
- **State**: Server actions + lightweight Zustand stores for optimistic UI/local preferences
- **Data**: File-based JSON store (`data/db.json`) abstracted through typed helpers in `src/lib/data-access`
- **Auth**: Custom credential login (email/password) with JWT (signed via `jose`) stored in HTTP-only cookies, RBAC guard per route segment
- **UI**: Sidebar layout per role, top command bar, data tables (TanStack Table), calendar/boards for scheduling, skeleton loaders & toasts for UX feedback

## Module Map
1. **Identity & Access** – login, session validation middleware, guard utilities, audit log capture stub.
2. **Student 360** – CRUD for student profile, enrollments, schedule rules, timeline tabs (출결/숙제/진도/시험/리포트/피드백).
3. **Sessions & Staffing** – calendar grid for Sessions, attendance dashboard, absence/보강 workflow, room/shift planners.
4. **Homework & Progress** – HomeworkPlan builder, submission tracker, LessonProgress heatmap.
5. **Tests & Checklist** – Test templates + intake, Logic test capture, checklist forms.
6. **Reports & Notifications** – ParentReport composer, template management, notification logs.
7. **Infrastructure** – shared layout, command palette, search, toast system, design tokens.

## Routing Layout
```
/app
 ├─ (auth)/login
 └─ (dashboard)
     ├─ dashboard
     ├─ students
     │   └─ [id]
     ├─ sessions
     ├─ homework
     ├─ tests
     ├─ reports
     ├─ operations (rooms/shift/absence)
     └─ settings
```
- Segment config + middleware ensure authenticated users only.
- Role-specific navigation is derived from `NAVIGATION_TREE` (in `src/config/navigation`).

## Data Flow
1. **Server utilities** (`src/lib/data-access/*.ts`) load the latest snapshot from `data/db.json` and expose granular CRUD helpers per aggregate with Zod validation.
2. **Server Actions** (`src/app/(dashboard)/**/actions.ts`) orchestrate domain commands (e.g., `createStudent`, `recordAttendance`). Each action logs an entry to `data/audit-log.json`.
3. **Client components** call actions via `<form action={action}>` or `useTransition`, update Zustand caches for instant reflection, and rely on SWR-style `revalidatePath` to sync server state.

## Testing & QA
- `npm run lint` for static analysis
- `npm run test:types` (tsc --noEmit) for schema drift (added later)
- Manual QA guided by `docs/internal-rubric.md`

This document is the single source of truth for implementation decisions.
