/** Annotated naming fixture tree: component folder, helper folder and tests. */
export const NAMING_TREE = [
  {
    path: "src/components/TodoItem/index.js",
    role: "component barrel",
    code: 'export { TodoItem } from "./_TodoItem.js";\n',
  },
  {
    path: "src/components/TodoItem/_TodoItem.js",
    role: "component",
    code: "export class TodoItem extends HTMLElement {}\n",
    isComponent: true,
  },
  {
    path: "src/components/TodoItem/_TodoItem.css",
    role: "component stylesheet",
    code: '[data-part="todo-item"] { display: flex; }\n',
  },
  {
    path: "src/components/TodoItem/_TodoItem.consts.js",
    role: "component constants",
    code: "export const MAX_ITEMS = 10;\n",
  },
  {
    path: "src/components/TodoItem/_TodoItem.helpers.js",
    role: "component helpers",
    code: 'export function formatLabel() { return "Todo"; }\n',
  },
  {
    path: "src/components/TodoItem/_TodoItem.types.js",
    role: "component types",
    code: 'export const ITEM_TYPE = "todo";\n',
  },
  {
    path: "src/components/TodoItem/__tests__/_TodoItem.test.js",
    role: "component test",
    code: "export const CHECK = true;\n",
  },
  {
    path: "src/helpers/index.js",
    role: "helper barrel",
    code: 'export { formatDate } from "./_formatDate.js";\n',
  },
  {
    path: "src/helpers/_formatDate.js",
    role: "helper",
    code: 'export function formatDate() { return "2026-01-19"; }\n',
  },
  {
    path: "src/helpers/__tests__/_formatDate.test.js",
    role: "helper test",
    code: "export const CHECK = true;\n",
  },
];
