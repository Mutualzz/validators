const LETTER_OR_DIGIT = "[\\p{L}\\p{N}]";
const WORD_CHARACTER = "[\\p{L}\\p{N}_]";

type AtomBuilder = (excluded: string) => string;

const createContentSource = (createAtom: AtomBuilder) => {
  const singleLine = `(?:${createAtom("\\n")})+?`;
  const multiLine = `(?!\\s)(?:(?!\\n\\s*\\n)(?:${createAtom("")}))+?(?<!\\s)`;
  return `(${singleLine}|${multiLine})`;
};

const createPattern = (
  open: string,
  createAtom: AtomBuilder,
  close: string = open,
) => new RegExp(`${open}${createContentSource(createAtom)}${close}`, "gu");

const nestedPair = (marker: string, excluded: string) => {
  const edge = `(?<!${marker})${marker}(?!${marker})`;
  return `${edge}[^${marker}${excluded}]+?${edge}`;
};

const INTRAWORD_UNDERSCORE = `(?<=${LETTER_OR_DIGIT})_(?=${LETTER_OR_DIGIT})`;

export const isWordCharacter = (character: string | undefined) =>
  !!character && /[\p{L}\p{N}_]/u.test(character);

export const BOLD_PATTERN = createPattern(
  "\\*\\*",
  (excluded) => `[^*${excluded}]|${nestedPair("\\*", excluded)}`,
);
export const ITALIC_PATTERN = createPattern(
  "\\*",
  (excluded) => `[^*${excluded}]`,
);
export const UNDERLINE_PATTERN = createPattern(
  "__",
  (excluded) =>
    `[^_${excluded}]|${INTRAWORD_UNDERSCORE}|${nestedPair("_", excluded)}`,
);
export const STRIKETHROUGH_PATTERN = createPattern(
  "~~",
  (excluded) => `[^~${excluded}]|(?<!~)~(?!~)`,
);
export const ITALIC_UNDERSCORE_PATTERN = createPattern(
  `(?<!${WORD_CHARACTER})_`,
  (excluded) => `[^_${excluded}]|${INTRAWORD_UNDERSCORE}`,
  `_(?!${WORD_CHARACTER})`,
);
