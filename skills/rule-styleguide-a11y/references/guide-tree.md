# Tree Views & Treegrids Guide

> **Scope:** Hierarchical trees and editable treegrids | **WCAG:** 1.3.1, 2.1.1, 2.4.3, 4.1.2

| APG pattern | Native first                                 | Verdict     |
| ----------- | -------------------------------------------- | ----------- |
| Tree view   | `<ul>` + `role="tree"`, no native equivalent | ARIA needed |
| Treegrid    | no native equivalent                         | ARIA needed |

## Native first

There is no native HTML tree widget. A read-only hierarchy is better served by
nested lists or links. When the interaction needs expand, collapse, selection
and arrow-key navigation, use the APG tree roles on top of a nested list, with
each visible item as a treeitem. A treegrid adds grid semantics when rows are
also columns of data that users can navigate and edit.

## Keyboard contract

| Component | Keys                                                                                                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tree view | Up/Down moves between visible items; Right expands a closed item or moves to its first child; Left collapses an open item or moves to its parent; Home/End jump to first/last; Enter/Space activates or selects; typeahead finds an item |
| Treegrid  | Arrow keys move between cells; Right/Left expand, collapse or move between parent and child; Home/End jump within the row; Ctrl+Home/End jump to the grid corners; Enter edits a cell or activates the item                              |

Only the active treeitem or gridcell is in the tab order. Focus moves with
roving `tabindex`; collapsed descendants are hidden from the accessibility tree
and from keyboard navigation.

## ARIA state table

| Attribute                                                          | Where it goes                                 | Meaning                                                 |
| ------------------------------------------------------------------ | --------------------------------------------- | ------------------------------------------------------- |
| `role="tree"`                                                      | The container around the treeitems            | The whole tree has one accessible name                  |
| `role="treeitem"`                                                  | Each visible item                             | One node in the hierarchy                               |
| `aria-expanded`                                                    | Parent treeitems with children                | Whether the children are shown; omit on leaves          |
| `aria-level`                                                       | Each treeitem (when not derived from nesting) | Depth in the hierarchy                                  |
| `aria-selected`                                                    | Selectable treeitems                          | Current selection, separate from focus                  |
| `aria-checked`                                                     | Checkable treeitems                           | Checked, unchecked or mixed state                       |
| `role="grid"`, `row`, `gridcell`, `columnheader`, `rowheader`      | Treegrid pieces                               | Rows and columns of the grid                            |
| `aria-rowindex`, `aria-colindex`, `aria-rowcount`, `aria-colcount` | Treegrid cells and rows                       | Position and total when the visible grid is virtualized |

## Failure modes

- A flat list of treeitems has no nesting, no `aria-level` and no parent-child
  relationship in the DOM.
- A closed parent keeps its children focusable or readable by a screen reader.
- Every treeitem has `tabindex="0"`, so Tab walks the whole tree instead of one
  stop with arrow navigation.
- `aria-expanded` stays `"false"` after the branch opens.
- A treegrid exposes grid roles but has no row or column structure, or its cells
  move focus without updating the active descendant.
- Editing in a treegrid is pointer-only and Escape does not cancel the edit.

## Manual test

Use only the keyboard to expand, collapse and select nested items; confirm focus
stays on the active item and Tab leaves the tree in one step. With a screen
reader, check that each item announces its level, expanded state and selection,
and that a treegrid announces row and column position and edit state. Automation
cannot verify that the announced hierarchy matches the user's mental model.
