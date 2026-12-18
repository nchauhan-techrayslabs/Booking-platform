import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Website } from '../Website';
import { AuthProvider } from '../../../auth/AuthContext';

function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>;
}
function setup() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/onboarding/website']}>
        <Routes>
          <Route path="/onboarding/website" element={<Website />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}
beforeEach(() => localStorage.clear());

describe('Website', () => {
  it('shows the heading, subtitle and customize panel copy', () => {
    setup();
    expect(screen.getByText("Here's your website")).toBeInTheDocument();
    expect(screen.getByText('Preview and customize the look — you can always change this later.')).toBeInTheDocument();
    expect(screen.getByText('Make it yours')).toBeInTheDocument();
    expect(screen.getByText('Pick a look for your site. You can change this anytime.')).toBeInTheDocument();
    expect(screen.getByText('Post exclusive content for your subscribers')).toBeInTheDocument();
  });
  it('offers four colors with Purple selected by default and lets the user switch', async () => {
    setup();
    for (const c of ['Purple', 'Charcoal', 'Orange', 'Red']) expect(screen.getByRole('button', { name: c })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Purple' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Orange' }));
    expect(screen.getByRole('button', { name: 'Orange' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Purple' })).toHaveAttribute('aria-pressed', 'false');
  });
  it('offers four fonts with Geist selected by default and lets the user switch', async () => {
    setup();
    for (const f of ['Geist', 'Figtree', 'DM Sans', 'Urbanist']) expect(screen.getByRole('button', { name: new RegExp(f) })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Geist/ })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: /Urbanist/ }));
    expect(screen.getByRole('button', { name: /Urbanist/ })).toHaveAttribute('aria-pressed', 'true');
  });
  it('previews the creator site with feed tabs that filter nothing but switch selection', async () => {
    setup();
    const preview = screen.getByTestId('site-preview');
    expect(within(preview).getByText('Maya Chen')).toBeInTheDocument();
    expect(screen.getByText('creators.app/aanya')).toBeInTheDocument();
    await userEvent.click(within(preview).getByRole('button', { name: 'Members Only' }));
    expect(within(preview).getByRole('button', { name: 'Members Only' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('Skip to Dashboard and Complete Building both go to the dashboard', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Skip to Dashboard' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/app/bookings');
  });
  it('Complete Building the Website goes to the dashboard', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Complete Building the Website' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/app/bookings');
  });
});
