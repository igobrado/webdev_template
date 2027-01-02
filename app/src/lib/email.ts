import type { Payload } from 'payload'

import type { Inquiry } from '@/payload-types'
import { isEmail } from './contact-schema'
import { absoluteUrl, SITE_NAME } from './site'

const oneLine = (value: string): string => value.replace(/\s+/g, ' ').slice(0, 120)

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
      // odgovor na poruku ide klijentu ako je ostavio e-mail
      ...(isEmail(inquiry.contact) && { replyTo: inquiry.contact }),
      subject: `Novi upit: ${oneLine(inquiry.sentence || inquiry.place || inquiry.contact)} · ${SITE_NAME}`,
      // samo tekst: sadržaj dolazi iz javne forme
      text: [
        ...(inquiry.sentence ? [inquiry.sentence, ''] : []),
        `Kontakt: ${inquiry.contact}`,
        ...(inquiry.place ? [`Mjesto ili čestica: ${inquiry.place}`] : []),
        ...(inquiry.message ? ['', inquiry.message] : []),
        '',
        `U adminu: ${absoluteUrl(`/admin/collections/inquiries?upit=${inquiry.id}`)}`,
      ].join('\n'),
    })
  } catch (err) {
    payload.logger.error({ err }, 'Slanje obavijesti o upitu nije uspjelo')
  }
}
