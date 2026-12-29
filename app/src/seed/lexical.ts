// Minimalni Lexical JSON za seed: odlomci, naslovi i popisi.
const text = (t: string) => ({
  type: 'text',
  text: t,
  version: 1,
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
})
const base = { direction: 'ltr', format: '', indent: 0, version: 1 }

export type LexBlock = string | { h2: string } | { h3: string } | { ul: string[] }

export function lex(blocks: LexBlock[]) {
  const children = blocks.map((b) => {
    if (typeof b === 'string') return { type: 'paragraph', children: [text(b)], ...base }
    if ('h2' in b) return { type: 'heading', tag: 'h2', children: [text(b.h2)], ...base }
    if ('h3' in b) return { type: 'heading', tag: 'h3', children: [text(b.h3)], ...base }
    return {
      type: 'list',
      listType: 'bullet',
      start: 1,
      tag: 'ul',
      children: b.ul.map((li, i) => ({
        type: 'listitem',
        value: i + 1,
        children: [text(li)],
        ...base,
      })),
      ...base,
    }
  })
  return { root: { type: 'root', children, ...base } }
}
