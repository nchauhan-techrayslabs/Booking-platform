import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SignIn } from '../SignIn';
import { AuthProvider } from '../../../auth/AuthContext';

function Where() {
  const loc = useLocation();
  return <div data-testid="where">{loc.pathname}|{(loc.state as { identifier?: string } | null)?.identifier ?? ''}</div>;
}

function setup() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/auth']}>
        <Routes>
          <Route path="/auth" element={<SignIn />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('SignIn', () => {
  it('keeps Continue disabled until something is typed', async () => {
    setup();
    expect(screen.getByRole('button', { name: 'Continue with Email' })).toBeDisabled();
    await userEvent.type(screen.getByPlaceholderText('you@email.com'), 'a');
    expect(screen.getByRole('button', { name: 'Continue with Email' })).toBeEnabled();
  });

  it('shows the invalid email error and does not navigate', async () => {
    setup();
    await userEvent.type(screen.getByPlaceholderText('you@email.com'), 'aanya.kapoor');
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Email' }));
    expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.queryByTestId('where')).not.toBeInTheDocument();
  });

  it('switches to mobile number with Send Code', async () => {
    setup();
    await userEvent.click(screen.getByText('Use Mobile Number'));
    expect(screen.getByText('Mobile number')).toBeInTheDocument();
    expect(screen.getByText('Use Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('+91 00000 00000')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send Code' })).toBeDisabled();
  });

  it('routes an existing email to the password screen', async () => {
    setup();
    await userEvent.type(screen.getByPlaceholderText('you@email.com'), 'aanya@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Email' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/auth/password|aanya@example.com');
  });

  it('routes a new email to create password', async () => {
    setup();
    await userEvent.type(screen.getByPlaceholderText('you@email.com'), 'new.creator@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Email' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/auth/create|new.creator@example.com');
  });

  it('sends a code for a phone number and goes to OTP', async () => {
    setup();
    await userEvent.click(screen.getByText('Use Mobile Number'));
    await userEvent.type(screen.getByPlaceholderText('+91 00000 00000'), '98765 43210');
    await userEvent.click(screen.getByRole('button', { name: 'Send Code' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/auth/otp|+91 98765 43210');
  });
});
