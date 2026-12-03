import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import NotFoundPage from './NotFoundPage';

describe('NotFoundPage', () => {
  it('shows a level-one heading saying the page was not found, inside the blue band the header sits over', () => {
    renderNotFoundPage();

    const heading = screen.getByRole('heading', { level: 1, name: /not found/i });
    expect(heading).toBeInTheDocument();
    expect(heading.closest('.st-band')).not.toBeNull();
    expect(document.querySelector('main').firstElementChild).toHaveClass('st-band');
  });

  it('links back to the home page and to the work index with the site\'s buttons', () => {
    renderNotFoundPage();

    const homeLink = screen.getByRole('link', { name: 'Back to home' });
    const workLink = screen.getByRole('link', { name: 'Browse all work' });
    expect(homeLink).toHaveAttribute('href', '/');
    expect(workLink).toHaveAttribute('href', '/work');
    expect(homeLink).toHaveClass('st-btn');
    expect(workLink).toHaveClass('st-btn');
  });

  it('renders the contact footer', () => {
    renderNotFoundPage();

    expect(screen.getByRole('contentinfo')).toHaveAttribute('id', 'contact');
  });
});

function renderNotFoundPage() {
  return render(
    <MemoryRouter initialEntries={['/no-such-page']}>
      <NotFoundPage />
    </MemoryRouter>,
  );
}
