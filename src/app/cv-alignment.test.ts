import fs from 'fs';
import path from 'path';
import { dictionaries } from '@/app/i18n/dictionaries';

// The site and the CV PDF it serves (~/Documentos/CV/content.mjs) must say the
// same thing about role, work mode and project names. This walks every string
// in the dictionaries and the metadata files, so drift fails the build.

type Leaf = { file: string; where: string; text: string };

function leaves(node: unknown, trail: string[], out: Leaf[], file: string) {
  if (typeof node === 'string') {
    out.push({ file, where: trail.join('.'), text: node });
  } else if (Array.isArray(node)) {
    node.forEach((v, i) => leaves(v, [...trail, String(i)], out, file));
  } else if (node && typeof node === 'object') {
    Object.entries(node).forEach(([k, v]) =>
      leaves(v, [...trail, k], out, file)
    );
  }
}

const all: Leaf[] = [];
(['es', 'en'] as const).forEach((locale) =>
  leaves(dictionaries[locale], [locale], all, 'dictionaries.ts')
);
[
  'layout.tsx',
  'manifest.ts',
  'opengraph-image.tsx',
  'site-metadata.ts',
  'contact/page.tsx',
  'projects/data.ts',
  '../../public/img/p1.svg',
  '../../public/img/p3.svg',
].forEach((f) => {
  all.push({
    file: f,
    where: f,
    text: fs.readFileSync(path.join(__dirname, f), 'utf8'),
  });
});

const find = (re: RegExp, skip?: (l: Leaf) => boolean) =>
  all
    .filter((l) => !skip?.(l))
    .filter((l) => re.test(l.text))
    .map((l) => `${l.file} ${l.where}`);

describe('CV alignment', () => {
  it('uses Backend Developer as the role, except in past positions', () => {
    const past = (l: Leaf) =>
      /^(es|en)\.experience\.entries\.[^.]+\.role$/.test(l.where);
    expect(find(/Full Stack Developer/, past)).toEqual([]);
  });

  it('says the role is Backend Developer in both locales', () => {
    expect(dictionaries.es.hero.role).toBe('Backend Developer');
    expect(dictionaries.en.hero.role).toBe('Backend Developer');
  });

  it('never says hybrid', () => {
    expect(find(/híbrido|hybrid/i)).toEqual([]);
  });

  it('states the work mode as in the CV', () => {
    expect(dictionaries.es.colophon.modeValue).toBe(
      'Remoto (abierto a reubicación)'
    );
    expect(dictionaries.en.colophon.modeValue).toBe(
      'Remote (open to relocation)'
    );
  });

  it('never says Accounting Suite', () => {
    expect(find(/Accounting Suite/)).toEqual([]);
  });

  it('only says Nexfit as the former name of Rutana', () => {
    expect(find(/(?<!antes |formerly )Nexfit/)).toEqual([]);
  });
});
