import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Profile } from '../Profile';
import { AuthProvider } from '../../../auth/AuthContext';
import { MSG } from '../../../mock/api';

function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>;
}
function setup() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/onboarding/profile']}>
        <Routes>
          <Route path="/onboarding/profile" element={<Profile />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}
const user = () => userEvent.setup({ applyAccept: false });
const file = (name: string, type: string, size = 1000) => {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};
async function fill(u: ReturnType<typeof user>, username = 'freshname') {
  await u.type(screen.getByPlaceholderText('First name'), 'Aanya');
  await u.type(screen.getByPlaceholderText('Last name'), 'Kapoor');
  await u.type(screen.getByPlaceholderText('Choose a username'), username);
}
async function addPhoto(u: ReturnType<typeof user>) {
  await u.upload(screen.getByLabelText('Upload photo'), file('me.png', 'image/png'));
  await u.click(await screen.findByRole('button', { name: 'Save Photo' }));
}

beforeEach(() => localStorage.clear());

describe('Profile', () => {
  it('shows the heading and keeps Continue disabled until the form is filled', async () => {
    setup();
    expect(screen.getByText('Complete your profile')).toBeInTheDocument();
    expect(screen.getByText('This is how fans will see you.')).toBeInTheDocument();
    expect(screen.getByText('creators.app/username')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await fill(user());
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
    expect(screen.getByText('creators.app/freshname')).toBeInTheDocument();
  });
  it('requires a photo', async () => {
    setup();
    const u = user();
    await fill(u);
    await u.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText('A profile photo is required')).toBeInTheDocument();
  });
  it('rejects a file over 5MB', async () => {
    setup();
    await user().upload(screen.getByLabelText('Upload photo'), file('big.png', 'image/png', 6 * 1024 * 1024));
    expect(await screen.findByText('This file is too large. Please use a PNG or JPG under 5MB.')).toBeInTheDocument();
  });
  it('rejects a non PNG/JPG file', async () => {
    setup();
    await user().upload(screen.getByLabelText('Upload photo'), file('a.gif', 'image/gif'));
    expect(await screen.findByText('This file is too large. Please use a PNG or JPG under 5MB.')).toBeInTheDocument();
  });
  it('opens the crop dialog, and Save Photo shows Replace Photo', async () => {
    setup();
    const u = user();
    await u.upload(screen.getByLabelText('Upload photo'), file('me.png', 'image/png'));
    expect(await screen.findByText('Crop your photo')).toBeInTheDocument();
    expect(screen.getByText('For best results, use a PNG or JPG image at least 300 × 300px.')).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Save Photo' }));
    expect(await screen.findByText('Replace Photo')).toBeInTheDocument();
  });
  it('Cancel closes the crop dialog without a photo', async () => {
    setup();
    const u = user();
    await u.upload(screen.getByLabelText('Upload photo'), file('me.png', 'image/png'));
    await u.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText('Crop your photo')).not.toBeInTheDocument();
    expect(screen.queryByText('Replace Photo')).not.toBeInTheDocument();
  });
  it('shows upload failed with Try Again when the upload errors', async () => {
    setup();
    const u = user();
    await u.upload(screen.getByLabelText('Upload photo'), file('fail.png', 'image/png'));
    await u.click(await screen.findByRole('button', { name: 'Save Photo' }));
    expect(await screen.findByText('Upload failed')).toBeInTheDocument();
    expect(screen.getByText('Check your connection and try again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument();
  });
  it('flags a taken username and offers suggestions that fill the field', async () => {
    setup();
    const u = user();
    await fill(u, 'aanya');
    await addPhoto(u);
    await u.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText(MSG.usernameTaken)).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'aanya.kapoor' }));
    expect(screen.getByPlaceholderText('Choose a username')).toHaveValue('aanya.kapoor');
  });
  it('goes to the website step with a valid form and photo', async () => {
    setup();
    const u = user();
    await fill(u);
    await addPhoto(u);
    await u.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/onboarding/website');
  });
});
