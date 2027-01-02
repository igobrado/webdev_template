import type { Plugin } from 'payload'

/** Zamjenjuje Payloadov izbornik gornjom trakom i dodaje ekran za uređivanje. */
export const cmsPlugin: Plugin = (config) => ({
  ...config,
  admin: {
    ...config.admin,
    components: {
      ...config.admin?.components,
      Nav: '@/cms/admin/Nothing#Nothing',
      header: ['@/cms/admin/FormBar#FormBar'],
      views: {
        ...config.admin?.components?.views,
        write: { Component: '@/cms/admin/PageEditView#PageEditView', path: '/uredi' },
      },
    },
  },
})
