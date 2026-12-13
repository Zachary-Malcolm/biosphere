import { ContentPage, usePageTitle } from '../components/layout';
import { FIDELITY_TEXT, type Fidelity } from '../components/FidelityBadge';
import './pages.css';
import '../components/FidelityBadge.css';

const FIDELITIES: Fidelity[] = ['illustrative', 'qualitative', 'quantitative'];

export default function AboutModelsPage() {
  usePageTitle('About the models');
  return (
    <ContentPage>
      <div className="about">
        <p className="eyebrow">About</p>
        <h1>About the models</h1>
        <p>
          BIOSPHERE uses 3D scenes and simplified simulations to help you understand biology. They are
          teaching models: they make mechanisms easier to see, but they are not exact copies of real cells,
          and they are not medical or laboratory tools.
        </p>

        <section id="fidelity" aria-labelledby="fidelity-heading">
          <h2 id="fidelity-heading">Model fidelity labels</h2>
          <p>Every scene and simulation carries one of three labels, so you know how much to read into it.</p>
          <dl>
            {FIDELITIES.map((f) => (
              <div key={f}>
                <dt>
                  <span className={`fidelity__chip fidelity__chip--${f}`}>{FIDELITY_TEXT[f].label}</span>
                </dt>
                <dd>{FIDELITY_TEXT[f].meaning}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="scale-heading">
          <h2 id="scale-heading">Scale and time</h2>
          <p>
            Cells contain parts that differ in size by more than a thousand times, so 3D scenes usually
            enlarge the smallest parts and show far fewer of them than a real cell has. Animations are slowed
            down or sped up so you can follow them. Each scene says when its sizes, counts or speeds are not
            to scale.
          </p>
        </section>

        <section aria-labelledby="sources-heading">
          <h2 id="sources-heading">Sources and review</h2>
          <p>
            Explanations are written by the BIOSPHERE team from cited textbooks and scientific references;
            each explanation lists its sources. Content is marked as <strong>draft</strong>,{' '}
            <strong>source-checked</strong> (every claim matched to a cited source) or{' '}
            <strong>expert-reviewed</strong> (checked by a named subject expert).
          </p>
          <p className="muted">
            No content has been expert-reviewed yet. We will say so clearly on each page until it has.
          </p>
        </section>
      </div>
    </ContentPage>
  );
}
