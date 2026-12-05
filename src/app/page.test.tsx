import React from 'react';
import { render, screen } from '@testing-library/react';
import HomePage from './page';
import { LocaleProvider } from '@/app/context/LocaleContext';
import { ViewportProvider } from '@/app/context/ViewportContext';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: any;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...rest }: { src: string; alt: string; [key: string]: any }) => (
    // eslint-disable-next-line @next/next/no-img-element -- mock de next/image en jsdom
    <img src={src} alt={alt} {...rest} />
  ),
}));

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <LocaleProvider>
      <ViewportProvider>{ui}</ViewportProvider>
    </LocaleProvider>
  );

describe('HomePage', () => {
  it('renders the hero section with name and title', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByRole('heading', { name: /hola, soy/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /backend sólido, frontend en react/i })
    ).toBeInTheDocument();
  });

  it('shows the CV stack in the hero line and in the colophon', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getAllByText('PHP/Symfony · Node.js/TypeScript · PostgreSQL')
    ).toHaveLength(2);
    expect(screen.getAllByText('Backend Developer').length).toBeGreaterThan(0);
    expect(
      screen.getByText('Remoto (abierto a reubicación)')
    ).toBeInTheDocument();
  });

  it('renders the availability badge', () => {
    renderWithProviders(<HomePage />);
    const matches = screen.getAllByText(/en remoto desde españa/i);
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(screen.queryAllByText(/disponible de inmediato/i)).toHaveLength(0);
  });

  it('colophon has no status row but keeps the mode row', () => {
    renderWithProviders(<HomePage />);
    expect(screen.queryByText(/^estado$/i)).toBeNull();
    expect(screen.getByText(/^modalidad$/i)).toBeInTheDocument();
  });

  it('shows the CV status of Rutana and Vereda on the home', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getAllByText('En uso real').length).toBeGreaterThan(0);
    expect(screen.getAllByText('En pausa').length).toBeGreaterThan(0);
  });

  it('renders the introduction paragraph', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByText(/lo más reciente, en grupie labs/i)
    ).toBeInTheDocument();
  });

  it('renders the "Experiencia Profesional" section with work history', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByRole('heading', { name: /experiencia profesional/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Grupie Labs')).toBeInTheDocument();
    expect(
      screen.getByText('The Knot Worldwide (ex Zankyou Weddings)')
    ).toBeInTheDocument();
    expect(screen.getByText('Tigloo')).toBeInTheDocument();
  });

  it('renders both recommendations right after the experience (ES)', () => {
    renderWithProviders(<HomePage />);
    const quote = screen.getByText(
      /si tuviera que volver a formar un equipo mañana/i
    );
    const figure = quote.closest('figure') as HTMLElement;
    expect(figure).toHaveTextContent('Roberto');
    expect(figure).toHaveTextContent(/CTO de Grupie Labs/);
    const enrique = screen
      .getByText(/es riguroso, entiende bien los sistemas complejos/i)
      .closest('figure') as HTMLElement;
    expect(enrique).toHaveTextContent('Enrique D.');
    expect(enrique).toHaveTextContent(
      'Software Architect · compañero en Zankyou y Grupie Labs'
    );
    expect(enrique.querySelector('a')).toBeNull();
    expect(figure.querySelector('a')).toBeNull();
    expect(enrique.querySelector('blockquote')?.className).toBe(
      figure.querySelector('blockquote')?.className
    );
    // Roberto first, Enrique second.
    expect(
      figure.compareDocumentPosition(enrique) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    // Placed after the last job, before the projects.
    expect(
      screen
        .getByText('Tigloo')
        .compareDocumentPosition(quote) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  describe('in English', () => {
    beforeEach(() => window.localStorage.setItem('locale', 'en'));
    afterEach(() => window.localStorage.clear());

    it('renders both recommendations translated', () => {
      renderWithProviders(<HomePage />);
      const roberto = screen
        .getByText(/if i had to put a team together again tomorrow/i)
        .closest('figure') as HTMLElement;
      const enrique = screen
        .getByText(
          "He's rigorous, has a solid grasp of complex systems, and you can trust him with the delicate parts of a project.",
          { exact: false }
        )
        .closest('figure') as HTMLElement;
      expect(roberto).toHaveTextContent('Translated from Spanish · October 2026');
      expect(enrique).toHaveTextContent('Translated from Spanish · October 2026');
      expect(enrique).toHaveTextContent(
        'Software Architect · teammate at Zankyou and Grupie Labs'
      );
    });
  });

  it('renders the CV, "Contactar" and "Ver proyectos" links', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByRole('link', { name: /descargar cv/i })
    ).toHaveAttribute('href', '/cv.pdf');
    expect(
      screen.getByRole('link', { name: /^ver proyectos$/i })
    ).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: /contactar/i })).toHaveAttribute(
      'href',
      '/contact'
    );
  });

  it('renders the key figures from the CV', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText('>75 %')).toBeInTheDocument();
    expect(screen.getByText('1M+')).toBeInTheDocument();
    expect(
      screen.getByText(/migración a GA4, dentro del plazo de Google/i)
    ).toBeInTheDocument();
  });

  it('renders the "Tecnologías Clave y Stack Principal" section', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByRole('heading', {
        name: /tecnologías clave y stack principal/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText('Back-End')).toBeInTheDocument();
    expect(screen.getByText('Front-End')).toBeInTheDocument();
    expect(screen.getByText(/datos & infra/i)).toBeInTheDocument();
  });

  it('renders the "Proyectos propios" section with featured projects', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByRole('heading', { name: /proyectos propios/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/proyectos personales, de punta a punta/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Caja')).toBeInTheDocument();
    expect(screen.getByText('Curio')).toBeInTheDocument();
    expect(screen.getByText('Vereda')).toBeInTheDocument();
    expect(screen.getByText('Rutana (antes Nexfit)')).toBeInTheDocument();
  });

  it('marks each featured project with its visible name, not the old id', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText('// caja')).toBeInTheDocument();
    expect(screen.getByText('// rutana')).toBeInTheDocument();
    expect(screen.queryByText('// accounting')).not.toBeInTheDocument();
    expect(screen.queryByText('// nexfit')).not.toBeInTheDocument();
  });

  it('renders the "Ver Todos los Proyectos" link', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByRole('link', { name: /ver todos los proyectos/i })
    ).toHaveAttribute('href', '/projects');
  });
});
