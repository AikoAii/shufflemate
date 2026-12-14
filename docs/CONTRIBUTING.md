# Contributing to SHUFFLEMATE

Thank you for your interest in improving **SHUFFLEMATE**! Contributions of bug fixes, gameplay polish, translations, tests, and documentation are always welcome.

---

## 1. Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Tip: append `?autostart=1` to skip the Title Screen and jump straight into a match during testing.

---

## 2. Project Guidelines

- **Keep Game Logic Decoupled**: Pure chess/card rules, state transitions, and win/draw checks belong in `src/engine/` rather than React components.
- **Keep Localization Complete**: Any new UI labels, notices, history events, or modal copy must be added to **both** `en` and `id` in `src/i18n/translations.ts`. Never expose raw object keys or interpolated placeholders.
- **Maintain Chess Accuracy**: Always validate moves through `src/engine/chessAdapter.ts` (`chess.js`) and preserve custom turn/revival metadata (`hasMoved`, `isRevived`, `promotedFrom`).
- **Accessible & Responsive UI**: Use semantic HTML (`<button>`, `<dialog>`, `aria-label`) and ensure layouts remain clean on both desktop (`1440×900`) and mobile (`390×844`) viewports.

---

## 3. Verification Checklist

Before opening a Pull Request, please run:

```bash
npm run lint                                        # TypeScript check
npx --yes tsx --test src/engine/gameEngine.test.ts  # Engine unit tests
npm run build                                       # Production bundle check
```

If your change modifies gameplay rules or edge cases, add or update deterministic test cases in `src/engine/gameEngine.test.ts`.

---

## 4. Submitting Changes

1. Create a focused feature or fix branch (`feat/...` or `fix/...`).
2. Keep commits clear and scoped to one logical change.
3. Describe what changed, why, and any visual or rule behavior tested in your Pull Request description.
4. For bug reports, include reproduction steps and expected vs. actual behavior.
