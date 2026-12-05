// Shared site metadata. Copy comes from the CV (~/Documentos/CV/content.mjs).
// Next replaces `openGraph` wholesale per route (shallow merge), so subpages
// spread OG_SHARED to keep the layout's siteName/type/locale. It also sets
// `images` explicitly: the layout has none, its image comes from opengraph-image.tsx.
export const SITE_TITLE =
  'José Juan Pérez — Backend Developer · PHP/Symfony · Node.js/TypeScript · PostgreSQL';
export const SITE_DESCRIPTION =
  'Backend Developer con casi 5 años de experiencia profesional, sobre todo con PHP/Symfony y, desde 2024, con Node.js/TypeScript, sobre PostgreSQL y MySQL.';

export const OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'José Juan — Backend Developer',
};

export const OG_SHARED = {
  type: 'website' as const,
  siteName: 'José Juan Pérez — jjpg.dev',
  locale: 'es_ES',
  images: [OG_IMAGE],
};
