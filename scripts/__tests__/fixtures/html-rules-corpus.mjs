/** Labeled pairs for the five HTML guardrails added in the styleguide-html plan. */

const HTML = "rule-styleguide-html";
const PAGE = "page.html";
const DOC =
  '<!DOCTYPE html>\n<html>\n<head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width" />\n<title>Page</title>\n</head>\n<body>\n<nav><a href="/">Home</a></nav>\n<main>Content</main>\n</body>\n</html>\n';

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const HTML_RULES_CORPUS = [
  {
    rule: "html-boilerplate",
    skill: HTML,
    label: "bad",
    fileName: PAGE,
    why: "a page missing doctype, charset, viewport and title",
    code: "<main>Content</main>\n",
  },
  {
    rule: "html-boilerplate",
    skill: HTML,
    label: "good",
    fileName: PAGE,
    why: "a complete page, without lang (owned by a11y-html-lang)",
    code: DOC,
  },
  {
    rule: "html-valid-nesting",
    skill: HTML,
    label: "bad",
    fileName: PAGE,
    why: "a block element inside p",
    code: "<main><p><div>Block</div></p></main>\n",
  },
  {
    rule: "html-valid-nesting",
    skill: HTML,
    label: "good",
    fileName: PAGE,
    why: "paragraphs and list items are nested correctly",
    code: "<main><p>Text</p><ul><li>One</li></ul></main>\n",
  },
  {
    rule: "html-no-obsolete-elements",
    skill: HTML,
    label: "bad",
    fileName: PAGE,
    why: "center is an obsolete presentational element",
    code: "<center>Title</center>\n",
  },
  {
    rule: "html-no-obsolete-elements",
    skill: HTML,
    label: "good",
    fileName: PAGE,
    why: "semantic elements replace presentational tags",
    code: "<main><p><strong>Text</strong></p></main>\n",
  },
  {
    rule: "html-img-dimensions",
    skill: HTML,
    label: "bad",
    fileName: PAGE,
    why: "an img with no width, height or aspect ratio",
    code: '<img src="photo.jpg" alt="Description" />\n',
  },
  {
    rule: "html-img-dimensions",
    skill: HTML,
    label: "good",
    fileName: PAGE,
    why: "an img with intrinsic width and height",
    code: '<img src="photo.jpg" alt="Description" width="800" height="600" />\n',
  },
  {
    rule: "html-landmarks",
    skill: HTML,
    label: "bad",
    fileName: PAGE,
    why: "a page with no navigation landmark",
    code: "<main>Content</main>\n",
  },
  {
    rule: "html-landmarks",
    skill: HTML,
    label: "good",
    fileName: PAGE,
    why: "a page with main and navigation landmarks",
    code: "<nav><a href='/'>Home</a></nav><main>Content</main>\n",
  },
];
