const ESCAPABLE_CHARACTER = /^[!-/:-@[-`{-~]$/;
const ESCAPE_PLACEHOLDER = "￼";

export const isEscapableCharacter = (character: string | undefined) =>
  !!character && ESCAPABLE_CHARACTER.test(character);

const ESCAPED_LINK_START = /^https?:\/\//;

export const isEscapedLinkStart = (text: string, index: number) =>
  ESCAPED_LINK_START.test(text.slice(index, index + 8));

const findClosingBackticks = (text: string, from: number, length: number) => {
  let index = text.indexOf("`", from);

  while (index !== -1) {
    let runEnd = index;
    while (text[runEnd] === "`") runEnd++;
    if (runEnd - index === length) return index;
    index = text.indexOf("`", runEnd);
  }

  return -1;
};

export interface MarkdownTextScan {
  escapes: number[];
  codeRanges: { start: number; end: number }[];
}

export const scanMarkdownText = (text: string): MarkdownTextScan => {
  const escapes: number[] = [];
  const codeRanges: { start: number; end: number }[] = [];
  let index = 0;

  while (index < text.length) {
    const character = text[index];

    if (
      character === "\\" &&
      (isEscapableCharacter(text[index + 1]) ||
        isEscapedLinkStart(text, index + 1))
    ) {
      escapes.push(index);
      index += 2;
      continue;
    }

    if (character === "`") {
      let runEnd = index;
      while (text[runEnd] === "`") runEnd++;

      const closeStart = findClosingBackticks(text, runEnd, runEnd - index);
      if (closeStart === -1) {
        index = runEnd;
        continue;
      }

      const end = closeStart + (runEnd - index);
      codeRanges.push({ start: index, end });
      index = end;
      continue;
    }

    index++;
  }

  return { escapes, codeRanges };
};

export const findMarkdownEscapes = (text: string) =>
  scanMarkdownText(text).escapes;

export const maskMarkdownEscapes = (
  text: string,
  placeholder = ESCAPE_PLACEHOLDER,
) => {
  const escapes = findMarkdownEscapes(text);
  if (escapes.length === 0) return text;

  let masked = "";
  let cursor = 0;
  for (const escapeIndex of escapes) {
    masked += text.slice(cursor, escapeIndex) + placeholder + placeholder;
    cursor = escapeIndex + 2;
  }

  return masked + text.slice(cursor);
};

export const maskMarkdownEscapesAndCode = (
  text: string,
  placeholder = ESCAPE_PLACEHOLDER,
) => {
  const { escapes, codeRanges } = scanMarkdownText(text);
  if (escapes.length === 0 && codeRanges.length === 0) return text;

  const characters = text.split("");
  const ranges = [
    ...escapes.map((start) => ({ start, end: start + 2 })),
    ...codeRanges,
  ];

  for (const { start, end } of ranges) {
    for (let i = start; i < end; i++) {
      if (characters[i] !== "\n") characters[i] = placeholder;
    }
  }

  return characters.join("");
};
