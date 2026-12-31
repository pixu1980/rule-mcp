# Menus, Toolbars & Listbox Guide

> **Scope:** Menus, menubars, menu buttons, toolbars, listboxes | **WCAG:** 1.3.1, 2.1.1, 2.1.2, 2.4.3, 4.1.2

| APG pattern      | Native first                                                          | Verdict          |
| ---------------- | --------------------------------------------------------------------- | ---------------- |
| Listbox          | `<select size>` or `<select multiple>`                                | native only      |
| Menu and menubar | `<nav>` + links for site navigation; `role="menu"` only for app menus | ARIA needed      |
| Menu button      | `<button popovertarget>` + `popover`                                  | native preferred |
| Toolbar          | a plain group of buttons; `role="toolbar"` only for arrow-key groups  | ARIA needed      |

## Native first

- Site navigation is a `<nav>` with links, not a `role="menu"`. A menu role
  promises application behavior, arrow keys and a roving focus model; a list of
  page links does not want any of that.
- A single-select list is `<select size>` or `<select multiple>`; reach for
  `role="listbox"` only when the native select cannot meet the requirement.
- A menu button is `<button popovertarget>` with a `popover` target when the
  popover is a plain disclosure. Use `aria-haspopup` and `aria-expanded` only
  when the controlled content is a real menu.
- A toolbar role is for a group of controls that share arrow-key navigation.
  A plain row of buttons is a group, not a toolbar; do not add the role unless
  arrow keys move between the controls.

## Keyboard contract

| Component        | Keys                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menu and menubar | Enter/Space or Down opens; Left/Right moves between top items; Up/Down moves items; Escape closes and returns focus; Home/End jump to first/last; typeahead selects |
| Menu button      | Enter/Space or Down opens; Escape closes and returns focus to the trigger; Tab closes without trapping                                                              |
| Toolbar          | Left/Right moves between controls in the group; Home/End jump to first/last when supported; Tab exits the toolbar                                                   |
| Listbox          | Up/Down moves the active option; Home/End jump; Space toggles or selects in a multiple list; typeahead finds an option                                              |

The menu button trigger stays in the tab order. The menu itself is not a tab
stop: focus moves into the menu when it opens and returns to the trigger when
it closes. A toolbar has one tab stop and uses roving `tabindex` inside it.

## ARIA state table

| Attribute               | Use                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| `aria-haspopup`         | Declares that a button opens a menu; set `"menu"` only for a real menu                          |
| `aria-expanded`         | Mirrors open/closed state on the trigger; update it on every open and close                     |
| `aria-controls`         | Points from the trigger to the popup or listbox id                                              |
| `aria-activedescendant` | Points from a focused listbox or menu to the active option when focus stays on the container    |
| `aria-selected`         | Reflects selection on listbox options; in a multiple list it is separate from the active option |
| `aria-checked`          | Reflects checked state on `menuitemcheckbox` or `menuitemradio`, not on plain menu items        |
| `aria-roledescription`  | Avoid for site navigation; keep menu roles literal and predictable                              |

## Failure modes

- `role="menu"` on ordinary site navigation turns links into a keyboard maze.
- Focus stays on the trigger after opening, or Escape closes the menu without
  returning focus to the trigger.
- Hover opens a submenu but the keyboard has no path to it.
- A menu button declares `aria-expanded` and never updates it.
- A toolbar gets `role="toolbar"` while Left/Right keys do nothing.
- Listbox options are all `tabindex="0"` or every option is announced without
  its selected state.
- Hidden menu items remain focusable inside a closed popover.

## Manual test

Open and close every menu with the keyboard alone, check that Escape returns
focus to the trigger, and verify with a screen reader that the trigger announces
its expanded state and each item announces its position. Tab through a toolbar
once and confirm one stop with arrow movement inside. Move through a listbox
with arrows and confirm the active option and selected state are announced.
Automation cannot verify that focus returns to the right control or that a menu
feels like a menu to a screen reader user.
