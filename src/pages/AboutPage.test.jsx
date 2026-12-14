import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import AboutPage from './AboutPage';

// "More about me" (owner, 2026-12-14): a placeholder page he will write later.
describe('AboutPage', () => {
  it('shows its heading and the placeholder line from the data module', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <AboutPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'More about me' })).toBeInTheDocument();
    expect(screen.getByText(portfolioData.home.aboutPage.text)).toBeInTheDocument();
  });
});
