import fs from 'fs';
import path from 'path';
import { metadata as layoutMetadata } from './layout';
import manifest from './manifest';
import { SITE_TITLE, SITE_DESCRIPTION, OG_IMAGE } from './site-metadata';
import { metadata as projects } from './projects/page';
import { metadata as contact } from './contact/page';
import { metadata as skills } from './skills/page';

const read = (f: string) => fs.readFileSync(path.join(__dirname, f), 'utf8');

describe('site metadata', () => {
  it('AC1: title', () => {
    expect(SITE_TITLE).toBe(
      'José Juan Pérez — Backend Developer · PHP/Symfony · Node.js/TypeScript · PostgreSQL'
    );
    expect(layoutMetadata.title).toBe(SITE_TITLE);
    expect(layoutMetadata.openGraph?.title).toBe(SITE_TITLE);
    expect(layoutMetadata.twitter?.title).toBe(SITE_TITLE);
  });

  it('AC2: description in meta, og, twitter and JSON-LD', () => {
    expect(SITE_DESCRIPTION).toBe(
      'Backend Developer con casi 5 años de experiencia profesional, sobre todo con PHP/Symfony y, desde 2024, con Node.js/TypeScript, sobre PostgreSQL y MySQL.'
    );
    expect(layoutMetadata.description).toBe(SITE_DESCRIPTION);
    expect(layoutMetadata.openGraph?.description).toBe(SITE_DESCRIPTION);
    expect(layoutMetadata.twitter?.description).toBe(SITE_DESCRIPTION);
    expect(read('layout.tsx')).toMatch(
      /description: SITE_DESCRIPTION,\n\s+email/
    );
  });

  it('AC3: manifest description', () => {
    expect(manifest().description).toBe(
      'Backend Developer · PHP/Symfony · Node.js/TypeScript · PostgreSQL'
    );
  });

  it('AC4: OG image copy', () => {
    const src = read('opengraph-image.tsx');
    expect(src).toContain('PHP/SYMFONY · NODE.JS/TYPESCRIPT · POSTGRESQL');
    expect(src.replace(/\s+/g, ' ')).toContain(
      'Casi 5 años de experiencia profesional, sobre todo con PHP/Symfony y, desde 2024, con Node.js/TypeScript.'
    );
    expect(src).not.toMatch(/React|Next\.js/i);
  });

  describe.each([
    ['projects', projects],
    ['contact', contact],
    ['skills', skills],
  ])('AC5: /%s', (_name, md) => {
    it('has its own twitter card and the shared OG', () => {
      expect(md.twitter).toMatchObject({
        card: 'summary_large_image',
        title: md.title,
        description: md.description,
        images: [OG_IMAGE],
      });
      expect(md.openGraph).toMatchObject({
        type: 'website',
        siteName: 'José Juan Pérez — jjpg.dev',
        locale: 'es_ES',
        title: md.title,
        description: md.description,
        images: [OG_IMAGE],
      });
    });
  });
});
