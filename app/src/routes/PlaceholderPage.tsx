import { Link } from 'react-router';
import { ContentPage, usePageTitle } from '../components/layout';
import { navItem, STATUS_LABEL } from '../app/navigation';
import './pages.css';

/** Honest placeholder for a section that is not built yet: a title, one sentence, no inert controls. */
export function PlaceholderPage({ to }: { to: string }) {
  const item = navItem(to);
  usePageTitle(item.label);
  return (
    <ContentPage>
      <p className="eyebrow">{item.section}</p>
      <h1>{item.label}</h1>
      <p>
        <span className="badge">{STATUS_LABEL[item.status]}</span>
      </p>
      <p>{item.summary}</p>
      <p className="muted">
        This section is being built. In the meantime you can{' '}
        <Link to="/cells/animal">preview the animal cell</Link>.
      </p>
    </ContentPage>
  );
}
