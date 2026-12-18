import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Landing } from '../Landing';

const setup = () => render(
  <MemoryRouter initialEntries={['/']}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<div>auth page</div>} />
    </Routes>
  </MemoryRouter>,
);

describe('Landing', () => {
  it.each(['Sign In', 'Join as a Creator', 'Get Started'])('%s goes to the auth screen', async (name) => {
    setup();
    await userEvent.click(screen.getByRole('link', { name }));
    expect(screen.getByText('auth page')).toBeInTheDocument();
  });
});
