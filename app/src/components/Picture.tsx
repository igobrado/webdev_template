import type { Media } from '@/payload-types'

const SIZES = ['thumb', 'card', 'large', 'xl'] as const

type Props = {
  /** Payload dokument slike (depth ≥ 1); sam id se ne prikazuje */
  media: Media | number | null | undefined
  /** `sizes` atribut, npr. "(max-width: 900px) 100vw, 50vw" */
  sizes: string
  /** omjer, npr. "3/2"; bez njega ostaje izvorni */
  aspect?: string
  /** najveća slika pri vrhu stranice (LCP): bez lazy loadinga */
  priority?: boolean
  className?: string
}

/** URL bez domene: Payload daje apsolutni, a relativni radi i iza proxyja. */
export const relativeUrl = (url: string): string => {
  if (!/^https?:\/\//.test(url)) return url
  const u = new URL(url)
  return u.pathname + u.search
}

export function Picture({ media, sizes, aspect, priority, className = '' }: Props) {
  if (!media || typeof media !== 'object') return null

  const variants = SIZES.flatMap((name) => {
    const size = media.sizes?.[name]
    return size?.url && size.width ? [{ url: relativeUrl(size.url), width: size.width }] : []
  })
  const src = variants.at(-1)?.url ?? (media.url ? relativeUrl(media.url) : undefined)
  if (!src) return null

  return (
    // eslint-disable-next-line @next/next/no-img-element -- srcset iz Payload veličina, Next optimizer je isključen
    <img
      src={src}
      srcSet={
        variants.length > 1 ? variants.map((v) => `${v.url} ${v.width}w`).join(', ') : undefined
      }
      sizes={sizes}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      alt={media.alt ?? ''}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={`block h-auto w-full object-cover ${className}`}
      style={{
        objectPosition: `${media.focalX ?? 50}% ${media.focalY ?? 50}%`,
        aspectRatio: aspect,
        ...(media.blurDataURL && {
          backgroundImage: `url(${media.blurDataURL})`,
          backgroundSize: 'cover',
        }),
      }}
    />
  )
}
