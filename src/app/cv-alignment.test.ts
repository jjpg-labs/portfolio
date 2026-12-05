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

  describe('experience bullets copied from the CV (content.mjs)', () => {
    const entries = (l: 'es' | 'en') => dictionaries[l].experience.entries;

    it('es: grupie bullets are the CV text', () => {
      expect(entries('es').grupie.bullets).toEqual(
        expect.arrayContaining([
          'Diseñé e implementé en PHP/Symfony el motor de facturación recurrente de partners: ciclo diario de contratos, prorrateo de cancelaciones, reglas de mínimos y recuperación ante fallos.',
          'Integré GoCardless para automatizar los cobros SEPA. En la integración de la pasarela de pagos Lemonway me encargué de los webhooks y el KYC.',
          'Creé dos librerías internas, ledgers (contabilidad y facturación con integración de Holded) y media-url (imágenes con imgproxy).',
          'En los proyectos de frontend, que no tenían tests, implanté la práctica de testing y llevé la cobertura de 0 % a más del 75 %; además, monté desde cero la suite e2e con Playwright.',
          'Desarrollé de extremo a extremo el RSVP de eventos y el frontend del resto del módulo: editor, página pública, lista de invitados, modelo de encuesta e internacionalización en/es/fr.',
          'Empecé a usar por mi cuenta un flujo de desarrollo con IA (agente revisor independiente, revisión manual y code review antes de integrar), se lo enseñé al equipo y acabamos usándolo todos.',
        ])
      );
    });

    it('es: theknot bullets are the CV text', () => {
      expect(entries('es').theknot.bullets).toEqual(
        expect.arrayContaining([
          'Diseñé e implementé parte de la integración backend de un proyecto transversal (HapiJS, GraphQL y OpenSearch sobre un índice de millones de documentos). En una arquitectura de más de 8 servicios comunicados por colas de RabbitMQ, añadí listeners con sus endpoints y esquemas, y creé resolvers GraphQL en PayloadCMS.',
          'Planifiqué y ejecuté la migración de Universal Analytics a GA4 cumpliendo el plazo límite impuesto por Google, en 2 meses y sin cortes en los informes de negocio.',
          'Con el CTO, automaticé la exportación contable B2B/B2C hacia Sage 50, eliminando más de 10 horas mensuales de trabajo manual y los errores de carga.',
          'Desarrollé funcionalidades detrás de feature flags y las validé con experimentos A/B en el gestor interno de la empresa.',
          'En proyectos con poca cobertura, añadí tests en la parte que tocaba (PHPUnit en PHP, Jest en JavaScript) y tests e2e con Playwright en un repositorio de e2e ya montado.',
        ])
      );
    });

    it('es: tigloo bullets are the CV text', () => {
      expect(entries('es').tigloo.bullets).toEqual(
        expect.arrayContaining([
          'Propuse e implementé el primer pipeline de CI/CD en GitLab de la empresa, sustituyendo un despliegue manual que exigía repetir el cambio a mano en 4 máquinas desde 4 terminales simultáneas.',
          'Diseñé, desarrollé y puse en producción, en solitario, un endpoint de recepción de datos de consumo musical de terceros, con autenticación por token de corta expiración.',
          'Mantuve y amplié aplicaciones de una empresa de derechos musicales en PHP 5.4/5.5 y 7.4 con Symfony y AngularJS.',
        ])
      );
    });

    it('en: grupie bullets are the CV text', () => {
      expect(entries('en').grupie.bullets).toEqual(
        expect.arrayContaining([
          'Designed and implemented the recurring partner billing engine in PHP/Symfony: daily contract cycle, cancellation proration, minimum-fee rules and failure recovery.',
          'Integrated GoCardless to automate SEPA direct debit collections. On the Lemonway payment gateway integration, I handled the webhooks and KYC.',
          'Created two internal libraries, ledgers (accounting and invoicing with Holded integration) and media-url (images via imgproxy).',
          'In the frontend projects, which had no tests, I established testing practice and took coverage from 0% to over 75%; I also built the e2e suite with Playwright from scratch.',
          'Built event RSVP end to end and the frontend for the rest of the events module: editor, public page, guest list, survey model and en/es/fr internationalization.',
          'Started using an AI-assisted workflow on my own (independent reviewer agent, manual review and code review before merging), showed it to the team, and it became how we all worked.',
        ])
      );
    });

    it('en: theknot bullets are the CV text', () => {
      expect(entries('en').theknot.bullets).toEqual(
        expect.arrayContaining([
          'Designed and implemented part of the backend integration of a cross-team project (HapiJS, GraphQL and OpenSearch over an index of millions of documents). In an architecture of 8+ services communicating through RabbitMQ queues, I added listeners with their endpoints and schemas, and created GraphQL resolvers in PayloadCMS.',
          "Planned and carried out the Universal Analytics to GA4 migration meeting Google's hard deadline, in 2 months and with no gap in business reports.",
          'With the CTO, automated B2B/B2C accounting exports to Sage 50, removing 10+ hours of manual work per month and the data-loading errors.',
          "Developed features behind feature flags and validated them with A/B experiments in the company's in-house experiment manager.",
          'In projects with low coverage, I added tests to the parts I worked on (PHPUnit for PHP, Jest for JavaScript) and Playwright e2e tests to an existing e2e repository.',
        ])
      );
    });

    it('en: tigloo bullets are the CV text', () => {
      expect(entries('en').tigloo.bullets).toEqual(
        expect.arrayContaining([
          "Proposed and implemented the company's first GitLab CI/CD pipeline, replacing a manual deploy that meant repeating the change by hand across 4 machines from 4 simultaneous terminals.",
          'Designed, developed and put into production, on my own, an endpoint for receiving third-party music consumption data, with short-lived token authentication.',
          'Maintained and extended applications for a music rights company in PHP 5.4/5.5 and 7.4 with Symfony and AngularJS.',
        ])
      );
    });

    it('keeps The Knot bullets in the CV order (flags before tests, GA4 before flags)', () => {
      (['es', 'en'] as const).forEach((l) => {
        const b = entries(l).theknot.bullets;
        const at = (re: RegExp) => b.findIndex((x) => re.test(x));
        const order = [
          /HapiJS/,
          /GA4/,
          /Sage 50/,
          /feature flags/,
          /PHPUnit/,
        ].map(at);
        expect(order).toEqual([...order].sort((x, y) => x - y));
        expect(order.every((i) => i >= 0)).toBe(true);
      });
    });

    it('has no trace of the old experience bullets', () => {
      const own = (l: Leaf) => !/^(es|en)\.experience\.entries\./.test(l.where);
      expect(
        find(
          /Ayudé en la integración|Helped integrate|Implementación de flujos|ruta nueva|new route|pérdida de continuidad|Mantenimiento y evolución|Maintenance and evolution/i,
          own
        )
      ).toEqual([]);
    });
  });

  it('says the call is 20 min, never half an hour', () => {
    expect(find(/media hora|half an hour/i)).toEqual([]);
    expect(dictionaries.es.contactPage.subtitle).toContain('20 min');
    expect(dictionaries.en.contactPage.subtitle).toContain('20 min');
  });

  it('never says Docker or React Admin', () => {
    expect(find(/Docker|React Admin/)).toEqual([]);
  });

  it('keeps the skills copy to what the CV says, only deleting', () => {
    const es = dictionaries.es.skillsPage;
    const en = dictionaries.en.skillsPage;
    expect(es.categoryIntros['Front-End']).toBe(
      'React con Next.js y TypeScript es donde construyo casi todo el producto visible. Fuera de la web, la app móvil de Rutana (antes Nexfit) está en Expo con React Native y funciona offline-first: el mismo modelo mental, otra caja de herramientas.'
    );
    expect(en.categoryIntros['Front-End']).toBe(
      'React with Next.js and TypeScript is where I build almost all of the visible product. Off the web, the Rutana (formerly Nexfit) mobile app runs on Expo with React Native and works offline-first: same mental model, different toolbox.'
    );
    expect(es.categoryIntros['Infraestructura']).toBe(
      'Lo suficiente para llevar a producción lo que construyo y mantenerlo vivo. Playwright para las pruebas que de verdad detectan regresiones (en Grupie Labs monté desde cero la suite e2e). RabbitMQ lo he usado en una arquitectura de más de 8 servicios ya montada, donde añadí listeners con sus endpoints y esquemas. En Tigloo propuse e implementé el primer pipeline de CI/CD de la empresa. Kubernetes, AWS y Terraform aparecen en el contexto de proyectos en los que he trabajado: los he visto y tocado, pero no los ofrezco como especialidad.'
    );
    expect(en.categoryIntros['Infraestructura']).toBe(
      "Enough to take what I build to production and keep it alive. Playwright for the tests that actually catch regressions (at Grupie Labs I built the e2e suite from scratch). I have used RabbitMQ in an existing architecture of 8+ services, where I added listeners with their endpoints and schemas. At Tigloo I proposed and built the company's first CI/CD pipeline. Kubernetes, AWS and Terraform show up in the context of projects I have worked on: I have seen and touched them, but I do not offer them as a specialty."
    );
    expect(es.levelNote.body).toBe(
      '«Avanzado» es trabajo real y continuado. «Intermedio» significa que lo he usado en proyectos concretos y sigo abriendo la documentación para lo raro. Preferí una lista corta y honesta a una larga que no dijera nada.'
    );
    expect(en.levelNote.body).toBe(
      '"Advanced" is real, sustained work. "Intermediate" means I have used it on specific projects and still open the docs for the odd cases. I chose a short honest list over a long one that said nothing.'
    );
  });
});
