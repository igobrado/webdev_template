import { editable } from '@/cms/protocol'
import type { Home } from '@/payload-types'
import { PhotoEditor } from '@/cms/page/EditControls'
import { Picture } from '../Picture'

type Props = { texts: Home['person']; editing?: boolean }

/** Osoba koja dolazi na teren predstavlja se sama; fotografija nije uvjet. */
export function Person({ texts, editing }: Props) {
  const hasPhoto = Boolean(texts?.photo) || editing
  const name = (
    <div>
      <h2 className="text-h2" {...editable('home', 'person.heading')}>
        {texts?.heading}
      </h2>
      <p
        className="mt-4 max-w-prose whitespace-pre-line text-muted"
        {...editable('home', 'person.text', { lines: true })}
      >
        {texts?.text}
      </p>
    </div>
  )

  return (
    <section id="tko" className="bg-surface text-ink">
      <div
        className={`wrap grid gap-x-14 gap-y-8 pb-section ${hasPhoto ? 'items-center md:grid-cols-[5fr_7fr]' : 'items-start md:grid-cols-2'}`}
      >
        {hasPhoto ? (
          <PhotoEditor
            on={editing}
            target="home:person.photo"
            hint="Najbolje uspravna: vi na terenu, uz instrument."
            isEmpty={!texts?.photo}
            className="aspect-4/5"
          >
            <Picture
              media={texts?.photo}
              sizes="(max-width: 768px) 100vw, 510px"
              aspect="4/5"
              className="rounded-photo"
            />
          </PhotoEditor>
        ) : (
          name
        )}
        <div className="grid gap-6">
          {hasPhoto && name}
          <p
            className="max-w-prose text-lead whitespace-pre-line"
            {...editable('home', 'person.story', { lines: true })}
          >
            {texts?.story}
          </p>
        </div>
      </div>
    </section>
  )
}
