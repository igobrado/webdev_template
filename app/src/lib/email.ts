import type { Payload } from 'payload'

import type { Inquiry } from '@/payload-types'
import { absoluteUrl, SITE_NAME } from './site'

/**
 * Obavijest vlasniku o novom upitu. Greška slanja se samo logira: upit je već spremljen.
 * Pošiljatelju se namjerno ne šalje potvrda: adresu u javnu formu može upisati bilo tko.
 */
export async function notifyOwner(payload: Payload, inquiry: Inquiry): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const to = settings.inquiryNotifyTo || process.env.INQUIRY_NOTIFY_TO
  if (!to) {
    payload.logger.warn('Upit je spremljen, ali nije zadan primatelj obavijesti.')
    return
  }
  try {
    await payload.sendEmail({
      to,
      replyTo: inquiry.email,
      subject: `Novi upit: ${inquiry.name.replace(/\s+/g, ' ')} · ${SITE_NAME}`,
      // samo tekst: sadržaj dolazi iz javne forme
      text: [
        `Ime: ${inquiry.name}`,
        `E-mail: ${inquiry.email}`,
        '',
        inquiry.message,
        '',
        `U adminu: ${absoluteUrl(`/admin/collections/inquiries/${inquiry.id}`)}`,
      ].join('\n'),
    })
  } catch (err) {
    payload.logger.error({ err }, 'Slanje obavijesti o upitu nije uspjelo')
  }
}
