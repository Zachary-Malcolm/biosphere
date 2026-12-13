import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { NAV_ITEMS, STATUS_LABEL } from './navigation';
import { usePreferences, type MotionPreference } from '../state/preferences';
import './shell.css';

function groupBySection() {
  const groups: { section: string; items: typeof NAV_ITEMS }[] = [];
  for (const item of NAV_ITEMS) {
    const g = groups.find((x) => x.section === item.section);
    if (g) g.items.push(item);
    else groups.push({ section: item.section, items: [item] });
  }
  return groups;
}
const GROUPS = groupBySection();

export function AppShell() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  // The menu is open for the page it was opened on, so navigating closes it without an effect.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === location.pathname;
  const setMenuOpen = (open: boolean) => setMenuOpenOn(open ? location.pathname : null);
  const motion = usePreferences((s) => s.motion);
  const setMotion = usePreferences((s) => s.setMotion);

  // Expose the motion override to CSS (global.css reads data-motion).
  useEffect(() => {
    document.documentElement.dataset.motion = motion;
  }, [motion]);

  // On navigation: move focus to the new page for keyboard and screen-reader users.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpenOn(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="BIOSPHERE home">
          <span className="brand__mark" aria-hidden="true" />
          BIOSPHERE
        </NavLink>
        <button
          className="btn topbar__menu"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      <nav id="site-nav" className={`rail ${menuOpen ? 'rail--open' : ''}`} aria-label="Main">
        <NavLink to="/" className="brand rail__brand" aria-label="BIOSPHERE home">
          <span className="brand__mark" aria-hidden="true" />
          BIOSPHERE
        </NavLink>
        {GROUPS.map((g) => (
          <div className="rail__group" key={g.section}>
            {g.section !== 'Explore' && g.section !== 'About' && <p className="rail__heading">{g.section}</p>}
            <ul>
              {g.items.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.to === '/'} className="rail__link">
                    <span>{item.label}</span>
                    {item.status !== 'available' && (
                      <span className={`rail__status rail__status--${item.status}`}>
                        {STATUS_LABEL[item.status]}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="rail__footer">
          <label className="rail__setting">
            <span>Motion</span>
            <select value={motion} onChange={(e) => setMotion(e.target.value as MotionPreference)}>
              <option value="system">Follow system</option>
              <option value="reduce">Reduced</option>
              <option value="full">Full</option>
            </select>
          </label>
        </div>
      </nav>

      <main id="main" ref={mainRef} tabIndex={-1} className="main">
        <Outlet />
      </main>
    </div>
  );
}
