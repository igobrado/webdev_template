'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

import { inquiriesHref } from './links'
import { api, erase } from './page-drafts'

export function InquiryActions({ id, isNew }: { id: number; isNew: boolean }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const run = (request: () => Promise<unknown>, after?: () => void) =>
    startTransition(async () => {
      try {
        await request()
        after?.()
        router.refresh()
      } catch (reason) {
        toast.error((reason as Error).message)
      }
    })

  return (
    <>
      <button
        type="button"
        className="gi-action"
        disabled={isPending}
        onClick={() =>
          run(() =>
            api(
              `inquiries/${id}`,
              {},
              { method: 'PATCH', body: { status: isNew ? 'answered' : 'new' } },
            ),
          )
        }
      >
        {isNew ? 'Označi odgovorenim' : 'Vrati među nove'}
      </button>
      <button
        type="button"
        className="gi-action"
        disabled={isPending}
        onClick={() => {
          if (!confirm('Obrisati ovaj upit zauvijek? To se ne može vratiti.')) return
          run(
            () => erase(`inquiries/${id}`),
            () => router.push(inquiriesHref),
          )
        }}
      >
        Obriši
      </button>
    </>
  )
}
