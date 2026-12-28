# HEMA - Accessibility Guide

HEMA targets **WCAG 2.1 AA**. This guide documents the accessibility patterns already implemented in the app and the standards frontend contributors are expected to follow in new pull requests.

---

## Dialog Accessibility

The donor detail modal in [`src/components/DonorModal.jsx`](../src/components/DonorModal.jsx) is an accessible dialog:

- `role="dialog"` with `aria-modal="true"` and `aria-labelledby="modal-name"`; the heading carries `id="modal-name"`.
- Focus moves to the close button when the modal opens.
- `Escape` dismisses the modal, as do clicking the overlay outside the dialog and the close button (`aria-label="Close"`).
- The page behind the modal cannot scroll while it is open; scrolling is restored when it closes.
- Actions inside the dialog are native `<button>` elements: "Copy Info" and "Send Request" (disabled while the donor is unavailable). Sending a request closes the modal immediately. The "Request Sent" state appears only when the user reopens that donor's modal.

Contributor expectation: any new modal follows the same pattern - `role="dialog"`, `aria-modal="true"`, a labelled heading, `Escape` to dismiss, focus moved into the dialog on open, focus kept inside the dialog with Tab / Shift+Tab, and focus returned to the element that opened it on close.

> Note: returning focus to the element that opened the modal is not implemented yet, and the modal does not trap focus: `Tab` / `Shift+Tab` can leave the dialog and reach the controls behind the overlay. `DonorModal.jsx` moves focus to the close button on open but does not restore it on close, so new modals should implement both the focus trap and the return step.

> Known gap (label in name): the visible "Copy Info" button has the accessible name "Copy donor summary", which does not contain the visible label, as WCAG 2.1 AA requires. Voice-control users may be unable to activate it by its visible label. The donor-card request button has the same mismatch (see below). Accessible names must contain the visible label.

---

## Interactive Controls

- Use native `<button>`, `<a>`, or `<input>` elements for anything clickable. Do not use a clickable `<div>` for an action.
- Donor cards in [`src/components/DonorCard.jsx`](../src/components/DonorCard.jsx) are keyboard accessible: each card is an `<article>` with `role="button"`, `tabIndex={0}`, an `aria-label` ("View profile of {name}"), and an `Enter`/`Space` key handler that opens the detail modal, matching the expected button keyboard pattern (both `Enter` and `Space`).
- The card's actions are native buttons with labels: "Request {name}" (disabled while the donor is unavailable) and "View details". Known gap: the visible label of the request button is "Request Donor", but its accessible name is "Request {name}", which does not contain the visible label (WCAG 2.1 label in name). Contributors must make accessible names contain the visible label.
- Filter pills are toggle buttons. On the Donors page in [`src/pages/DonorsPage.jsx`](../src/pages/DonorsPage.jsx), the blood-group pills sit in a `role="group"` labelled "Filter by blood type", and each pill is a native `<button>` with `aria-pressed` set from the selected group.
- Label icon-only buttons: the city search input has `aria-label="Search by city"`, and its clear button has `aria-label="Clear city search"`.
- Hide decorative visuals from assistive technology with `aria-hidden="true"` - for example the `×` icon in the clear-search button, and the whole decorative wave background: [`src/components/WaveBackground.jsx`](../src/components/WaveBackground.jsx) renders its `hero` and `subtle` variants inside `aria-hidden="true"` containers.

---

## Navigation and Live Regions

- The desktop navigation in [`src/components/Navbar.jsx`](../src/components/Navbar.jsx) is a `<nav aria-label="Main navigation">`; the mobile drawer uses `role="navigation"` with `aria-label="Mobile navigation"`.
- The mobile menu button has `aria-label="Toggle menu"` and `aria-expanded` reflecting the open state.
- The theme toggle is a native `<button>` whose `aria-label` switches between "Light mode" and "Dark mode".
- The live donor count in the navbar is an `aria-live="polite"` region ("{liveCount} available"), so screen readers announce count changes.
- Pressing `/` focuses the city search on the Donors page. The shortcut is ignored while typing in a field or while the donor modal is open.

---

## Reduced Motion

- Animations in HEMA use the keyframes and `.animate-*` utility classes defined in [`src/index.css`](../src/index.css) (`fadeUp`, `fadeIn`, `scaleIn`, `slideInRight`, `slideOutRight`, `pulseRing`, `pulseDot`, `shimmer`).
- Expected standard: respect `prefers-reduced-motion: reduce`. Any new animation must be disabled or shortened for users who prefer reduced motion, for example:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

The global rule is implemented in `src/index.css`. It also disables smooth scrolling defined in CSS; JavaScript-triggered motion should independently respect the same user preference.

---

## Visible Focus

- Interactive elements must show a visible focus indicator. Focus styles use `:focus-visible` (see `src/App.css`, for example `.navbar-brand:focus-visible`).
- Do not remove outlines without providing an equally visible replacement.

---

## Quick Manual Testing

Before opening a UI pull request, check:

1. **Tab order**: `Tab` through the changed view. Every interactive element is reachable, focus is visible, and the order follows the visual layout.
2. **Keyboard**: donor cards open with `Enter` and `Space`; the modal closes with `Escape`; `/` focuses the city search on the Donors page.
3. **Screen reader**: the modal announces its heading, filter pills announce their pressed state, and the navbar announces the live donor count.
4. **Lighthouse**: run a Lighthouse Accessibility audit on the changed page and fix any issues it reports.

---

## Contributor Checklist for UI Pull Requests

- [ ] Interactive elements are native `<button>`, `<a>`, or `<input>` elements (no clickable `<div>`s).
- [ ] Icon-only buttons have an `aria-label`; toggle buttons expose their state with `aria-pressed` or `aria-expanded`.
- [ ] Decorative images, icons, and backgrounds use `aria-hidden="true"`.
- [ ] New modals use `role="dialog"`, `aria-modal="true"`, a labelled heading, `Escape` to dismiss, focus kept inside the dialog with `Tab` / `Shift+Tab`, and focus management on open and close.
- [ ] Accessible names contain the visible label for any new or changed controls (the existing "Copy Info" and "Request Donor" gaps are documented above).
- [ ] New animations respect `prefers-reduced-motion: reduce`.
- [ ] Tab-order and Lighthouse Accessibility checks pass (see "Quick Manual Testing" above).
