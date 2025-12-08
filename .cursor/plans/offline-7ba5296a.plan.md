<!-- 7ba5296a-20b8-44b1-8163-3c2e9f4ba0c4 787e5500-f7f8-4090-8e8d-c73baa5594fa -->
# Offline Teacher Feature Plan

## Objectives

- Deliver a focused experience for offline-teacher accounts, highlighting daily teaching duties, attendance/homework actions, and schedule visibility.
- Restrict administrative controls (student enrollment, configuration) while enabling context needed for on-site operations.

## Proposed Features

1. **Dashboard Snapshot**

- Show today’s assigned rooms/sessions, pending attendance/homework tasks, and quick stats (e.g., students pending submission). Extend `web/src/app/(dashboard)/dashboard/page.tsx` with role-aware cards.

2. **Schedule & Attendance Workspace**

- Provide the existing offline calendar/board (`components/sessions/*`) filtered to the teacher’s rooms/students, with drag/drop disabled. Maintain attendance & homework selectors but scoped to permitted students.

3. **Student Detail Light View**

- Allow read-only access to assigned students via `students/[id]/page.tsx`, hiding edit buttons and sensitive data (contact info beyond necessary). Include historical attendance/homework timeline.

4. **Shift & Room Assignments**

- Surface personal offline shift schedule and room assignments (`components/offline-shifts/*`) with ability to view, acknowledge, or request swaps.

5. **Notifications & Reports**

- Provide lightweight notification center within sidebar (instead of full reports) for announcements relevant to offline teachers (e.g., room changes, student alerts).

6. **Permissions & Navigation**

- Update `config/navigation.ts` and auth guards so offline teachers see only dashboard, sessions, shifts, and notifications. Hide management/config routes.

## Implementation Steps

- auth-role-check: Ensure `requireUser()` & server components respect offline-teacher role filtering.
- dashboard-lite: Create role-based widgets/cards and restrict actions (no add dialogs).
- sessions-filter: Modify queries in sessions board to filter by teacher assignment and disable admin drag/drop actions.
- students-readonly: Add per-role guards to hide edit dialogs/buttons and limit field visibility.
- shifts-notify: Build shift overview & announcement feed components for this role.
- nav-update: Adjust navigation config + sidebar grouping for the restricted menu.

### To-dos

- [ ] Ensure role-aware access control for offline teachers
- [ ] Design teacher dashboard widgets
- [ ] Filter sessions board to assigned students
- [ ] Limit student detail actions
- [ ] Add shift overview & notices
- [ ] Restrict navigation to teacher essentials