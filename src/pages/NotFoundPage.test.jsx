import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import NotFoundPage from './NotFoundPage';

// Owner's redesign, 2026-12-14: the page says only that nothing is here. The tabs in the bottom
// bar (SiteLayout) take the visitor home or to the case studies, so the page adds no buttons.
describe('NotFoundPage', () => {
  it('shows a level-one heading saying the page was not found, and one line under it', () => {
    renderNotFoundPage();

    expect(screen.getByRole('heading', { level: 1, name: /not found/i })).toBeInTheDocument();
    expect(screen.getByText('There is no page at this address.')).toBeInTheDocument();
  });

  it('adds no links of its own', () => {
    renderNotFoundPage();

    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});

function renderNotFoundPage() {
  return render(
    <MemoryRouter initialEntries={['/no-such-page']}>
      <NotFoundPage />
    </MemoryRouter>,
  );
}
