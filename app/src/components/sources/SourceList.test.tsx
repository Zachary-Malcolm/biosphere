import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SourceList } from './SourceList';

describe('<SourceList>', () => {
  it('shows title link, publisher, access date and status for each source', () => {
    render(
      <SourceList
        sources={[
          { sourceId: 'S-BIO2E-4.3', locator: 'The nucleus', supports: ['Claim one.', 'Claim two.'] },
          { sourceId: 'S-MBOC4', supports: ['Claim three.'] },
        ]}
      />,
    );
    const items = screen.getAllByRole('listitem').filter((li) => li.classList.contains('source-list__item'));
    expect(items).toHaveLength(2);

    const first = within(items[0]);
    const link = first.getByRole('link', { name: /4\.3 Eukaryotic Cells/ });
    expect(link).toHaveAttribute('href', 'https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(first.getByText(/OpenStax/)).toBeInTheDocument();
    expect(first.getByText(/The nucleus/)).toBeInTheDocument();
    expect(first.getByText(/accessed 13 December 2026/)).toBeInTheDocument();
    expect(first.getByText('Verified')).toBeInTheDocument();

    expect(within(items[1]).getByText('Unchecked')).toBeInTheDocument();
  });

  it('lists the supported claims behind a disclosure', async () => {
    render(<SourceList sources={[{ sourceId: 'S-BIO2E-4.3', supports: ['Claim one.', 'Claim two.'] }]} />);
    const summary = screen.getByText('What this source supports (2)');
    const details = summary.closest('details')!;
    expect(details).not.toHaveAttribute('open');
    await userEvent.click(summary);
    expect(details).toHaveAttribute('open');
    expect(screen.getByText('Claim two.')).toBeInTheDocument();
  });

  it('flags a missing source instead of rendering a dead link', () => {
    render(<SourceList sources={[{ sourceId: 'S-NOPE', supports: ['x'] }]} />);
    expect(screen.getByText('Missing source (S-NOPE)')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('says so when there are no sources', () => {
    render(<SourceList sources={[]} />);
    expect(screen.getByText('No sources listed.')).toBeInTheDocument();
  });
});
