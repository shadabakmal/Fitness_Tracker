import type { Core } from '@strapi/strapi';

const config: Core.Config.Middlewares = [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  // Replaced 'strapi::body' with this configuration object:
  {
    name: 'strapi::body',
    config: {
      patchKoa: true,
      multipart: true, // This enables file uploads
      formLimit: '10mb',
      jsonLimit: '10mb',
      textLimit: '10mb',
      enableTypes: ['json', 'form', 'text'],
    },
  },
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

export default config;
