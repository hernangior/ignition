# Interface

**English** | [Português (Brasil)](../../pt-BR/patterns/interface.md)

The interface uses the existing tokens in `src/app/App.css`.

- Text buttons include Lucide icons.
- Modals include a heading icon.
- Modal footer actions in `.modal-actions` share the full row width equally.
- Lists and cards use the registered measurements.
- Animations respect `prefers-reduced-motion`.
- The Portuguese translations remain available through the localization catalog.

## UI-09 · Top-bar selectors

Selectors in the top bar reuse the workspace switcher trigger and menu classes in `src/app/App.css`, including highlighted and selected states. Support keyboard navigation and dismissal. See `WorkspaceSwitcher.tsx` and `LanguageSwitcher.tsx`.

## UI-04 · Modal footer

Actions sit in `.modal-actions`. Cancel comes before confirm. Every button in that footer shares the full row width equally, including a single Close action. Cancel and Close use the existing `--panel2` fill so the equal split stays visible on the modal surface. The initial focus of a confirmation is Cancel.

Reference: `WorkspaceEditor.tsx`, `Editors.tsx`, `ConfirmDialog.tsx`, `StopDialog.tsx`, and `CopyResultDialog.tsx`.

## UI-05 · Card footer actions

On a workflow card, the status chip and the Run or Stop control share the footer row equally. Both use the 36px action height and the 10px radius already used by `.workflow-action-button`.

Reference: `WorkflowSection.tsx` and `.workflow-card .card-footer` in `src/app/App.css`.

## UI-10 · Compact view

Library groups, automation rows, the automation library, and the button panel can collapse for a shorter reading. The choice persists in `localStorage` (`ignition.compact.library` and `ignition.compact.panel`). The panel and the library start in the compact view. The pure rule lives in `src/modules/catalog/domain/compactView.ts`.

- Group (`.automation-group`): one card owns the list. The heading sits inside that card, with the 56px `.workflow-icon` and an 18px title, divided from the rows by a 1px line. The heading keeps 16px of block padding and an 18px inline inset. Each row keeps 10px of block padding and the 18px right inset. `.automation-identity` adds 28px on the left, so the list sits in from the heading while the rows stay aligned with each other. The 34×34 control uses ChevronUp or ChevronDown at 15px, with `aria-expanded` and `aria-controls`. Collapsed, the card keeps only that heading.
- Running badge: `.running-badge` sits in `.automation-status`, a column the heading and every row share. The badges line up beside the icon and the text. An idle group does not keep that column. In the library, that badge and `.automation-run` (Run and Stop) share the 146×36 action box, radius 10px. Running keeps the brand tint, Stop keeps the danger treatment, and Run keeps the brand fill.
- Row (`.automation-row`): the header keeps the icon, command name, and actions on one line in both the compact and the expanded reading. Expanding does not move or resize Run, the 34×34 toggle, edit, or delete. The expanded toggle uses `aria-expanded="true"`, a `--panel2` fill, and a chevron rotated 180°. Command, directory, and linked-group chips sit in `.automation-details` below the header, from the left edge of the command name to the right edge of the delete button. The directory is on the left of that meta line; the chips sit on the right.
- Row (`.automation-row.is-compact`): the same icon button in the card actions, before edit. Command, directory, links, and output stay hidden. Vertical padding is 10px; icon, name, and actions remain.
- At 640px and below, the row actions wrap under the name, Run fills the remaining space, the details use the full row width, and a long directory wraps.
- Panel (`.cards.is-compact`): a `.secondary` button in the section heading, with ChevronsDownUp or ChevronsUpDown at 16px and `aria-pressed`. Every card keeps the header and footer only. Description and port diagnosis are hidden, and the row height follows that content. `.new-card` keeps 18px of padding and the same minimum height as a compact card.
- Library (`.automation-groups.is-compact`): the same `.secondary` collapse-all control in the library heading. Every automation row uses the compact reading. Expanding one row while the library is compact expands the library.

Reference: `AutomationSection.tsx`, `WorkflowSection.tsx`, and `useCompactSelection.ts`.

## UI-11 · Dashboard heading actions

On the action dashboard, the hero actions stack in a column with a 16px gap. **Edit workspace** and **New action button** share the same width and height. Edit keeps a `--panel2` fill and `--brandtx` text so it stays distinct from the primary create action. Both keep a Lucide icon and a visible label.

The panel heading and the library heading each show a two-column action group. Buttons in a pair share one width. The two groups use the same column widths, so **Minimize buttons** lines up with **Expand automations**, and **View output** lines up with **New automation**. A lone heading action sits in the second column.

Create actions use `.primary`. Collapse uses `.secondary` with a `--panel2` fill. View output uses the existing `--turl` treatment. Edit uses `--brandtx` on `--panel2`.

Reference: `DashboardLayout.tsx` (`Hero`), `WorkflowSection.tsx`, `AutomationSection.tsx`, and `.hero-actions` / `.section-heading .section-actions` in `src/app/App.css`.
