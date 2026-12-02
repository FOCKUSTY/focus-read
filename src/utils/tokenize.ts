type Token = { text: string; start: number; end: number };

const ATOM_RE =
  /[«„“‘"'(\[{<]*[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*(?:[.,!?;:…»“””’"')\]}>]+)?|\S/gu;

const DASH_RE = /^[—–-]+$/;
const HAS_WORD_RE = /[\p{L}\p{N}]/u;

export const tokenize = (text: string): string[] => {
  const tokens: Token[] = [];

  for (const match of text.matchAll(ATOM_RE)) {
    const start = match.index!;
    tokens.push({ text: match[0], start, end: start + match[0].length });
  }

  const output: Token[] = [];

  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];

    if (!DASH_RE.test(token.text)) {
      output.push({ ...token });
      i++;
      continue;
    }

    let text = token.text;
    let prefix = token.start;
    let suffix = token.end;
    let j = i + 1;
    while (j < tokens.length && DASH_RE.test(tokens[j].text)) {
      text += text.slice(suffix, tokens[j].start) + tokens[j].text;
      suffix = tokens[j].end;
      j++;
    }

    const previous = output[output.length - 1];
    if (previous && HAS_WORD_RE.test(previous.text)) {
      previous.text += text.slice(previous.end, prefix) + text;
      previous.end = suffix;
      i = j;
      continue;
    }

    if (j < tokens.length && !DASH_RE.test(tokens[j].text)) {
      const next = tokens[j];
      output.push({
        text: text + text.slice(suffix, next.start) + next.text,
        start: prefix,
        end: next.end,
      });
      i = j + 1;
      continue;
    }

    output.push({ text: text, start: prefix, end: suffix });
    i = j;
  }

  return output.map((t) => t.text);
};
