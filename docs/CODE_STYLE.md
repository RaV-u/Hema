# Code Style

Hema checks JavaScript and JSX with ESLint 9's flat configuration in [`eslint.config.js`](../eslint.config.js). Run the same check locally before opening a pull request:

```bash
npm run lint
```

## Flat configuration

The configuration uses `defineConfig()` and applies to `**/*.{js,jsx}`. Generated `dist` output is ignored. Browser globals are available, JSX parsing is enabled, and source files are treated as ECMAScript modules using the latest parser syntax with an ES2020 runtime baseline.

The extended rule sets are:

- `@eslint/js` recommended rules for core JavaScript correctness.
- `eslint-plugin-react-hooks` flat recommended rules, including the Rules of Hooks and dependency checks.
- `eslint-plugin-react-refresh` Vite rules to keep Fast Refresh exports safe.

## Project-specific rules

### Unused variables

`no-unused-vars` is an error. Names matching `^[A-Z_]` are exempt through `varsIgnorePattern`, which allows intentionally unused constants or capitalized declarations while ordinary unused values still fail lint.

```js
const unusedValue = 1; // Invalid: reported as unused.
const _RESERVED = 1;  // Valid under the configured ignore pattern.
```

Remove unused imports and local variables instead of suppressing the rule unless the value is intentionally covered by the configured pattern.

### React Refresh exports

`react-refresh/only-export-components` reports a warning. Constant exports are allowed, but modules containing React components should avoid exporting unrelated mutable values that can break Fast Refresh boundaries.

## Naming conventions

- Use PascalCase for React component and page files, such as `DonorCard.jsx` and `BecomeDonorPage.jsx`.
- Use PascalCase for component functions and camelCase for props, state, handlers, and ordinary utilities.
- Use camelCase for hooks and utility modules, with hooks beginning with `use`, such as `useDonors.js`.
- Use uppercase snake case for module-level constant collections where appropriate, such as `BLOOD_GROUPS`.

```jsx
export default function DonorCard({ bloodGroup }) {
  const isAvailable = true;
  return <span>{bloodGroup}: {isAvailable ? "Available" : "Unavailable"}</span>;
}
```

## Documentation style

- Use standard single dashes (`-`) for Markdown lists.
- Keep headings descriptive and relative links valid from the current document.
- Link to the source file that defines behavior instead of duplicating implementation details without a reference.
- Keep a pull request focused on one issue and update relevant documentation when behavior changes.

Run `npm run lint`, `npm run build`, and the repository's relative-link audit before submitting documentation or code changes. See the [contribution guide](CONTRIBUTING.md) for the complete workflow.
