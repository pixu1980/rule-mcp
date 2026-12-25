/**
 * Annotated convention-correct tree for the file-tree verification fixture.
 * Each key is a project-relative path; the comment names what the path shows.
 */
export const ANNOTATED_FILE_TREE = {
  // Single entry HTML under src/.
  "src/index.html": "<main></main>\n",
  // Main JS barrel.
  "src/index.js": 'export * from "./components/TodoList/index.js";\n',
  // Component folder: PascalCase folder, index barrel, underscore component and styles.
  "src/components/TodoList/index.js": 'export { TodoList } from "./_TodoList.js";\n',
  "src/components/TodoList/_TodoList.js": "export function TodoList() {}\n",
  "src/components/TodoList/_TodoList.css": '[data-part="todo-list"] { display: flex; }\n',
  // Tests live under __tests__ beside the component.
  "src/components/TodoList/__tests__/_TodoList.test.js": 'import { TodoList } from "../_TodoList.js";\n\nexport { TodoList };\n',
  // Helper folder: kebab-case folder, index barrel, underscore helper and tests.
  "src/helpers/index.js": 'export { formatDate } from "./_formatDate.js";\n',
  "src/helpers/_formatDate.js": "export function formatDate() {}\n",
  "src/helpers/__tests__/_formatDate.test.js": 'import { formatDate } from "../_formatDate.js";\n\nexport { formatDate };\n',
  // Fixture lives beside the test that uses it.
  "src/helpers/__tests__/_formatDate.fixture.js": 'export const sampleDate = "2026-01-01";\n',
};
