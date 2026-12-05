import type { Metadata } from 'next';
import { OG_IMAGE, OG_SHARED } from '@/app/site-metadata';
import SkillsClient from './SkillsClient';

const TITLE = 'Skills | José Juan';
const DESCRIPTION =
  'Stack técnico de José Juan con nivel real por tecnología y el contexto en el que ha usado cada una: ' +
  'PHP/Symfony, Node.js, React/Next.js y PostgreSQL, y NestJS en proyectos propios.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: 'https://jjpg.dev/skills' },
  openGraph: {
    ...OG_SHARED,
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://jjpg.dev/skills',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function SkillsPage() {
  return <SkillsClient />;
}
