import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Landing from './pages/Landing'
import AdminLogin from './pages/AdminLogin'
import Dashboard from './pages/Dashboard'
import SubmissionsTable from './admin/SubmissionsTable'
import QuizManager from './admin/QuizManager'
import VideoManager from './admin/VideoManager'
import Settings from './admin/Settings'

// Protected Route Component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="spinner" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin" replace />
  }

  return children
}

// App Routes
function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <Routes>
      {/* Public Landing Page */}
      <Route path="/" element={<Landing />} />

      {/* Admin Login - redirect to dashboard if already logged in */}
      <Route
        path="/admin"
        element={user ? <Navigate to="/admin/dashboard" replace /> : <AdminLogin />}
      />

      {/* Protected Admin Dashboard */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      >
        {/* Dashboard child routes */}
        <Route index element={<SubmissionsTable />} />
        <Route path="quiz" element={<QuizManager />} />
        <Route path="video" element={<VideoManager />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
