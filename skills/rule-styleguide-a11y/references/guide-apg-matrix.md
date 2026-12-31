# APG Pattern Matrix

The W3C WAI-ARIA Authoring Practices Guide (APG) lists 30 patterns. Each row
answers one question: what does the platform already give, and is the ARIA
pattern still needed?

- **native only**: use the native element; the ARIA pattern must not be used.
- **native preferred**: use the native element; the ARIA pattern is the
  fallback for a requirement the native element cannot meet.
- **ARIA needed**: the platform has no equivalent; follow the APG pattern.

| APG pattern        | Native first                                                          | Guide                | Verdict          |
| ------------------ | --------------------------------------------------------------------- | -------------------- | ---------------- |
| Accordion          | `<details>` + `<summary>`                                             | tabs-accordion       | native only      |
| Alert              | `role="status"` for polite, `role="alert"` for assertive              | toasts-notifications | ARIA needed      |
| Alert and dialogs  | `<dialog>` + `showModal()`, `window.confirm()` for a blocking answer  | modals               | native only      |
| Breadcrumb         | `<nav aria-label>` + `<ol>` + `aria-current="page"`                   | navigation           | native only      |
| Button             | `<button type>`                                                       | buttons              | native only      |
| Carousel           | scroll-snap + buttons, no `aria-roledescription`                      | carousels-sliders    | native only      |
| Checkbox           | `<input type="checkbox">` + `<label>`, `indeterminate` for tri-state  | forms                | native only      |
| Combobox           | `<select>` (customizable) or `<input list>` + `<datalist>`            | autocomplete         | native preferred |
| Dialog (modal)     | `<dialog>` + `showModal()`                                            | modals               | native only      |
| Disclosure         | `<details>` + `<summary>`                                             | tabs-accordion       | native only      |
| Feed               | a "Load more" button, `role="feed"` only for infinite scroll          | infinite-scroll      | native preferred |
| Grid               | `<table>` for data, `role="grid"` only for spreadsheet navigation     | tables               | native preferred |
| Landmarks          | `<header>`, `<nav>`, `<main>`, `<footer>`                             | SKILL section 4      | native only      |
| Link               | `<a href>`                                                            | navigation           | native only      |
| Listbox            | `<select size>` or `<select multiple>`                                | menus-listbox        | native only      |
| Menu and menubar   | `<nav>` + links for site navigation; `role="menu"` only for app menus | menus-listbox        | ARIA needed      |
| Menu button        | `<button popovertarget>` + `popover`                                  | menus-listbox        | native preferred |
| Meter              | `<meter>`                                                             | meter                | native only      |
| Radio group        | `<fieldset>` + `<legend>` + `<input type="radio">`                    | forms                | native only      |
| Slider             | `<input type="range">`                                                | carousels-sliders    | native only      |
| Slider multi-thumb | two range inputs, or the ARIA pattern when the rail is the design     | carousels-sliders    | ARIA needed      |
| Spinbutton         | `<input type="number">` with a real step, `inputmode` for mobile      | forms                | native preferred |
| Switch             | `<input type="checkbox" role="switch">`, or a plain checkbox          | forms                | native preferred |
| Table              | `<table>` + `<caption>` + `<th scope>`                                | tables               | native only      |
| Tabs               | `<details>` when panels are independent, ARIA tabs when they are not  | tabs-accordion       | ARIA needed      |
| Toolbar            | a plain group of buttons; `role="toolbar"` only for arrow-key groups  | menus-listbox        | ARIA needed      |
| Tooltip            | `popover` + `aria-describedby`, never `title` alone                   | tooltips-popovers    | native preferred |
| Tree view          | `<ul>` + `role="tree"`, no native equivalent                          | tree                 | ARIA needed      |
| Treegrid           | no native equivalent                                                  | tree                 | ARIA needed      |
| Window splitter    | `<input type="range">` between panes, or the ARIA pattern             | window-splitter      | ARIA needed      |
