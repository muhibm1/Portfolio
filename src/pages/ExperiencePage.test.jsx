import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import ExperiencePage from './ExperiencePage';

const { experience, education } = portfolioData.home;

// The Experience tab (owner's redesign, 2026-12-14): where he is based, the roles as a list with
// the chosen role's highlights beside them, and the degrees.
describe('ExperiencePage', () => {
  it('says where he is based and that he is open to relocation, under the heading', () => {
    renderExperience();

    expect(screen.getByRole('heading', { level: 1, name: experience.heading })).toBeInTheDocument();
    expect(screen.getByText('Based in Austin, TX. Open to relocation.')).toBeInTheDocument();
  });

  it('lists the four roles from the resume, the first one chosen to start', () => {
    renderExperience();

    const roles = screen.getAllByRole('button');
    expect(roles.map((role) => role.querySelector('b').textContent)).toEqual(experience.roles.map((role) => role.company));
    expect(roles.map((role) => role.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false', 'false']);
  });

  it('shows the chosen role\'s highlights, each with its label, and switches on a click', () => {
    renderExperience();

    const [first, second] = experience.roles;
    const panel = () => screen.getAllByRole('region').at(-1);
    for (const highlight of first.highlights) expect(within(panel()).getByText(highlight.text)).toBeInTheDocument();
    expect([...panel().querySelectorAll('li b')].map((label) => label.textContent)).toEqual(
      first.highlights.filter((highlight) => highlight.label).map((highlight) => highlight.label),
    );

    fireEvent.click(screen.getAllByRole('button')[1]);
    for (const highlight of second.highlights) expect(within(panel()).getByText(highlight.text)).toBeInTheDocument();
    expect(screen.getAllByRole('button')[1]).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows both degrees with their years', () => {
    renderExperience();

    const degrees = document.querySelector('.st-edu');
    for (const item of education.items) {
      expect(degrees).toHaveTextContent(item.degree);
      expect(degrees).toHaveTextContent(item.date);
    }
  });

  it('never names the staffing firm, and writes no dash', () => {
    renderExperience();

    expect(document.body.textContent).not.toMatch(/\bTCS\b|\bTata\b/i);
    expect(document.body.textContent).not.toMatch(/[–—]/);
  });
});

function renderExperience() {
  return render(
    <MemoryRouter initialEntries={['/experience']}>
      <ExperiencePage />
    </MemoryRouter>,
  );
}
