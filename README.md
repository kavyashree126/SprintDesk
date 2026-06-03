# SprintDesk

A production-grade Kanban board built with React 18, TypeScript, Zustand, and Mantine — without any AI tooling.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite |
| Language | TypeScript (strict mode) |
| State | Zustand (persisted via `localStorage`) |
| UI Library | Mantine v7 (primitives only — layout, typography, date picker) |
| Styling | CSS Modules + custom CSS variables (dark theme) |
| Drag & Drop | Native HTML5 Drag and Drop API (no library) |
| Combobox | Custom built from scratch (shared `<Combobox>` component) |
| Debounce | Hand-written (no lodash) |

## Getting Started

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Features

### Board (Feature 1)
- Three fixed columns: **Backlog**, **In Progress**, **Done**
- Live task count badge per column (colored by column accent)
- "Add Task" button opens the detail panel immediately for renaming
- Empty columns show a friendly empty state and accept drops

### Task Cards (Feature 2)
- Title editable inline on double-click (Enter / blur to save)
- Priority badge — color-coded High / Medium / Low
- Due date with red highlight when overdue
- Tag badge with per-tag color
- Assignee avatar with initials + auto-generated color
- Delete button visible on hover → inline "Delete this task? Yes / Cancel" confirmation
- Deleted tasks trigger the undo toast

### Drag & Drop (Feature 3)
- Native HTML5 Drag and Drop API — **zero third-party DnD libraries**
- Drag between columns and reorder within a column (when sort = Default)
- Visible drop-zone placeholder appears between cards while dragging
- Dropping outside any valid column returns the card to its origin

### Filtering & Search (Feature 4)
- Search by title — debounced 300ms, written by hand
- Multi-select priority filter (High / Medium / Low, all active by default)
- Assignee and tag dropdowns populated from the shared pools
- All filters work with AND logic
- "Clear (N)" button resets everything; N = active filter count
- Columns show a "No tasks match your filters." message when nothing matches

### Task Detail Panel (Feature 5)
- Clicking a card opens a non-modal side panel
- All fields editable: title, description, priority, due date, assignee, tag
- Unsaved changes are tracked — closing asks for confirmation
- "Move to" dropdown shows only the other two columns
- Moving via dropdown triggers the undo toast
- Escape blurs focused fields first, then closes the panel on a second press
- Panel slides in/out with a spring animation; board content shifts to make room

### Assignee Combobox (Feature 6)
- Filterable list from the shared assignee pool
- Typed name not found → "Create 'name'" option adds to pool and assigns immediately
- Avatar with auto-generated background color
- "×" button unassigns without removing from the pool
- Seeded with: Alex Rivera, Morgan Chen, Sam Patel
- Pool persists in `localStorage`

### Tag Combobox (Feature 7)
- Filterable list from the shared tag pool
- Typed text not found → "Create 'text'" option adds to pool and assigns immediately
- Color dot per tag
- "×" button removes tag from task, not from pool
- Seeded with: Bug, Feature, Design, Docs
- Pool persists in `localStorage`

### Combobox Rules (Features 6 & 7)
- **One shared `<Combobox>` component** used for both assignee and tag
- Built entirely from scratch — no `react-select`, `downshift`, or `headlessui`
- Dropdown opens on focus, closes on outside click (`mousedown` + ref)
- Keyboard: `↑` / `↓` navigate, `Enter` selects, `Escape` closes without selecting
- "Create" option always appears last

### Sort (Feature 8)
- Each column has its own sort control: **Default** / **Priority** / **Due Date**
- Priority sort: High → Medium → Low
- Due Date sort: soonest first; tasks without a date appear last
- Sorting one column doesn't affect others
- Default restores the manual drag-and-drop order
- Sort preference persists in `localStorage`

### Persistence (Feature 9)
- Persisted via Zustand `persist` middleware to `localStorage`
- Tasks, column order, assignee pool, tag pool, column sort all survive reloads
- Active filters and search reset on reload (as specified)
- Empty `localStorage` → 10 hardcoded seed tasks across all three columns

### Undo (Feature 10)
- Single-level undo for the last destructive action: **delete** or **move**
- Toast message reflects the action: "Task deleted. Undo?" / "Moved to In Progress. Undo?"
- 5-second auto-dismiss with a visible progress bar countdown
- Clicking Undo reverses the action and closes the toast
- New destructive action replaces the previous undo opportunity (no stacking)

## Performance

The board handles 200+ task cards without visible lag.

**Ctrl + Shift + G** generates 200 random tasks spread across all three columns — test filtering, searching, and drag-and-drop at scale.

## Design

Dark theme with a deep indigo/violet accent palette. Typography uses **Syne** (display headings, labels) paired with **DM Sans** (body text). Color is purposeful: column accents identify status at a glance, priority badges are warm/cool coded, and overdue dates flash red. Cards use `will-change`-free transitions for smooth performance at 200 items.
