import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import ContactFooter from './ContactFooter';

const { personal, home } = portfolioData;

describe('ContactFooter', () => {
  it('shows the contact heading and links to personal.email', () => {
    render(<ContactFooter />);

    expect(screen.getByRole('heading', { name: home.contact.heading })).toBeInTheDocument();
    expect(footerLinkHrefs()).toContain(`mailto:${personal.email}`);
  });

  it('links to exactly email, LinkedIn and GitHub (the header no longer carries GitHub), with no resume control', () => {
    render(<ContactFooter />);

    expect(footerLinkHrefs()).toEqual([`mailto:${personal.email}`, personal.linkedin, personal.github]);
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'github.com/muhibm1' })).toHaveAttribute('target', '_blank');
    expect(footer.getByRole('link', { name: 'linkedin.com/in/muhibm1' })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(footer.queryByText(/resume/i)).toBeNull();
  });

  it('lists email, LinkedIn, GitHub and location as labelled rows, with the address as text', () => {
    render(<ContactFooter />);

    const footer = screen.getByRole('contentinfo');
    const labels = [...footer.querySelectorAll('dt')].map((term) => term.textContent);
    const values = [...footer.querySelectorAll('dd')].map((value) => value.textContent);
    expect(labels).toEqual(['Email', 'LinkedIn', 'GitHub', 'Location']);
    expect(values).toEqual([personal.email, 'linkedin.com/in/muhibm1', 'github.com/muhibm1', personal.location]);
  });

  it('is the #contact target, and takes a case study\'s own heading when given one', () => {
    render(<ContactFooter heading="Want an agent near production? Let's talk." />);

    expect(screen.getByRole('contentinfo')).toHaveAttribute('id', 'contact');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent("Want an agent near production? Let's talk.");
    expect(screen.queryByText(home.contact.heading)).toBeNull();
  });
});

function footerLinkHrefs() {
  return within(screen.getByRole('contentinfo'))
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'));
}
