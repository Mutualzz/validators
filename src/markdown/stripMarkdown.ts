import {
  BOLD_PATTERN,
  ITALIC_PATTERN,
  ITALIC_UNDERSCORE_PATTERN,
  STRIKETHROUGH_PATTERN,
  UNDERLINE_PATTERN,
} from "./formatPatterns";
import { stripMarkdownSuffix, urlRegex } from "./links";

const SPOILER_REPLACEMENT = "******";
const PROTECTED_START = "\uE000";
const PROTECTED_END = "\uE001";

type ReplaceTokens = (
  text: string,
  protect: (text: string) => string,
) => string;

export const stripMarkdown = (
  content: string,
  replaceTokens: ReplaceTokens = (text) => text,
) => {
  const protectedTexts: string[] = [];
  const protect = (text: string) =>
    `${PROTECTED_START}${protectedTexts.push(text) - 1}${PROTECTED_END}`;

  const withoutCode = content
    .replace(/```[^\n`]*\n?([\s\S]*?)```/g, (_match, code: string) =>
      protect(code.trim()),
    )
    .replace(/`([^`\n]+)`/g, (_match, code: string) => protect(code))
    .replace(/\\(?=https?:\/\/)/g, "")
    .replace(/\\([!-/:-@[-`{-~])/g, (_match, character: string) =>
      protect(character),
    )
    .replace(/\|\|[\s\S]+?\|\|/g, SPOILER_REPLACEMENT)
    .replace(/\[([^\]\n]+)\]\((?:[^()\s]+)\)/g, "$1")
    .replace(urlRegex, (rawUrl, offset: number, text: string) => {
      const url = stripMarkdownSuffix(rawUrl, text.slice(0, offset));
      return protect(url) + rawUrl.slice(url.length);
    });

  const stripped = replaceTokens(withoutCode, protect)
    .replace(/\[anim=[^\]\n]+\]([\s\S]*?)\[\/anim\]/gi, "$1")
    .replace(/\[effect=[^\]\n]+\]([\s\S]*?)\[\/effect\]/gi, "$1")
    .replace(/\[color=[^\]\n]+\]([\s\S]*?)\[\/color\]/gi, "$1")
    .replace(/^[ \t]*(?:>[ \t]?)+/gm, "")
    .replace(/^[ \t]*(?:#{1,3}|-#)[ \t]+(?=\S)/gm, "")
    .replace(/<a?:([^:>]+):\d+>/g, (_match, name: string) =>
      protect(`:${name}:`),
    )
    .replace(/:[\w+-]+:/g, (shortcode) => protect(shortcode))
    .replace(UNDERLINE_PATTERN, "$1")
    .replace(BOLD_PATTERN, "$1")
    .replace(ITALIC_PATTERN, "$1")
    .replace(ITALIC_UNDERSCORE_PATTERN, "$1")
    .replace(STRIKETHROUGH_PATTERN, "$1");

  const protectedRegex = new RegExp(
    `${PROTECTED_START}(\\d+)${PROTECTED_END}`,
    "g",
  );
  const restore = (text: string): string =>
    text.replace(protectedRegex, (_match, index: string) =>
      restore(protectedTexts[Number(index)] ?? ""),
    );
  return restore(stripped);
};
