const LETTER_RE = /[\p{L}\p{N}]/u;

export interface OrpParts {
  before: string;
  orp: string;
  after: string;
}

/**
 * Индекс ORP-символа в массиве code points (без учёта пунктуации по краям).
 * Правила: 1 буква → 0; 2–5 → 1; 6–9 → 2; 10–13 → 3; 14+ → 4.
 */
export const getORPIndex = (word: string): number => {
  const chars = [...word];
  let first = -1;
  let last = -1;

  for (let i = 0; i < chars.length; i++) {
    if (LETTER_RE.test(chars[i])) {
      if (first === -1) first = i;
      last = i;
    }
  }

  if (first === -1) return Math.floor(chars.length / 2);

  const letterCount = last - first + 1;
  let offset = 0;
  if (letterCount >= 2 && letterCount <= 5) offset = 1;
  else if (letterCount <= 9) offset = 2;
  else if (letterCount <= 13) offset = 3;
  else offset = 4;

  return Math.min(first + offset, last);
};

export const splitWordForORP = (word: string): OrpParts => {
  const chars = [...word];
  const index = getORPIndex(word);
  return {
    before: chars.slice(0, index).join(""),
    orp: chars.slice(index, index + 1).join(""),
    after: chars.slice(index + 1).join(""),
  };
};
