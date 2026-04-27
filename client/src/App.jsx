import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SearchPage from './pages/SearchPage'
import VehicleDetailsPage from './pages/VehicleDetailsPage'
import UserDashboard from './pages/UserDashboard'
import DriverDashboard from './pages/DriverDashboard'
import AdminPanel from './pages/AdminPanel'
import LiveTrackingPage from './pages/LiveTrackingPage'
import SeatBookingPage from './pages/SeatBookingPage'
import PaymentPage from './pages/PaymentPage'
import MyBookingsPage from './pages/MyBookingsPage'

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { borderRadius: '12px', fontWeight: 600 },
            }}
          />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/search" element={<SearchPage />} />

            {/* Protected Routes - User */}
            <Route path="/vehicle-details/:id" element={<VehicleDetailsPage />} />
            <Route path="/dashboard" element={
              <ProtectedRoute roles={['user']}>
                <UserDashboard />
              </ProtectedRoute>
            } />
            <Route path="/my-bookings" element={
              <ProtectedRoute roles={['user']}>
                <MyBookingsPage />
              </ProtectedRoute>
            } />
            <Route path="/payment" element={
              <ProtectedRoute roles={['user']}>
                <PaymentPage />
              </ProtectedRoute>
            } />

            {/* Protected Routes - Driver */}
            <Route path="/driver" element={
              <ProtectedRoute roles={['driver']}>
                <DriverDashboard />
              </ProtectedRoute>
            } />

            {/* Protected Routes - Admin */}
            <Route path="/admin" element={
              <ProtectedRoute roles={['admin']}>
                <AdminPanel />
              </ProtectedRoute>
            } />

            {/* Live Tracking */}
            <Route path="/live-tracking/:vehicleId" element={<LiveTrackingPage />} />

            {/* Legacy routes for backward compatibility */}
            <Route path="/tracking/:vehicleId" element={<LiveTrackingPage />} />
            <Route path="/vehicle/:vehicleId" element={<VehicleDetailsPage />} />
            <Route path="/booking/:vehicleId" element={<SeatBookingPage />} />
            <Route path="/payment/:bookingId" element={<PaymentPage />} />

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
