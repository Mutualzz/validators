export const urlRegex = /https:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+/g;

const openUnderscoreRegex = /(?:^|[^A-Za-z0-9])_/;

export function stripMarkdownSuffix(url: string, textBefore = "_") {
  const suffixRegex = openUnderscoreRegex.test(textBefore)
    ? /[*_~|]+$/
    : /[*~|]+$/;
  return url.replace(suffixRegex, "");
}
