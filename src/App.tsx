import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { Landing } from './pages/Landing';
import { SignIn } from './pages/auth/SignIn';
import { CheckInbox, CreatePassword, ExistingPassword, ResetRequest } from './pages/auth/PasswordScreens';
import { Otp } from './pages/auth/Otp';
import { Profile } from './pages/onboarding/Profile';
import { Website } from "./pages/onboarding/Website";
import { Bookings } from "./pages/app/Bookings";
import { Home } from "./pages/app/Home";
import { Availability } from "./pages/app/Availability";

// Placeholders until the website-builder and bookings screens are built.
const Soon = ({ name }: { name: string }) => <div style={{ padding: 48 }}>{name} (coming next)</div>;

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<SignIn />} />
        <Route path="/auth/password" element={<ExistingPassword />} />
        <Route path="/auth/create" element={<CreatePassword />} />
        <Route path="/auth/reset" element={<ResetRequest />} />
        <Route path="/auth/inbox" element={<CheckInbox />} />
        <Route path="/auth/otp" element={<Otp />} />
        <Route path="/onboarding/profile" element={<Profile />} />
        <Route path="/onboarding/website" element={<Website />} />
        <Route path="/app/home" element={<Home />} />
        <Route path="/app/bookings" element={<Bookings />} />
        <Route path="/app/availability" element={<Availability />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </AuthProvider>
  );
}
