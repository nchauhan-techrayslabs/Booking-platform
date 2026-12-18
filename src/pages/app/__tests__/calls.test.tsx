import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Bookings } from '../Bookings';
import { AuthProvider } from '../../../auth/AuthContext';

function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>;
}
function setup() {
  localStorage.setItem('creators.user', JSON.stringify({ identifier: 'aanya@example.com', isNew: false }));
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/app/bookings']}>
        <Routes>
          <Route path="/app/bookings" element={<Bookings />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}
beforeEach(() => localStorage.clear());

describe('Bookings (existing account)', () => {
  it('shows heading, subtitle and four stat cards', () => {
    setup();
    expect(screen.getByRole('heading', { name: 'Bookings' })).toBeInTheDocument();
    expect(screen.getByText('Manage 1:1 call requests from fans and brands, and your upcoming calls.')).toBeInTheDocument();
    for (const l of ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings']) expect(screen.getByText(l)).toBeInTheDocument();
    expect(screen.getAllByText('1,000')).toHaveLength(4);
    expect(screen.getAllByText(/\+12/)).toHaveLength(4);
  });
  it('lists the two requests that need a response', () => {
    setup();
    expect(screen.getByText('NEEDS YOUR RESPONSE')).toBeInTheDocument();
    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();
    expect(screen.getByText('₹1,500')).toBeInTheDocument();
    expect(screen.getByText('Respond in 22h')).toBeInTheDocument();
    expect(screen.getByText('1 other request for this time · the first one you accept gets the slot')).toBeInTheDocument();
    expect(screen.getByText('Rohan Mehta')).toBeInTheDocument();
    expect(screen.getByText('₹800')).toBeInTheDocument();
    expect(screen.getByText('Respond in 40h')).toBeInTheDocument();
    expect(screen.getByText('Unanswered requests expire after 48h, or 2h before the call.')).toBeInTheDocument();
  });
  it('lists upcoming calls, the next call card and the AI agent banner', () => {
    setup();
    expect(screen.getByText('UPCOMING')).toBeInTheDocument();
    expect(screen.getAllByText('Kabir Singh').length).toBeGreaterThan(0);
    expect(screen.getByText('Ananya Rao')).toBeInTheDocument();
    expect(screen.getByText('Starts in 2h 15m')).toBeInTheDocument();
    expect(screen.getByText('Opens at 3:50 PM')).toBeInTheDocument();
    expect(screen.getByText('You can join 10 minutes before the call.')).toBeInTheDocument();
    expect(screen.getByText(/Your AI agent spoke with 2/)).toBeInTheDocument();
  });
  it('accepting a request moves it into upcoming and drops the count', async () => {
    setup();
    const card = screen.getByText('Priya Sharma').closest('article') as HTMLElement;
    await userEvent.click(within(card).getByRole('button', { name: 'Accept' }));
    expect(screen.queryByText('Respond in 22h')).not.toBeInTheDocument();
    expect(screen.getByTestId('needs-count')).toHaveTextContent('1');
    expect(screen.getByTestId('upcoming-count')).toHaveTextContent('4');
    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();
  });
  it('Manage availability & Pricing opens availability', async () => {
    setup();
    await userEvent.click(screen.getByRole('link', { name: /Manage availability & Pricing/ }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/app/availability');
  });
});
