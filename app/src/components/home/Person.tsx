import type { Home } from '@/payload-types'
import { Picture } from '../Picture'

/** Osoba koja dolazi na teren predstavlja se sama; fotografija nije uvjet. */
export function Person({ texts }: { texts: Home['person'] }) {
  const name = (
    <div>
      <h2 className="text-h2">{texts?.heading}</h2>
      <p className="mt-3.5 max-w-prose whitespace-pre-line text-muted">{texts?.text}</p>
    </div>
  )

  return (
    <section id="tko" className="bg-surface">
      <div className="wrap grid items-start gap-x-16 gap-y-7 pb-section md:grid-cols-2">
        {texts?.photo ? (
          <Picture
            media={texts.photo}
            sizes="(max-width: 768px) 100vw, 610px"
            aspect="4/5"
            className="rounded-panel"
          />
        ) : (
          name
        )}
        <div className="grid gap-7">
          {texts?.photo && name}
          <p className="max-w-prose text-lead whitespace-pre-line">{texts?.story}</p>
        </div>
      </div>
    </section>
  )
}
