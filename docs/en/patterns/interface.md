# Interface

**English** | [Português (Brasil)](../../pt-BR/patterns/interface.md)

The interface uses the existing tokens in `src/app/App.css`.

- Text buttons include Lucide icons.
- Modals include a heading icon.
- Lists and cards use the registered measurements.
- Animations respect `prefers-reduced-motion`.
- The Portuguese translations remain available through the localization catalog.

## UI-09 · Top-bar selectors

Selectors in the top bar reuse the workspace switcher trigger and menu classes in `src/app/App.css`, including highlighted and selected states. Support keyboard navigation and dismissal. See `WorkspaceSwitcher.tsx` and `LanguageSwitcher.tsx`.

## UI-10 · Compact view

Library groups, automation rows, and the button panel can collapse for a shorter reading. The choice persists in `localStorage` (`ignition.compact.library` and `ignition.compact.panel`). The pure rule lives in `src/modules/catalog/domain/compactView.ts`.

- Group (`.automation-group`): one card owns the list. The heading sits inside that card, with the 56px `.workflow-icon` and an 18px title, divided from the rows by a 1px line. The heading keeps 16px of block padding and an 18px inline inset. Each row keeps that block padding (10px when compact) and the 18px right inset. `.automation-identity` adds 28px on the left, so the list sits in from the heading while the rows stay aligned with each other. The 34×34 control uses ChevronUp or ChevronDown at 15px, with `aria-expanded` and `aria-controls`. Collapsed, the card keeps only that heading.
- Running badge: `.running-badge` sits in `.automation-status`, a column the heading and every row share. The badges line up beside the icon and the text. An idle group does not keep that column. In the library, that badge and `.automation-run` (Run and Stop) share the 146×36 action box, radius 10px. Running keeps the brand tint, Stop keeps the danger treatment, and Run keeps the brand fill.
- Row (`.automation-row.is-compact`): the same icon button in the card actions, before edit. Command, directory, links, and output stay hidden. Vertical padding is 10px; icon, name, and actions remain.
- Panel (`.cards.is-compact`): a `.secondary` button in the section heading, with ChevronsDownUp or ChevronsUpDown at 16px and `aria-pressed`. Every card keeps the header and footer only. Description and port diagnosis are hidden, and the row height follows that content. `.new-card` keeps 18px of padding and the same minimum height as a compact card.

Reference: `AutomationSection.tsx`, `WorkflowSection.tsx`, and `useCompactSelection.ts`.
