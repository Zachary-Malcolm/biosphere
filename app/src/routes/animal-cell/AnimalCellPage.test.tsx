import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../../router';

// jsdom has no WebGL, so the page shows its fallback: a list of structures that opens each concept.
async function openAnimalCell() {
  const router = createMemoryRouter(routes, { initialEntries: ['/cells/animal'] });
  render(<RouterProvider router={router} />);
  return screen.findByRole('heading', { level: 2, name: '3D view unavailable' });
}

describe('animal cell page (no WebGL)', () => {
  it('lists every structure and opens its concept with sources', async () => {
    await openAnimalCell();
    const list = screen.getByRole('navigation', { name: 'Cell structures' });
    expect(within(list).getAllByRole('button')).toHaveLength(15);

    // Overview first.
    expect(screen.getByRole('heading', { level: 2, name: 'Animal cell' })).toBeInTheDocument();

    await userEvent.click(within(list).getByRole('button', { name: 'Mitochondria' }));
    expect(screen.getByRole('heading', { level: 2, name: /Mitochondria/ })).toBeInTheDocument();
    expect(within(list).getByRole('button', { name: 'Mitochondria' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('link', { name: /4\.3 Eukaryotic Cells/ })).toBeInTheDocument();
    expect(screen.getByText('Selected: Mitochondria')).toBeInTheDocument();
    // Without 3D there is no "Frame in view" control (no dead controls).
    expect(screen.queryByRole('button', { name: /Frame in view/ })).toBeNull();
  });

  it('Escape and the back button return to the whole cell; related links navigate', async () => {
    await openAnimalCell();
    const list = screen.getByRole('navigation', { name: 'Cell structures' });
    await userEvent.click(within(list).getByRole('button', { name: 'Golgi apparatus' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('heading', { level: 2, name: 'Animal cell' })).toBeInTheDocument();

    await userEvent.click(within(list).getByRole('button', { name: 'Golgi apparatus' }));
    await userEvent.click(within(screen.getByRole('article')).getByRole('button', { name: 'Vesicles' }));
    expect(screen.getByRole('heading', { level: 2, name: /Vesicles/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Back to whole cell/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Animal cell' })).toBeInTheDocument();
  });
});
