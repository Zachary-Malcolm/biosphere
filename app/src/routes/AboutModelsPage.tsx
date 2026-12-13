import { Link } from 'react-router';
import { ContentPage, usePageTitle } from '../components/layout';
import { FIDELITY_TEXT, type Fidelity } from '../components/FidelityBadge';
import { SourceList } from '../components/sources/SourceList';
import { SOURCE_STATUS_LABEL } from '../components/sources/Citation';
import { CONCEPTS } from '../content/concepts';
import { SOURCES } from '../content/sources';
import './pages.css';
import '../components/FidelityBadge.css';
import '../components/sources/sources.css';

const FIDELITIES: Fidelity[] = ['illustrative', 'qualitative', 'quantitative'];

const REVIEW_TEXT = {
  draft: 'Written but not yet checked claim by claim.',
  source_checked: 'Every claim has been matched to a cited source that we have read.',
  expert_reviewed: 'Checked by a named subject expert, who is credited on the page.',
} as const;

const count = <T extends string>(items: { [k: string]: unknown }[], key: string, value: T) =>
  items.filter((i) => i[key] === value).length;

export default function AboutModelsPage() {
  usePageTitle('About the models');
  const reviewCounts = (Object.keys(REVIEW_TEXT) as (keyof typeof REVIEW_TEXT)[]).map((k) => ({
    status: k,
    n: count(CONCEPTS, 'reviewStatus', k),
  }));
  const sourceCounts = (['verified', 'candidate', 'blocked'] as const).map((s) => ({
    status: s,
    n: count(SOURCES, 'status', s),
  }));

  return (
    <ContentPage>
      <div className="about">
        <p className="eyebrow">About</p>
        <h1>About the models</h1>
        <p>
          BIOSPHERE uses 3D scenes and simplified simulations to help you understand biology. They are
          teaching models: they make mechanisms easier to see, but they are not exact copies of real cells.
        </p>

        <nav aria-label="On this page" className="about__toc">
          <ul>
            <li>
              <a href="#use">Educational use only</a>
            </li>
            <li>
              <a href="#fidelity">Model fidelity labels</a>
            </li>
            <li>
              <a href="#scale">Teaching scale and true scale</a>
            </li>
            <li>
              <a href="#review">Review status</a>
            </li>
            <li>
              <a href="#sources">How we choose sources</a>
            </li>
            <li>
              <a href="#by-concept">Sources for every topic</a>
            </li>
          </ul>
        </nav>

        <section id="use" aria-labelledby="use-heading">
          <h2 id="use-heading">Educational use only</h2>
          <p>
            BIOSPHERE is for learning. It is <strong>not medical advice</strong> and must not be used to
            diagnose or treat anything. It is <strong>not a laboratory protocol</strong>: it never gives
            instructions for growing, handling or modifying organisms. The models are simplified on purpose,
            and each one lists what it leaves out.
          </p>
        </section>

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
          <p>
            A label is only raised with evidence: a quantitative model must show the reference data it was
            checked against. Everything in BIOSPHERE today is <strong>illustrative</strong>.
          </p>
        </section>

        <section id="scale" aria-labelledby="scale-heading">
          <h2 id="scale-heading">Teaching scale and true scale</h2>
          <p>
            The parts of a cell differ in size by more than a thousand times. In our animal cell, the whole
            cell is about 20 micrometres (µm) across, while a microtubule is only about 25 nanometres (nm)
            wide, nearly a thousand times narrower. Ribosomes are similarly tiny: a bacterial ribosome
            measures about 20–30 nm.
          </p>
          <ul>
            <li>
              <strong>Teaching scale</strong> (the default) draws the smallest parts about four times larger
              so you can see and select them. Counts are also reduced: for example, the model shows 16
              mitochondria, where a mammalian cell is estimated to have roughly 1,000–10,000.
            </li>
            <li>
              <strong>True scale</strong> draws them at their real size. Ribosomes almost vanish and
              microtubules become hairlines, which is the point: it shows how much a teaching picture has to
              exaggerate.
            </li>
          </ul>
          <p>
            Every 3D view shows a scale badge saying which mode you are in. Animations are slowed down or sped
            up so you can follow them, and each scene says when sizes, counts or speeds are not to scale.
            Colours are a teaching choice too: real organelles are not these colours.
          </p>
        </section>

        <section id="review" aria-labelledby="review-heading">
          <h2 id="review-heading">Review status</h2>
          <p>Every topic shows how far its content has been checked:</p>
          <dl>
            {reviewCounts.map(({ status, n }) => (
              <div key={status}>
                <dt>
                  {status === 'source_checked'
                    ? 'Source-checked'
                    : status === 'expert_reviewed'
                      ? 'Expert-reviewed'
                      : 'Draft'}{' '}
                  <span className="muted">
                    ({n} {n === 1 ? 'topic' : 'topics'})
                  </span>
                </dt>
                <dd>{REVIEW_TEXT[status]}</dd>
              </div>
            ))}
          </dl>
          <p>
            <strong>No content has been expert-reviewed yet.</strong> Until it has, each page says so. Claims
            we could not match to a source are left out and kept on a review list rather than published.
          </p>
        </section>

        <section id="sources" aria-labelledby="sources-heading">
          <h2 id="sources-heading">How we choose sources</h2>
          <ul>
            <li>
              We use established textbooks and reference works (such as OpenStax <cite>Biology 2e</cite>,{' '}
              <cite>Cell Biology by the Numbers</cite> and NCBI references), and peer-reviewed reviews where a
              textbook is not enough.
            </li>
            <li>
              We read the page before citing it, and record the specific claims it supports. You can see them
              under each source.
            </li>
            <li>
              Every sentence is written by us. We cite facts; we do not copy text or images from sources.
            </li>
            <li>
              Each source has a status:{' '}
              {sourceCounts.map(({ status, n }, i) => (
                <span key={status}>
                  <span className={`source-status source-status--${status}`}>
                    {SOURCE_STATUS_LABEL[status]}
                  </span>{' '}
                  {n}
                  {i < sourceCounts.length - 1 ? ', ' : '. '}
                </span>
              ))}
              Only verified sources can back a published claim. Candidate sources have been found but not yet
              read in full; unchecked sources could not be opened for checking.
            </li>
          </ul>
        </section>

        <section id="by-concept" aria-labelledby="by-concept-heading">
          <h2 id="by-concept-heading">Sources for every topic</h2>
          <p>
            Open a topic to see its sources and the claims each one supports, or read it in the{' '}
            <Link to="/cells/animal">animal cell explorer</Link>.
          </p>
          {CONCEPTS.map((c) => (
            <details key={c.id} className="about__concept">
              <summary>
                {c.title}{' '}
                <span className="muted">
                  · {c.sources.length} {c.sources.length === 1 ? 'source' : 'sources'}
                </span>
              </summary>
              <SourceList sources={c.sources} />
            </details>
          ))}
        </section>
      </div>
    </ContentPage>
  );
}
