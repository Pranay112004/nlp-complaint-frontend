import { Navigate } from 'react-router-dom'

function ProtectedRoute({ session, requiredRole, children }) {
  if (!session) {
    return <Navigate to="/" replace />
  }

  if (requiredRole && session.role !== requiredRole) {
    const redirectPath = session.role === 'admin' ? '/admin' : '/user'
    return <Navigate to={redirectPath} replace />
  }

  return children
}

export default ProtectedRoute
