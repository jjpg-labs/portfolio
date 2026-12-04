interface ProjectCardProps {
  num: number;
  name: string;
  description: string;
  stack: string;
  status: string;
}

export default function ProjectCard({
  num,
  name,
  description,
  stack,
  status,
}: ProjectCardProps) {
  const numLabel = String(num).padStart(2, '0');
  // Marker from the visible name, without the parenthesis: «Rutana (antes Nexfit)» → rutana.
  const marker = name.replace(/\s*\(.*\)/, '').trim().toLowerCase().replace(/\s+/g, '-');

  return (
    <article className="border border-border rounded-md overflow-hidden bg-bg-surface flex flex-col hover:border-border-strong transition-colors">
      <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-border-subtle">
        <span className="font-mono text-mono-label uppercase text-text-muted">
          // {marker}
        </span>
        <span className="font-mono text-mono-label uppercase text-text-muted">
          {numLabel}
        </span>
      </div>

      <div className="px-4 py-5 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-[26px] leading-tight text-text-primary">
            {name}
          </h3>
          <span className="shrink-0 mt-1 font-mono text-mono-label uppercase text-accent border border-accent/40 rounded-xs px-2 py-0.5">
            {status}
          </span>
        </div>
        <p className="font-sans text-small text-text-secondary leading-relaxed">
          {description}
        </p>
        <p className="font-mono text-mono-label uppercase text-text-muted mt-auto pt-3 border-t border-border-subtle">
          <span className="text-accent">Stack ·</span> {stack}
        </p>
      </div>
    </article>
  );
}
