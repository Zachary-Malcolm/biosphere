import { useEffect, type ReactNode } from 'react';
import './layout.css';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title === 'BIOSPHERE' ? title : `${title} · BIOSPHERE`;
  }, [title]);
}

/** A visualisation stage plus a persistent details panel (stacks below 1100 px). */
export function StageLayout({
  stage,
  panel,
  panelLabel,
}: {
  stage: ReactNode;
  panel: ReactNode;
  panelLabel: string;
}) {
  return (
    <div className="stage-layout">
      <section className="stage-layout__stage">{stage}</section>
      <aside className="stage-layout__panel" aria-label={panelLabel}>
        {panel}
      </aside>
    </div>
  );
}

/** A readable single-column page for text content. */
export function ContentPage({ children }: { children: ReactNode }) {
  return <div className="content-page">{children}</div>;
}
