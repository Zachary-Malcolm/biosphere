import { Link } from 'react-router';
import { usePageTitle } from '../components/layout';
import { NAV_ITEMS, STATUS_LABEL } from '../app/navigation';
import './pages.css';

const EXPERIENCES = NAV_ITEMS.filter((n) => n.to !== '/' && n.to !== '/about-models');

export default function HomePage() {
  usePageTitle('BIOSPHERE');
  return (
    <div className="home">
      <section className="home__hero">
        <p className="eyebrow">Interactive biology encyclopedia</p>
        <h1>Watch how life works.</h1>
        <p className="home__lede">
          Explore cells in 3D, step through the processes that keep them alive, and change the conditions in
          simplified models to see what happens. Every model tells you what it shows, what it leaves out, and
          where the science comes from.
        </p>
        <div className="home__actions">
          <Link to="/cells/animal" className="btn btn--primary">
            Explore the animal cell
          </Link>
          <Link to="/about-models" className="btn">
            How our models work
          </Link>
        </div>
      </section>

      <section aria-labelledby="explore-heading">
        <h2 id="explore-heading" className="home__section-title">
          What you can explore
        </h2>
        <ul className="cards">
          {EXPERIENCES.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className={`card card--${item.status}`}>
                <span className="card__top">
                  <span className="card__section">{item.section}</span>
                  <span className={`badge badge--${item.status}`}>{STATUS_LABEL[item.status]}</span>
                </span>
                <span className="card__title">{item.label}</span>
                <span className="card__summary">{item.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
