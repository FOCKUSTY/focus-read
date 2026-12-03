/**
 * Выбирает форму слова по русским правилам склонения.
 * @param n — число
 * @param words — [one, few, many]:
 *   one  — 1, 21, 31…  («секунда»)
 *   few  — 2, 3, 4, 22… («секунды»)
 *   many — 0, 5…20, 25…30… («секунд»)
 */
export const plural = (
  n: number,
  words: readonly [string, string, string],
): string => {
  const abs = Math.abs(n);
  const mod10 = abs % 10;
  const mod100 = abs % 100;

  if (mod100 >= 11 && mod100 <= 14) return words[2];
  if (mod10 === 1) return words[0];
  if (mod10 >= 2 && mod10 <= 4) return words[1];
  return words[2];
};
