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
