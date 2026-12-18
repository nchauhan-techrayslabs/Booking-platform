import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Bookings } from '../Bookings';
import { AuthProvider } from '../../../auth/AuthContext';

function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>;
}
function setup() {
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

describe('Bookings first-time intro', () => {
  it('shows the page heading and hero copy', () => {
    setup();
    expect(screen.getByRole('heading', { name: 'Bookings' })).toBeInTheDocument();
    expect(screen.getByText('Get booked for 1:1 calls by fans and brands.')).toBeInTheDocument();
    expect(screen.getByText('Get paid for your time, and let brands come to you')).toBeInTheDocument();
    expect(screen.getByText('Takes about 3 minutes. Nothing goes live until you share your link.')).toBeInTheDocument();
  });
  it('shows the two get-started steps and 0 of 2 done', () => {
    setup();
    expect(screen.getByText('Set your hours & prices')).toBeInTheDocument();
    expect(screen.getByText('Let AI take brand calls')).toBeInTheDocument();
    expect(screen.getByText('Optional')).toBeInTheDocument();
    expect(screen.getByText('0 of 2 done')).toBeInTheDocument();
  });
  it('renders the sidebar with its sections, badge and Bookings marked current', () => {
    setup();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    for (const t of ['Home', 'Bookings', 'Messages', 'Analytics', 'Brands & Work', 'DM Automation', 'Scheduling Posts', 'Wallet & Earnings', 'Learn & Earn'])
      expect(within(nav).getByText(t)).toBeInTheDocument();
    expect(within(nav).getByText('3')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /^Bookings$/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('creators.app/aanya')).toBeInTheDocument();
  });
  it('Set up bookings and Set hours & prices both open availability', async () => {
    setup();
    await userEvent.click(screen.getByRole('link', { name: /Set up bookings/ }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/app/availability');
  });
  it('Set hours & prices opens availability too', async () => {
    setup();
    await userEvent.click(screen.getByRole('link', { name: /Set hours & prices/ }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/app/availability');
  });
});
