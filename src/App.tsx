import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { LanguageProvider } from '@/context/LanguageContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import HomePage from '@/pages/HomePage'
import ProjectsPage from '@/pages/ProjectsPage'
import AssistancePage from '@/pages/AssistancePage'
import FeedPage from '@/pages/FeedPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import LinksPage from '@/pages/LinksPage'
import PortfolioDashboardPage from '@/pages/dashboard/PortfolioDashboardPage'
import AssistanceDashboardPage from '@/pages/dashboard/AssistanceDashboardPage'
import FeedDashboardPage from '@/pages/dashboard/FeedDashboardPage'

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/assistance" element={<AssistancePage />} />
      <Route path="/feed" element={<FeedPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Authenticated User Routes */}
      <Route
        path="/links"
        element={
          <ProtectedRoute>
            <LinksPage />
          </ProtectedRoute>
        }
      />

      {/* Admin-Protected Dashboard Routes */}
      <Route
        path="/dashboard/portfolio"
        element={
          <ProtectedRoute requireAdmin>
            <PortfolioDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/assistance"
        element={
          <ProtectedRoute requireAdmin>
            <AssistanceDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/feed"
        element={
          <ProtectedRoute requireAdmin>
            <FeedDashboardPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}
