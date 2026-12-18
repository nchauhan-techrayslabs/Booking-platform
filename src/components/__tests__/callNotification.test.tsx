import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CallNotification } from '../CallNotification';

const at = (q: string) => render(<MemoryRouter initialEntries={['/app/home' + q]}><CallNotification /></MemoryRouter>);

beforeEach(() => sessionStorage.clear());

describe('CallNotification', () => {
  it('renders nothing by default', () => {
    at('');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('upcoming (C51): 10 min before, with Remind me and Open lobby', async () => {
    at('?notify=soon');
    const n = screen.getByRole('alert');
    expect(n).toHaveTextContent('STARTS IN 10 MIN');
    expect(n).toHaveTextContent('Your call with Kabir is coming up');
    expect(n).toHaveTextContent('Kabir Singh · Video · 30 min');
    expect(screen.getByRole('button', { name: 'Open lobby' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remind me in 5 min' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('started (C51b): Live now, Dismiss and Join now', async () => {
    at('?notify=live');
    const n = screen.getByRole('alert');
    expect(n).toHaveTextContent('LIVE NOW');
    expect(n).toHaveTextContent('Kabir is waiting — your call has started');
    expect(screen.getByRole('button', { name: 'Join now' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('close button dismisses', async () => {
    at('?notify=live');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('appears on any page once the call is within 30 minutes, and not before', () => {
    const { unmount } = at('?callIn=45');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    unmount();
    render(<MemoryRouter initialEntries={['/app/availability?callIn=29']}><CallNotification /></MemoryRouter>);
    expect(screen.getByRole('alert')).toHaveTextContent('STARTS IN 29 MIN');
  });
  it('follows the creator to another page (no query) and stays dismissed once closed', async () => {
    const { unmount } = at('?callIn=20');
    unmount();
    render(<MemoryRouter initialEntries={['/app/bookings']}><CallNotification /></MemoryRouter>);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
