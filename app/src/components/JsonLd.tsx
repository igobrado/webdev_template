/** Podaci za tražilice (schema.org). `<` se kodira da tekst iz CMS-a ne može zatvoriti oznaku. */
export const JsonLd = ({ data }: { data: object }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
  />
)
