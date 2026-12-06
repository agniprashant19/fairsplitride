import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import SignUpPage from './pages/SignUpPage';
import LoginPage from './pages/LoginPage';
import PassengerDashboard from './pages/PassengerDashboard';
import BookRidePage from './pages/BookRidePage';
import FindPartnerPage from './pages/FindPartnerPage';
import GenderPreferencePage from './pages/GenderPreferencePage';
import FareSplittingPage from './pages/FareSplittingPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import RideTrackingPage from './pages/RideTrackingPage';
import RatingReviewPage from './pages/RatingReviewPage';
import BookingHistoryPage from './pages/BookingHistoryPage';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AboutUsPage from './pages/AboutUsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-white text-neutral-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/gender-preference" element={<GenderPreferencePage />} />
              <Route path="/fare-split" element={<FareSplittingPage />} />
              <Route path="/about" element={<AboutUsPage />} />

              {/* Passenger & Shared Protected Pages */}
              <Route
                path="/passenger/dashboard"
                element={
                  <ProtectedRoute roles={['passenger', 'admin']}>
                    <PassengerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/book"
                element={
                  <ProtectedRoute roles={['passenger', 'admin']}>
                    <BookRidePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/find-partner/:rideId"
                element={
                  <ProtectedRoute roles={['passenger', 'admin']}>
                    <FindPartnerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/fare-split/:rideId"
                element={
                  <ProtectedRoute roles={['passenger', 'admin']}>
                    <FareSplittingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking-confirmation/:bookingId"
                element={
                  <ProtectedRoute>
                    <BookingConfirmationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ride-tracking/:bookingId"
                element={
                  <ProtectedRoute>
                    <RideTrackingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/rate/:bookingId"
                element={
                  <ProtectedRoute>
                    <RatingReviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute roles={['passenger', 'admin']}>
                    <BookingHistoryPage />
                  </ProtectedRoute>
                }
              />

              {/* Driver & Admin Pages */}
              <Route
                path="/driver/dashboard"
                element={
                  <ProtectedRoute roles={['driver', 'admin']}>
                    <DriverDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
