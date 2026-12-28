export function applyThemeColor(darkMode, doc = typeof document === "undefined" ? null : document) {
  doc?.querySelector('meta[name="theme-color"]')?.setAttribute("content", darkMode ? "#0C0C0C" : "#E11D48");
}
