import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Bookings } from '../Bookings';
import { AuthProvider } from '../../../auth/AuthContext';

function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>;
}
function setup(search = '') {
  localStorage.setItem('creators.user', JSON.stringify({ identifier: 'aanya@example.com', isNew: false }));
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/app/bookings' + search]}>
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

describe('Decline flow', () => {
  const open = async () => {
    setup();
    const card = screen.getByText('Priya Sharma').closest('article') as HTMLElement;
    await userEvent.click(within(card).getByRole('button', { name: 'Decline' }));
    return screen.getByRole('dialog');
  };
  it('opens the decline modal with reasons, message box, checkbox and refund note', async () => {
    const dlg = await open();
    expect(within(dlg).getByText('Decline Priya’s request?')).toBeInTheDocument();
    expect(within(dlg).getByText('Thu, Oct 8 · 4:00 PM · Video · 30 min · ₹1,500')).toBeInTheDocument();
    for (const r of ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']) expect(within(dlg).getByRole('button', { name: r })).toBeInTheDocument();
    expect(within(dlg).getByRole('button', { name: 'I’m not available then' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(dlg).getByText('Message for Priya')).toBeInTheDocument();
    expect(within(dlg).getByText('0 / 300')).toBeInTheDocument();
    expect(within(dlg).getByRole('checkbox')).toBeChecked();
    expect(within(dlg).getByText('Priya gets her ₹1,500 back automatically. The slot opens up for others.')).toBeInTheDocument();
  });
  it('counts characters typed into the message', async () => {
    const dlg = await open();
    await userEvent.type(within(dlg).getByRole('textbox'), 'Sorry!');
    expect(within(dlg).getByText('6 / 300')).toBeInTheDocument();
  });
  it('Cancel closes the modal and keeps the request', async () => {
    const dlg = await open();
    await userEvent.click(within(dlg).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();
  });
  it('Decline request removes it and shows a refund toast; Undo brings it back', async () => {
    const dlg = await open();
    await userEvent.click(within(dlg).getByRole('button', { name: 'Decline request' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Respond in 22h')).not.toBeInTheDocument();
    expect(screen.getByText('Request declined · Priya is refunded ₹1,500')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Respond in 22h')).toBeInTheDocument();
    expect(screen.queryByText('Request declined · Priya is refunded ₹1,500')).not.toBeInTheDocument();
  });
});

describe('After decline (C32)', () => {
  it('shows the summary cards, the earnings card and the quote on the remaining request', async () => {
    setup();
    expect(screen.queryByText('Earned from calls · Oct')).not.toBeInTheDocument();
    const card = screen.getByText('Priya Sharma').closest('article') as HTMLElement;
    await userEvent.click(within(card).getByRole('button', { name: 'Decline' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Decline request' }));
    expect(screen.getByText('Needs your response')).toBeInTheDocument();
    expect(screen.getByText('2 from fans · 2 from brands')).toBeInTheDocument();
    expect(screen.getByText('Upcoming this week')).toBeInTheDocument();
    expect(screen.getByText('Next: Today, 4:00 PM')).toBeInTheDocument();
    expect(screen.getByText('Earned from calls · Oct')).toBeInTheDocument();
    expect(screen.getByText('₹24,300')).toBeInTheDocument();
    expect(screen.getByText('+18% vs September')).toBeInTheDocument();
    expect(screen.getByText('“Quick fitness Q&A, following up on your last reel.”')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.queryByText('Earned from calls · Oct')).not.toBeInTheDocument();
  });
});

describe('Request side panel (C23)', () => {
  const openPanel = async () => {
    setup();
    const card = screen.getByText('Priya Sharma').closest('article') as HTMLElement;
    await userEvent.click(within(card).getByRole('button', { name: /View details/ }));
    return screen.getByRole('dialog', { name: 'Request details' });
  };
  it('opens with the fan, call, time, payment and message', async () => {
    const panel = await openPanel();
    expect(within(panel).getByText('Priya Sharma')).toBeInTheDocument();
    expect(within(panel).getByText('@priya.wellness · Fan since Aug 2026')).toBeInTheDocument();
    expect(within(panel).getByText('First-time booking')).toBeInTheDocument();
    expect(within(panel).getByText('Respond in 22h')).toBeInTheDocument();
    expect(within(panel).getByText('Video call · 30 min')).toBeInTheDocument();
    expect(within(panel).getByText('Thu, Oct 8 · 4:00 – 4:30 PM IST')).toBeInTheDocument();
    expect(within(panel).getByText('1 other request for this time — the first one you accept gets the slot')).toBeInTheDocument();
    expect(within(panel).getByText('₹1,500 paid')).toBeInTheDocument();
    expect(within(panel).getByText('Held safely until you accept. Refunded to Priya automatically if you decline.')).toBeInTheDocument();
    expect(within(panel).getByText('Message from Priya')).toBeInTheDocument();
    expect(within(panel).getByText(/Excited to chat about my wellness routine — first time booking!/)).toBeInTheDocument();
  });
  it('closes with the X button', async () => {
    const panel = await openPanel();
    await userEvent.click(within(panel).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog', { name: 'Request details' })).not.toBeInTheDocument();
  });
  it('Accept in the panel accepts the request and closes the panel', async () => {
    const panel = await openPanel();
    await userEvent.click(within(panel).getByRole('button', { name: 'Accept' }));
    expect(screen.queryByRole('dialog', { name: 'Request details' })).not.toBeInTheDocument();
    expect(screen.getByTestId('upcoming-count')).toHaveTextContent('4');
  });
  it('Decline in the panel opens the decline modal', async () => {
    const panel = await openPanel();
    await userEvent.click(within(panel).getByRole('button', { name: 'Decline' }));
    expect(screen.queryByRole('dialog', { name: 'Request details' })).not.toBeInTheDocument();
    expect(screen.getByText('Decline Priya’s request?')).toBeInTheDocument();
  });
});

describe('Upcoming more menu (C49)', () => {
  it('shows Meera Iyer with the C49 time and price', () => {
    setup();
    expect(screen.getByText('12:00 – 12:30 PM · Video · 30 min · ₹1,500')).toBeInTheDocument();
  });
  it('opens a menu with a red Cancel all upcoming calls item and closes on Escape', async () => {
    setup();
    await userEvent.click(screen.getAllByRole('button', { name: 'More' })[0]);
    expect(screen.getByRole('menuitem', { name: 'Cancel all upcoming calls' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
  it('cancelling all clears the upcoming list', async () => {
    setup();
    await userEvent.click(screen.getAllByRole('button', { name: 'More' })[1]);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Cancel all upcoming calls' }));
    expect(screen.getByTestId('upcoming-count')).toHaveTextContent('0');
    expect(screen.getByText('All upcoming calls cancelled')).toBeInTheDocument();
  });
});

describe('Call day states (C50/C51)', () => {
  it('join window open: shows in 8 min, Join call, and a Join button in the row', () => {
    setup('?call=soon');
    expect(screen.getByText('in 8 min')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Join call' })).toBeInTheDocument();
    expect(screen.getByText('Check your camera and mic in the lobby before Kabir joins.')).toBeInTheDocument();
    expect(screen.getByText('Starts in 8 min')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Join' })).toBeInTheDocument();
  });
  it('live: shows Live now, Join now and the waiting note, Live chip in the row', () => {
    setup('?call=live');
    expect(screen.getByText('Live now')).toBeInTheDocument();
    expect(screen.getByText('Started 2 min ago')).toBeInTheDocument();
    expect(screen.getByText('Kabir is waiting for you.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Join now' })).toHaveLength(2);
    expect(screen.getByText('Live')).toBeInTheDocument();
  });
  it('default keeps the Opens at 3:50 PM state', () => {
    setup();
    expect(screen.getByText('Opens at 3:50 PM')).toBeInTheDocument();
  });
});
