import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../router';
import { NAV_ITEMS } from './navigation';
import { usePreferences } from '../state/preferences';

function renderAt(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

describe('AppShell navigation', () => {
  it('lists every section in the main navigation', () => {
    renderAt();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    for (const item of NAV_ITEMS) {
      expect(within(nav).getByRole('link', { name: new RegExp(`^${item.label}`) })).toHaveAttribute(
        'href',
        item.to,
      );
    }
  });

  it('every nav destination renders a page with a level-1 heading (no dead links)', async () => {
    for (const item of NAV_ITEMS.filter((n) => n.to !== '/cells/animal')) {
      const router = renderAt(item.to);
      expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
      expect(router.state.location.pathname).toBe(item.to);
      cleanup();
    }
  });

  it('is keyboard navigable: skip link first, then nav links in order, Enter follows a link', async () => {
    const user = userEvent.setup();
    const router = renderAt();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();

    const nav = screen.getByRole('navigation', { name: 'Main' });
    const navLinks = within(nav).getAllByRole('link');
    // Then the top-bar brand and Menu button (hidden by CSS on desktop; jsdom ignores CSS), then the rail brand.
    await user.tab();
    await user.tab();
    await user.tab();
    expect(navLinks[0]).toHaveFocus();

    const about = within(nav).getByRole('link', { name: 'About the models' });
    about.focus();
    await user.keyboard('{Enter}');
    expect(router.state.location.pathname).toBe('/about-models');
    expect(await screen.findByRole('heading', { level: 1, name: 'About the models' })).toBeInTheDocument();
  });

  it('marks the current page in the navigation', async () => {
    renderAt('/processes');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: /^Processes/ })).toHaveAttribute('aria-current', 'page');
  });

  it('moves focus to the main region after navigation', async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: /^Processes/ }),
    );
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('motion setting is a working control', async () => {
    const user = userEvent.setup();
    renderAt();
    await user.selectOptions(screen.getByLabelText('Motion'), 'reduce');
    expect(usePreferences.getState().motion).toBe('reduce');
    expect(document.documentElement.dataset.motion).toBe('reduce');
  });

  it('mobile menu button toggles and Escape closes it', async () => {
    const user = userEvent.setup();
    renderAt();
    const button = screen.getByRole('button', { name: 'Menu' });
    await user.click(button);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows a not-found page for unknown addresses', async () => {
    renderAt('/no-such-page');
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });

  it('animal cell page shows an honest fallback when WebGL is unavailable (jsdom has none)', async () => {
    renderAt('/cells/animal');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Explore an animal cell' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '3D view unavailable' })).toBeInTheDocument();
  });
});
