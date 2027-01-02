import { editable } from '@/lib/edit'
import type { Testimonial } from '@/payload-types'

type Props = { heading?: string | null; items: Testimonial[] }

/** Izjave klijenata; dok nijedna nije objavljena, dijela nema. */
export function Testimonials({ heading, items }: Props) {
  if (items.length === 0) return null

  return (
    <section id="iskustva" className="bg-surface text-ink">
      <div className="wrap pb-section">
        <h2 className="mb-10 max-w-[12em] text-h2" {...editable('home', 'testimonials.heading')}>
          {heading}
        </h2>
        <ul>
          {items.map(({ id, quote, author, detail }) => (
            <li key={id} className="border-t border-line py-8">
              <figure className="grid gap-x-14 gap-y-4 md:grid-cols-[2fr_1fr]">
                <blockquote className="max-w-[26em] text-quote leading-[1.25] font-medium tracking-[-0.01em] whitespace-pre-line">
                  <q>
                    <span {...editable(`testimonials/${id}`, 'quote', { lines: true })}>
                      {quote}
                    </span>
                  </q>
                </blockquote>
                <figcaption>
                  <span
                    className="block font-semibold"
                    {...editable(`testimonials/${id}`, 'author')}
                  >
                    {author}
                  </span>
                  {detail && (
                    <span className="text-muted" {...editable(`testimonials/${id}`, 'detail')}>
                      {detail}
                    </span>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
