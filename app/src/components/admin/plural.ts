/** 1 promjena, 2 promjene, 5 promjena. */
export const plural = (n: number, one: string, few: string, many: string): string => {
  const [last, lastTwo] = [n % 10, n % 100]
  if (last === 1 && lastTwo !== 11) return one
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many
}
