import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../router';
import { CONCEPTS } from '../content/concepts';

async function renderAbout() {
  const router = createMemoryRouter(routes, { initialEntries: ['/about-models'] });
  render(<RouterProvider router={router} />);
  await screen.findByRole('heading', { level: 1, name: 'About the models' });
}

describe('About the models', () => {
  it('states educational use only: not medical advice, not a lab protocol', async () => {
    await renderAbout();
    const use = screen.getByRole('region', { name: 'Educational use only' });
    expect(use).toHaveTextContent(/not medical advice/i);
    expect(use).toHaveTextContent(/not a laboratory protocol/i);
  });

  it('explains every fidelity label and both scale modes', async () => {
    await renderAbout();
    const fidelity = screen.getByRole('region', { name: 'Model fidelity labels' });
    for (const label of ['Illustrative', 'Qualitative', 'Quantitative']) {
      expect(within(fidelity).getByText(label)).toBeInTheDocument();
    }
    const scale = screen.getByRole('region', { name: 'Teaching scale and true scale' });
    expect(within(scale).getByText('Teaching scale')).toBeInTheDocument();
    expect(within(scale).getByText('True scale')).toBeInTheDocument();
  });

  it('says honestly that nothing is expert-reviewed yet, with live counts', async () => {
    await renderAbout();
    const review = screen.getByRole('region', { name: 'Review status' });
    expect(review).toHaveTextContent('No content has been expert-reviewed yet.');
    expect(review).toHaveTextContent(`Source-checked (${CONCEPTS.length} topics)`);
    expect(review).toHaveTextContent('Expert-reviewed (0 topics)');
  });

  it('lists every concept and opens its sources', async () => {
    await renderAbout();
    const section = screen.getByRole('region', { name: 'Sources for every topic' });
    for (const c of CONCEPTS) expect(within(section).getByText(c.title)).toBeInTheDocument();
    await userEvent.click(within(section).getByText('Mitochondria'));
    const details = within(section).getByText('Mitochondria').closest('details')!;
    expect(details.open).toBe(true);
    expect(within(details).getAllByRole('link', { name: /opens in a new tab/ }).length).toBeGreaterThan(0);
  });
});
