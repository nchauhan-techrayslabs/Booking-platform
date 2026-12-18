import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Availability } from '../Availability';
import { AuthProvider } from '../../../auth/AuthContext';

function setup() {
  render(
    <AuthProvider><MemoryRouter initialEntries={['/app/availability']}>
      <Routes>
        <Route path="/app/availability" element={<Availability />} />
        <Route path="*" element={<div>elsewhere</div>} />
      </Routes>
    </MemoryRouter></AuthProvider>,
  );
}
beforeEach(() => localStorage.clear());
const row = (day: string) => screen.getByTestId(`day-${day}`);

describe('Availability (C5 default)', () => {
  it('shows header, default weekly hours and a disabled Save', () => {
    setup();
    expect(screen.getByRole('heading', { name: 'Availability & pricing' })).toBeInTheDocument();
    expect(screen.getByText('Set when people can book you, and what your calls cost.')).toBeInTheDocument();
    expect(within(row('Monday')).getByText('10:00 AM – 1:00 PM')).toBeInTheDocument();
    expect(within(row('Monday')).getByText('3:00 – 6:00 PM')).toBeInTheDocument();
    expect(within(row('Wednesday')).getByText('10:00 AM – 6:00 PM')).toBeInTheDocument();
    expect(within(row('Sunday')).getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save availability' })).toBeDisabled();
    expect(screen.getByText('Barter collaborations')).toBeInTheDocument();
    expect(screen.getByText('creator.link/aisha')).toBeInTheDocument();
  });
});

describe('Add hours (C25)', () => {
  it('+ opens the editor with 7:00 PM – 9:00 PM; confirming adds the range and enables Save', async () => {
    setup();
    await userEvent.click(within(row('Monday')).getByRole('button', { name: 'Add hours' }));
    expect(screen.getByRole('button', { name: 'Start time' })).toHaveTextContent('7:00 PM');
    expect(screen.getByRole('button', { name: 'End time' })).toHaveTextContent('9:00 PM');
    await userEvent.click(screen.getByRole('button', { name: 'Start time' }));
    expect(screen.getByRole('option', { name: /6:00 PM/ })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Times already in your hours are greyed out.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('option', { name: /7:00 PM/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm hours' }));
    expect(within(row('Monday')).getByText('7:00 – 9:00 PM')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save availability' })).toBeEnabled();
  });
  it('× cancels the editor without adding', async () => {
    setup();
    await userEvent.click(within(row('Monday')).getByRole('button', { name: 'Add hours' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel hours' }));
    expect(screen.queryByRole('button', { name: 'Start time' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save availability' })).toBeDisabled();
  });
});

describe('Copy hours (C26 / C26b)', () => {
  it('copies Monday to Tue–Fri, then Tuesday shows what already matches', async () => {
    setup();
    await userEvent.click(within(row('Monday')).getByRole('button', { name: 'Copy' }));
    const pop = screen.getByRole('dialog', { name: 'Copy Monday’s hours to' });
    expect(within(pop).getByText('10:00 AM – 1:00 PM, 3:00 – 6:00 PM')).toBeInTheDocument();
    expect(within(pop).getByText('Turns it on')).toBeInTheDocument();
    expect(within(pop).getByText('Replaces the hours on the days you pick.')).toBeInTheDocument();
    await userEvent.click(within(pop).getByRole('button', { name: 'Copy to 4 days' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(row('Friday')).getByText('3:00 – 6:00 PM')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save availability' })).toBeEnabled();

    await userEvent.click(within(row('Tuesday')).getByRole('button', { name: 'Copy' }));
    const pop2 = screen.getByRole('dialog', { name: 'Copy Tuesday’s hours to' });
    expect(within(pop2).getByText('Mon, Wed, Thu and Fri already have these hours — nothing to copy there.')).toBeInTheDocument();
    expect(within(pop2).getAllByText('Same hours')).toHaveLength(4);
    expect(within(pop2).getByRole('button', { name: 'Copy to Saturday' })).toBeInTheDocument();
    await userEvent.click(within(pop2).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('copying onto Sunday turns it on', async () => {
    setup();
    await userEvent.click(within(row('Saturday')).getByRole('button', { name: 'Copy' }));
    const pop = screen.getByRole('dialog', { name: 'Copy Saturday’s hours to' });
    await userEvent.click(within(pop).getByRole('checkbox', { name: /Sunday/ }));
    await userEvent.click(within(pop).getByRole('button', { name: /Copy to/ }));
    expect(within(row('Sunday')).getByText('11:00 AM – 2:00 PM')).toBeInTheDocument();
    expect(within(row('Sunday')).queryByText('Unavailable')).not.toBeInTheDocument();
  });
});

describe('Unavailable days (C27)', () => {
  it('picks a range, warns about booked calls, and adds it', async () => {
    setup();
    expect(screen.getByText('Travelling')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add unavailable days' }));
    const dlg = screen.getByRole('dialog', { name: 'Add unavailable days' });
    expect(within(dlg).getByText('October 2026')).toBeInTheDocument();
    expect(within(dlg).getByText('Oct 15–18 is already unavailable (Travelling)')).toBeInTheDocument();
    expect(within(dlg).getByRole('button', { name: 'Add unavailable days' })).toBeDisabled();
    await userEvent.click(within(dlg).getByRole('button', { name: 'Oct 20' }));
    await userEvent.click(within(dlg).getByRole('button', { name: 'Oct 22' }));
    expect(within(dlg).getByText('Tue, Oct 20 – Thu, Oct 22 · 3 days unavailable')).toBeInTheDocument();
    expect(within(dlg).getByText('2 booked calls fall on these days')).toBeInTheDocument();
    expect(within(dlg).getByText(/These calls stay booked\./)).toBeInTheDocument();
    await userEvent.type(within(dlg).getByLabelText('Note for yourself (optional)'), 'Goa shoot');
    await userEvent.click(within(dlg).getByRole('button', { name: 'Add unavailable days' }));
    expect(screen.queryByRole('dialog', { name: 'Add unavailable days' })).not.toBeInTheDocument();
    expect(screen.getByText('Goa shoot')).toBeInTheDocument();
    expect(screen.getByText('20–22')).toBeInTheDocument();
  });
  it('already-unavailable and past days cannot be picked', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add unavailable days' }));
    const dlg = screen.getByRole('dialog', { name: 'Add unavailable days' });
    expect(within(dlg).getByRole('button', { name: 'Oct 16' })).toBeDisabled();
    expect(within(dlg).getByRole('button', { name: 'Oct 8' })).toBeDisabled();
  });
  it('removes an unavailable item with ×', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Remove Travelling' }));
    expect(screen.queryByText('Travelling')).not.toBeInTheDocument();
  });
});

describe('Rules and save', () => {
  it('changing a rule enables Save; Reset to recommended restores defaults', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Break between calls'), '30 min');
    expect(screen.getByRole('button', { name: 'Save availability' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Reset to recommended' }));
    expect(screen.getByLabelText('Break between calls')).toHaveValue('15 min');
  });
  it('Save marks bookings set up, shows a toast and disables Save again', async () => {
    setup();
    await userEvent.click(within(row('Monday')).getByRole('button', { name: 'Add hours' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm hours' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save availability' }));
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeInTheDocument();
    expect(await screen.findByText('Availability saved · Your booked calls stay as they are')).toBeInTheDocument();
    expect(localStorage.getItem('creators.bookingsSetup')).toBe('1');
    expect(screen.getByRole('button', { name: 'Save availability' })).toBeDisabled();
  });
  it('unchecking a day makes it Unavailable', async () => {
    setup();
    await userEvent.click(within(row('Friday')).getByRole('checkbox', { name: 'Friday' }));
    expect(within(row('Friday')).getByText('Unavailable')).toBeInTheDocument();
  });
  it('back link goes to Bookings', async () => {
    setup();
    await userEvent.click(screen.getByRole('link', { name: 'Back to Bookings' }));
    expect(screen.getByText('elsewhere')).toBeInTheDocument();
  });
});

describe('Unsaved changes modal', () => {
  async function dirtyThenLeave() {
    setup();
    await userEvent.click(within(row('Sunday')).getByRole('checkbox', { name: 'Sunday' }));
    await userEvent.click(screen.getByRole('link', { name: 'Back to Bookings' }));
  }
  it('leaves straight away when nothing changed', async () => {
    setup();
    await userEvent.click(screen.getByRole('link', { name: 'Back to Bookings' }));
    expect(screen.getByText('elsewhere')).toBeInTheDocument();
  });
  it('asks before leaving with unsaved changes; Keep editing stays', async () => {
    await dirtyThenLeave();
    const d = screen.getByRole('dialog', { name: 'Save changes to availability?' });
    expect(within(d).getByText("You changed your weekly hours. If you leave now, these changes won't be saved.")).toBeInTheDocument();
    await userEvent.click(within(d).getByRole('button', { name: 'Keep editing' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('elsewhere')).not.toBeInTheDocument();
  });
  it('Discard leaves without saving', async () => {
    await dirtyThenLeave();
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.getByText('elsewhere')).toBeInTheDocument();
    expect(localStorage.getItem('creators.bookingsSetup')).toBeNull();
  });
  it('Save and leave saves, then leaves', async () => {
    await dirtyThenLeave();
    await userEvent.click(screen.getByRole('button', { name: 'Save and leave' }));
    expect(await screen.findByText('elsewhere')).toBeInTheDocument();
    expect(localStorage.getItem('creators.bookingsSetup')).toBe('1');
  });
});

describe('Availability & pricing tabs (C41/C42)', () => {
  it('switches to Pricing straight away when nothing changed', async () => {
    setup();
    await userEvent.click(screen.getByRole('tab', { name: 'Pricing' }));
    expect(screen.getByRole('tab', { name: 'Pricing' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('asks first when switching tab with unsaved changes; Keep editing stays; Discard switches', async () => {
    setup();
    await userEvent.click(within(row('Sunday')).getByRole('checkbox', { name: 'Sunday' }));
    await userEvent.click(screen.getByRole('tab', { name: 'Pricing' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(screen.getByRole('tab', { name: 'Availability' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('tab', { name: 'Pricing' }));
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.getByRole('tab', { name: 'Pricing' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('tab', { name: 'Availability' }));
    expect(screen.getByRole('button', { name: 'Save availability' })).toBeDisabled();
  });
});
