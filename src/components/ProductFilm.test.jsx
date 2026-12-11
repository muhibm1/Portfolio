import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProductFilm from './ProductFilm';
import { AGENTOPS_SHOTS, CASEPILOT_SHOTS } from './films/filmShots';
import { portfolioData } from '../data/portfolioData';

function filmOf(id) {
  for (const study of portfolioData.caseStudies) {
    for (const section of study.sections) {
      const found = section.blocks.find((block) => block.type === 'film' && block.film === id);
      if (found) return found;
    }
  }
  throw new Error(`No film "${id}" in portfolioData.`);
}

afterEach(() => {
  vi.useRealTimers();
});

describe('ProductFilm', () => {
  it.each([
    ['agentops', AGENTOPS_SHOTS],
    ['casepilot', CASEPILOT_SHOTS],
  ])('the %s film has one camera shot for every scene, and every scene has its words and time', (id, shots) => {
    const film = filmOf(id);
    expect(film.scenes).toHaveLength(shots.length);
    for (const scene of film.scenes) {
      expect(scene.kicker && scene.title && scene.line).toBeTruthy();
      expect(scene.seconds).toBeGreaterThan(3);
    }
  });

  it('rests on the poster until the visitor presses Play', () => {
    const film = filmOf('agentops');
    render(<ProductFilm film={film} replay={portfolioData.homeReplay} />);
    expect(screen.getByText(film.poster.title)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: film.scenes[0].title })).not.toBeInTheDocument();
    expect(screen.getByText(film.screen.pill.ok)).toBeInTheDocument();
  });

  it('plays scene after scene, shows the run turning into an incident, and offers to watch again at the end', () => {
    vi.useFakeTimers();
    const film = filmOf('agentops');
    render(<ProductFilm film={film} replay={portfolioData.homeReplay} />);
    fireEvent.click(screen.getAllByRole('button', { name: film.controls.play })[0]);
    expect(screen.getByRole('heading', { name: film.scenes[0].title })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(film.scenes[0].seconds * 1000));
    expect(screen.getByRole('heading', { name: film.scenes[1].title })).toBeInTheDocument();
    expect(screen.getByText(film.screen.pill.bad)).toBeInTheDocument();
    for (const scene of film.scenes.slice(1)) act(() => vi.advanceTimersByTime(scene.seconds * 1000));
    expect(screen.getByRole('heading', { name: film.scenes.at(-1).title })).toBeInTheDocument();
    expect(document.querySelector('.fm-pill')).toHaveTextContent(film.screen.pill.done);
    expect(screen.getByRole('button', { name: film.controls.again })).toBeInTheDocument();
  });

  it('jumps to a scene from the bar, and the CasePilot case shows its approved priority once written', () => {
    const film = filmOf('casepilot');
    const { container } = render(<ProductFilm film={film} />);
    fireEvent.click(screen.getByRole('button', { name: `9. ${film.scenes[8].title}` }));
    expect(screen.getByRole('heading', { name: film.scenes[8].title })).toBeInTheDocument();
    expect(container.querySelector('.fm-field-hit')).not.toBeNull();
    expect(screen.getByText(film.screen.record.activity.audit)).toHaveClass('fm-in');
  });
});
