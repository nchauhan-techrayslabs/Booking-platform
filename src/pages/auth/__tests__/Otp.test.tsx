import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Otp } from '../Otp';
import { AuthProvider } from '../../../auth/AuthContext';
import { DEMO, MSG } from '../../../mock/api';

function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>;
}
function setup(phone: string = DEMO.phone) {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[{ pathname: '/auth/otp', state: { identifier: phone } }]}>
        <Routes>
          <Route path="/auth/otp" element={<Otp />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}
const boxes = () => screen.getAllByRole('textbox');

beforeEach(() => localStorage.clear());

describe('Otp', () => {
  it('shows the phone number, six boxes and a disabled Verify', () => {
    setup();
    expect(screen.getByText('Enter verification code')).toBeInTheDocument();
    expect(screen.getByText(`We sent a 6-digit code to ${DEMO.phone}.`)).toBeInTheDocument();
    expect(boxes()).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Verify' })).toBeDisabled();
  });
  it('advances focus as digits are typed and enables Verify at six digits', async () => {
    setup();
    await userEvent.type(boxes()[0], '482916');
    expect(boxes().map((b) => (b as HTMLInputElement).value).join('')).toBe('482916');
    expect(screen.getByRole('button', { name: 'Verify' })).toBeEnabled();
  });
  it('accepts a pasted code', async () => {
    setup();
    await userEvent.click(boxes()[0]);
    await userEvent.paste('482916');
    expect(boxes().map((b) => (b as HTMLInputElement).value).join('')).toBe('482916');
  });
  it('rejects a wrong code with the design copy and keeps the digits', async () => {
    setup();
    await userEvent.type(boxes()[0], '111111');
    await userEvent.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText(MSG.wrongCode)).toBeInTheDocument();
    expect((boxes()[0] as HTMLInputElement).value).toBe('1');
  });
  it('sends an existing phone account straight to the dashboard', async () => {
    setup(DEMO.phone);
    await userEvent.type(boxes()[0], DEMO.otp);
    await userEvent.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/app/bookings');
  });
  it('sends a new phone account to profile completion', async () => {
    setup('+91 11111 11111');
    await userEvent.type(boxes()[0], DEMO.otp);
    await userEvent.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/onboarding/profile');
  });
  it('counts down from 00:30 and then offers Resend', () => {
    vi.useFakeTimers();
    setup();
    expect(screen.getByText('Resend in 00:30')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(31000); });
    expect(screen.getByRole('button', { name: 'Resend code' })).toBeInTheDocument();
    vi.useRealTimers();
  });
});
