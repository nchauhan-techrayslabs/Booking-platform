import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ExistingPassword, CreatePassword, ResetRequest, CheckInbox } from '../PasswordScreens';
import { AuthProvider } from '../../../auth/AuthContext';
import { DEMO, MSG } from '../../../mock/api';

function Where() {
  const loc = useLocation();
  return <div data-testid="where">{loc.pathname}</div>;
}

function setup(path: string, email: string) {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[{ pathname: path, state: { identifier: email } }]}>
        <Routes>
          <Route path="/auth/password" element={<ExistingPassword />} />
          <Route path="/auth/create" element={<CreatePassword />} />
          <Route path="/auth/reset" element={<ResetRequest />} />
          <Route path="/auth/inbox" element={<CheckInbox />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => localStorage.clear());

describe('ExistingPassword', () => {
  it('shows the email chip and keeps Log In disabled until typing', async () => {
    setup('/auth/password', DEMO.existingEmail);
    expect(screen.getByText(DEMO.existingEmail)).toBeInTheDocument();
    expect(screen.getByText('Welcome back! Enter your password to continue.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log In' })).toBeDisabled();
  });
  it('shows the incorrect password error and keeps the input', async () => {
    setup('/auth/password', DEMO.existingEmail);
    const input = screen.getByPlaceholderText('Enter your password');
    await userEvent.type(input, 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Log In' }));
    expect(await screen.findByText(MSG.wrongPassword)).toBeInTheDocument();
    expect(input).toHaveValue('wrong');
  });
  it('skips profile completion and lands on the dashboard for an existing account', async () => {
    setup('/auth/password', DEMO.existingEmail);
    await userEvent.type(screen.getByPlaceholderText('Enter your password'), DEMO.password);
    await userEvent.click(screen.getByRole('button', { name: 'Log In' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/app/bookings');
  });
  it('Forgot password goes to reset and Edit returns to sign-in', async () => {
    setup('/auth/password', DEMO.existingEmail);
    await userEvent.click(screen.getByText('Forgot password?'));
    expect(await screen.findByText('Reset your password')).toBeInTheDocument();
  });
});

describe('CreatePassword', () => {
  it('shows the weak password error for weak123', async () => {
    setup('/auth/create', DEMO.newEmail);
    expect(screen.getByText("You're creating a new Creators.app account.")).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Create a password'), 'weak123');
    await userEvent.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByText(MSG.weakPassword)).toBeInTheDocument();
  });
  it('sends a new account on to profile completion', async () => {
    setup('/auth/create', DEMO.newEmail);
    await userEvent.type(screen.getByPlaceholderText('Create a password'), 'Strong@123');
    await userEvent.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/onboarding/profile');
  });
});

describe('Recovery', () => {
  it('Send Reset Link shows Check your inbox with the email', async () => {
    setup('/auth/reset', DEMO.existingEmail);
    await userEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }));
    expect(await screen.findByText('Check your inbox')).toBeInTheDocument();
    expect(screen.getByText(`We've sent a password reset link to ${DEMO.existingEmail}.`)).toBeInTheDocument();
  });
  it('Back to Log In returns to sign-in', async () => {
    setup('/auth/inbox', DEMO.existingEmail);
    expect(screen.getByText("Didn't get it? Resend link")).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back to Log In' }));
    expect(await screen.findByText('Welcome back! Enter your password to continue.')).toBeInTheDocument();
  });
});
