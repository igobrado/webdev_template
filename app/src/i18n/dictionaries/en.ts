import type { Dictionary } from './hr'

export const en: Dictionary = {
  skip: 'Skip to content',
  nav: { label: 'Main menu', contact: 'Contact' },
  language: { label: 'Language', hr: 'Hrvatski', en: 'English' },
  footer: { rights: 'All rights reserved.' },
  notFound: {
    title: 'Page not found',
    text: 'The address may have changed or the page no longer exists.',
    home: 'Go to the home page',
  },
  contact: {
    title: 'Contact',
    intro: 'Send us a message and we will reply by e-mail.',
    name: 'Full name',
    email: 'E-mail',
    message: 'Message',
    consent: 'I agree that my details may be used to answer this enquiry.',
    submit: 'Send message',
    sending: 'Sending…',
    successTitle: 'Message sent',
    successText: 'Thank you for getting in touch. We will reply to the address you entered.',
    errors: {
      name: 'Enter your name (at least 2 characters).',
      email: 'Enter a valid e-mail address, e.g. name@example.com.',
      message: 'Enter a message (10 to 4000 characters).',
      consent: 'Please give your consent so we can reply.',
      fix: 'Check the highlighted fields.',
      tooFast: 'The message was sent too quickly. Wait a moment and send it again.',
      rateLimit: 'Too many messages in a short time. Try again in an hour.',
      generic: 'The message was not saved. Try again or write to us by e-mail.',
    },
  },
}
