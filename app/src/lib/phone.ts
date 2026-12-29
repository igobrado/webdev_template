/** "+385 91 234 5678" → "tel:+385912345678" */
export const telHref = (phone: string): string => `tel:${phone.replace(/[^+\d]/g, '')}`
