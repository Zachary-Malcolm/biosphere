import { ContentPage, usePageTitle } from '../components/layout';
import './pages.css';

const PROCESSES = [
  {
    title: 'Cellular respiration',
    summary:
      'How cells release usable energy from glucose: glycolysis, pyruvate oxidation, the citric acid cycle and oxidative phosphorylation, each shown where it happens in the cell.',
  },
  {
    title: 'DNA information flow',
    summary:
      'How a DNA sequence is transcribed into RNA and translated into protein, and how small changes to the sequence can change the result.',
  },
];

export default function ProcessesPage() {
  usePageTitle('Processes');
  return (
    <ContentPage>
      <p className="eyebrow">Process Library</p>
      <h1>Processes</h1>
      <p className="muted">Guided, step-by-step journeys through the mechanisms that keep cells alive.</p>
      <ul className="process-list">
        {PROCESSES.map((p) => (
          <li key={p.title}>
            <h2>
              {p.title} <span className="badge">In development</span>
            </h2>
            <p>{p.summary}</p>
          </li>
        ))}
      </ul>
    </ContentPage>
  );
}
