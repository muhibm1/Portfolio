import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import PrivacyPage from './PrivacyPage';

it('turns counting off and on again for this browser', () => {
  localStorage.clear();
  render(<PrivacyPage />);

  fireEvent.click(screen.getByRole('button', { name: "Don't count my visits" }));
  expect(localStorage.getItem('count-visits')).toBe('off');
  expect(screen.getByRole('status')).toHaveTextContent('Counting is off');

  fireEvent.click(screen.getByRole('button', { name: 'Count my visits again' }));
  expect(localStorage.getItem('count-visits')).toBeNull();
});
