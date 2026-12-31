/** Strip markup tags left to right without a regex sanitizer. */
export function stripTags(text) {
  const input = String(text);
  let output = "";
  let index = 0;

  while (index < input.length) {
    const open = input.indexOf("<", index);

    if (open === -1) {
      output += input.slice(index);
      break;
    }

    output += input.slice(index, open);
    const close = input.indexOf(">", open + 1);

    if (close === -1) {
      output += input.slice(open);
      break;
    }

    index = close + 1;
  }

  return output;
}
