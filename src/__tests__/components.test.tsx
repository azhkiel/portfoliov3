import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import SnakeGame from '@/components/SnakeGame'
import PortfolioPage from '@/components/portfolio/PortfolioPage'
import { authService, type FeedItem, type Project, type User } from '@/services/api'

const regularUser: User = {
  id: 'user-1',
  username: 'alice',
  email: 'alice@example.com',
  role: 'user',
  created_at: '2026-01-01T00:00:00Z',
}

const adminUser: User = {
  id: 'admin-1',
  username: 'azriel',
  email: 'admin@example.com',
  role: 'admin',
  created_at: '2026-01-01T00:00:00Z',
}

describe('Frontend Components & Route Guards', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  describe('ProtectedRoute', () => {
    it('redirects unauthenticated guests to /login', async () => {
      vi.spyOn(authService, 'getUser').mockResolvedValueOnce(null)

      render(
        <MemoryRouter initialEntries={['/links']}>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<div>Login Screen</div>} />
              <Route
                path="/links"
                element={
                  <ProtectedRoute>
                    <div>LinkJar Private Area</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      )

      expect(await screen.findByText('Login Screen')).toBeInTheDocument()
    })

    it('blocks regular users from requireAdmin routes and redirects home', async () => {
      vi.spyOn(authService, 'getUser').mockResolvedValueOnce(regularUser)

      render(
        <MemoryRouter initialEntries={['/dashboard/portfolio']}>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<div>Public Home</div>} />
              <Route
                path="/dashboard/portfolio"
                element={
                  <ProtectedRoute requireAdmin>
                    <div>Admin Dashboard</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      )

      expect(await screen.findByText('Public Home')).toBeInTheDocument()
    })

    it('allows admins into requireAdmin routes', async () => {
      vi.spyOn(authService, 'getUser').mockResolvedValueOnce(adminUser)

      render(
        <MemoryRouter initialEntries={['/dashboard/portfolio']}>
          <AuthProvider>
            <Routes>
              <Route
                path="/dashboard/portfolio"
                element={
                  <ProtectedRoute requireAdmin>
                    <div>Admin Dashboard</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      )

      expect(await screen.findByText('Admin Dashboard')).toBeInTheDocument()
    })
  })

  describe('LoginPage', () => {
    it('submits credentials and redirects admin to /dashboard/portfolio', async () => {
      vi.spyOn(authService, 'getUser').mockResolvedValueOnce(null)
      const loginSpy = vi.spyOn(authService, 'login').mockResolvedValueOnce(adminUser)

      render(
        <MemoryRouter initialEntries={['/login']}>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/dashboard/portfolio" element={<div>Admin Portfolio Manager</div>} />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      )

      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.com' } })
      fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Secret123' } })
      fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))

      await waitFor(() => {
        expect(loginSpy).toHaveBeenCalledWith({ email: 'admin@example.com', password: 'Secret123' })
      })
      expect(await screen.findByText('Admin Portfolio Manager')).toBeInTheDocument()
    })
  })

  describe('RegisterPage', () => {
    it('shows validation error when password confirmation does not match', async () => {
      vi.spyOn(authService, 'getUser').mockResolvedValueOnce(null)

      render(
        <MemoryRouter initialEntries={['/register']}>
          <AuthProvider>
            <RegisterPage />
          </AuthProvider>
        </MemoryRouter>
      )

      fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'tester123' } })
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'tester@example.com' } })
      fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Password123' } })
      fireEvent.change(screen.getByLabelText('Konfirmasi password'), { target: { value: 'Different123' } })
      fireEvent.click(screen.getByRole('button', { name: 'Daftar' }))

      expect(await screen.findByText('Password tidak cocok.')).toBeInTheDocument()
    })
  })

  describe('SnakeGame & PortfolioPage', () => {
    it('renders SnakeGame idle prompt and score counters', () => {
      const onEnter = vi.fn()
      render(<SnakeGame onEnterPortfolio={onEnter} />)
      expect(screen.getByText('Skor')).toBeInTheDocument()
      expect(screen.getByText('High Score')).toBeInTheDocument()
      expect(screen.getByText('Klik / Tap / Swipe untuk Main')).toBeInTheDocument()
    })

    it('renders PortfolioPage with capped 3 projects, See All CTA, and Laravel feed.images', () => {
      const projects: Project[] = [1, 2, 3, 4].map((n) => ({
        id: `p-${n}`,
        title: `Project ${n}`,
        description: `Description ${n}`,
        image_url: null,
        tags: ['Laravel', 'React'],
        link: `https://example.com/${n}`,
        sort_order: n,
      }))

      const feeds: FeedItem[] = [
        {
          id: 'f-1',
          caption: 'Laravel migration launch!',
          created_at: '2026-05-01T10:00:00Z',
          images: [
            { id: 'img-1', image_url: '/storage/feeds/1.jpg', order_index: 0 },
            { id: 'img-2', image_url: '/storage/feeds/2.jpg', order_index: 1 },
          ],
        },
      ]

      render(
        <MemoryRouter>
          <PortfolioPage projects={projects} contact={null} feeds={feeds} />
        </MemoryRouter>
      )

      expect(screen.getByText('Moch Azriel Maulana Racmadhani')).toBeInTheDocument()
      expect(screen.getByText('Project 1')).toBeInTheDocument()
      expect(screen.getByText('Project 3')).toBeInTheDocument()
      expect(screen.queryByText('Project 4')).not.toBeInTheDocument()
      expect(screen.getByText('Lihat Semua Proyek (4) →')).toBeInTheDocument()
      expect(screen.getByText('Laravel migration launch!')).toBeInTheDocument()
    })
  })
})
