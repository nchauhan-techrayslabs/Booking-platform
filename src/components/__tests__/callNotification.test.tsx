import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CallNotification } from '../CallNotification';

const at = (q: string) => render(<MemoryRouter initialEntries={['/app/home' + q]}><CallNotification /></MemoryRouter>);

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
});
