# Theming Architecture

Hema defaults to a light theme and offers an OLED-friendly dark theme. The active theme is represented by `data-theme` on the root `<html>` element, and the choice is stored under `hema-user-theme` when local storage is writable.

## Zero-FOUC boot script

[`index.html`](../index.html) starts with `data-theme="light"` and runs a small script in `<head>` before React or the stylesheet-driven application renders. The script:

1. Removes the legacy `hema-theme` key.
2. Reads `hema-user-theme` from `localStorage`.
3. Sets `data-theme="dark"` only when the stored value is `dark`; otherwise it explicitly keeps `light`.
4. Falls back to `light` if storage access throws, such as in a restricted browsing environment.

Running this before React mounts prevents a saved dark-theme user from seeing a light flash during startup.

## React theme state

[`App.jsx`](../src/App.jsx) owns the `darkMode` boolean:

- The `useState` initializer reads `hema-user-theme` and maps `dark` to `true` and `light` to `false`.
- Missing, invalid, or inaccessible storage defaults to the light theme.
- A `useEffect` synchronizes `data-theme` and attempts to persist `dark` or `light` whenever `darkMode` changes. If storage is unavailable, the current page still changes theme but the choice does not persist across reloads.
- `AppShell` passes `darkMode` and `setDarkMode` to [`Navbar.jsx`](../src/components/Navbar.jsx).
- The navbar button toggles the boolean and updates its icon and accessible label between **Dark mode** and **Light mode**.

The boot script and React initializer intentionally use the same storage key and fallback so the initial React render uses the theme already shown by the document.

## CSS design tokens

Global tokens live in [`src/index.css`](../src/index.css):

- `:root` contains the light defaults, including white backgrounds, dark text, crimson brand colors, borders, status colors, shadows, radii, typography, transitions, and layout values.
- `[data-theme="dark"]` overrides theme-dependent values. Its main background is `#0C0C0C`, with dark surfaces, lighter text, brighter crimson accents, and stronger shadows.
- Component styles consume variables such as `var(--color-bg)`, `var(--color-surface)`, and `var(--color-text-primary)`, so changing `data-theme` updates the interface without separate component logic.
- A theme-specific body rule also adjusts the dot-grid background for dark mode.

## Building theme-aware components

Use semantic CSS variables instead of hardcoded theme colors:

```css
.example-card {
  color: var(--color-text-primary);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}
```

Avoid embedding `#FFFFFF`, `#0C0C0C`, or other light/dark surface values directly in a component. If an existing token does not express the intended role, add a semantic token to `:root` and an appropriate override under `[data-theme="dark"]`.

When reviewing a component, check both themes, text and focus contrast, hover and disabled states, and the first page load with `hema-user-theme` set to `dark` to catch startup flashes.
