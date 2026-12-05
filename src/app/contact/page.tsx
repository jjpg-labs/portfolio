import type { Metadata } from 'next';
import { OG_IMAGE, OG_SHARED } from '@/app/site-metadata';
import ContactClient from './ContactClient';
import { dictionaries } from '@/app/i18n/dictionaries';

const TITLE = 'Contacto | José Juan';
const DESCRIPTION =
  'Contacta con José Juan, Backend Developer, abierto a nuevas oportunidades en remoto o con reubicación, ' +
  'desde Almedina (Ciudad Real). Formulario, correo directo o llamada de 20 minutos. Respuesta en menos de 24 h.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: 'https://jjpg.dev/contact' },
  openGraph: {
    ...OG_SHARED,
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://jjpg.dev/contact',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

// FAQPage structured data for the Q&A block rendered by ContactClient. Built
// from the `es` dictionary because that is what `<html lang="es">` serves on a
// cold request — the locale switch is client-side only, so `es` is what a
// crawler always sees.
const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: dictionaries.es.contactPage.faq.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <ContactClient />
    </>
  );
}
