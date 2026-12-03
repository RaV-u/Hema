# Donor Form Validation

The donor registration form is implemented in [`BecomeDonorPage.jsx`](../src/pages/BecomeDonorPage.jsx). It uses controlled React inputs and validates required fields in the browser before showing the demonstration confirmation state.

## Form state

| Field | Initial value | Required | Notes |
| --- | --- | --- | --- |
| `name` | Empty string | Yes | Full name text input. |
| `email` | Empty string | Yes | Email input checked with a simple email pattern. |
| `phone` | Empty string | Yes | Telephone input; the current validation only checks that it is not blank. |
| `city` | Empty string | Yes | Must be selected from `CITIES`. |
| `bloodGroup` | Empty string | Yes | Must be selected from `BLOOD_GROUPS`. |
| `availability` | `available` | No | Also supports `soon` and `unavailable`. |
| `message` | Empty string | No | Free-text additional notes. |

The `set(k, v)` helper updates one field without replacing the rest of the form. If that field has an error, editing it removes only that error so the user can retry without losing other feedback.

## Validation rules

`validate()` returns an object keyed by field name. Submission stops when that object contains any entries.

| Field | Check | Error message |
| --- | --- | --- |
| `name` | `form.name.trim()` must not be empty. | `Name is required` |
| `email` | The trimmed value must not be empty and must match `\S+@\S+\.\S+`. | `Valid email required` |
| `phone` | `form.phone.trim()` must not be empty. | `Phone number is required` |
| `city` | A non-empty option must be selected. | `Please select a city` |
| `bloodGroup` | A non-empty option must be selected. | `Please select your blood group` |

`availability` and `message` are not validated. The form uses `noValidate`, so these application rules are the source of the visible validation messages rather than the browser's native validation UI.

## Submission lifecycle

1. `handleSubmit()` prevents the browser's normal form submission.
2. It runs `validate()` and stores any errors. Invalid data leaves the form visible.
3. Valid data clears existing errors, sets `loading` to `true`, and disables the submit button while its label reads `Registering…`.
4. A 1,400 ms timer simulates an asynchronous request. No network request or persistent donor record is created.
5. When the timer finishes, `loading` becomes `false`, `submitted` becomes `true`, and `addToast()` displays a success notification for five seconds.
6. The confirmation view uses the donor's first name and blood group. **Register Another** restores the initial form values and returns to the form.

When extending the form, add the new field to the initial state and reset state, render a controlled input, and update `validate()` plus this table if the field needs validation.
