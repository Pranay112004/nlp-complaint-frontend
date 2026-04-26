import { useMemo, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage.jsx'
import UserDashboard from './pages/UserDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { clearSession, getSession } from './utils/storage.js'

function App() {
  const [session, setSession] = useState(() => getSession())

  const redirectPath = useMemo(() => {
    if (session?.role === 'admin') {
      return '/admin'
    }
    if (session?.role === 'user') {
      return '/user'
    }
    return '/'
  }, [session])

  const handleAuthChange = (nextSession) => {
    setSession(nextSession)
  }

  const handleLogout = () => {
    clearSession()
    setSession(null)
  }

  return (
    <div className="app-shell">
      <Routes>
        <Route
          path="/"
          element={
            <AuthPage session={session} onAuthChange={handleAuthChange} />
          }
        />
        <Route
          path="/user"
          element={
            <ProtectedRoute session={session} requiredRole="user">
              <UserDashboard session={session} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute session={session} requiredRole="admin">
              <AdminDashboard session={session} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={redirectPath} replace />} />
      </Routes>
    </div>
  )
}

export default App
