const REPLACEMENTS: Record<string, string> = {
  č: 'c',
  ć: 'c',
  š: 's',
  ž: 'z',
  đ: 'dj',
}

// "Vjenčanje u Đakovu" → "vjencanje-u-djakovu"
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[čćšžđ]/g, (c) => REPLACEMENTS[c] ?? c)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
