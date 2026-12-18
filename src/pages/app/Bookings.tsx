import { useAuth } from '../../auth/AuthContext';
import { BookingsIntro } from './BookingsIntro';
import { CallsLanding } from './CallsLanding';

export function bookingsSetupDone(): boolean {
  try { return localStorage.getItem('creators.bookingsSetup') === '1'; } catch { return false; }
}

/** New accounts see the first-time intro until bookings are set up; existing accounts go straight to calls. */
export function Bookings() {
  const { user } = useAuth();
  const showCalls = (user && !user.isNew) || bookingsSetupDone();
  return showCalls ? <CallsLanding /> : <BookingsIntro />;
}
