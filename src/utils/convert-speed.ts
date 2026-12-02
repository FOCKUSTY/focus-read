/**
 * Переводит скорость чтения из слов в минуту в миллисекунды на одно слово.
 * @param wpm — слов в минуту (должно быть > 0)
 * @returns миллисекунды на слово
 */
export const wpmToMsPerWord = (wpm: number): number => {
  if (!Number.isFinite(wpm) || wpm <= 0) {
    throw new RangeError(`wpm must be a positive finite number, got ${wpm}`);
  }

  return Math.max(1, Math.round(60_000 / wpm));
};

export const msPerWordToWpm = (ms: number): number => {
  if (!Number.isFinite(ms) || ms <= 0) {
    throw new RangeError(`ms must be a positive finite number, got ${ms}`);
  }

  return 60_000 / ms;
};
