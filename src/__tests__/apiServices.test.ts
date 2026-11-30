import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import {
  apiClient,
  authService,
  portfolioService,
  linkjarService,
  adminService,
  extractApiError,
} from '@/services/api'

describe('Centralized API Services', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  describe('authService', () => {
    it('fetches CSRF cookie and posts login credentials', async () => {
      const csrfSpy = vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: {} })
      const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Login successful',
          data: { id: 'u1', username: 'azriel', email: 'a@b.com', role: 'admin', created_at: '2026-01-01' },
        },
      })

      const user = await authService.login({ email: 'a@b.com', password: 'Password123' })

      expect(csrfSpy).toHaveBeenCalledWith(
        expect.stringContaining('/sanctum/csrf-cookie'),
        expect.objectContaining({ withCredentials: true })
      )
      expect(postSpy).toHaveBeenCalledWith('/login', { email: 'a@b.com', password: 'Password123' })
      expect(user.role).toBe('admin')
      expect(user.username).toBe('azriel')
    })

    it('fetches CSRF cookie and posts register payload with password_confirmation', async () => {
      vi.spyOn(axios, 'get').mockResolvedValueOnce({ data: {} })
      const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Registered',
          data: { id: 'u2', username: 'newuser', email: 'n@b.com', role: 'user', created_at: '2026-01-01' },
        },
      })

      const payload = {
        username: 'newuser',
        email: 'n@b.com',
        password: 'Password123',
        password_confirmation: 'Password123',
      }
      const user = await authService.register(payload)

      expect(postSpy).toHaveBeenCalledWith('/register', payload)
      expect(user.role).toBe('user')
    })

    it('returns null on unauthenticated getUser()', async () => {
      vi.spyOn(apiClient, 'get').mockRejectedValueOnce(new Error('401'))
      const user = await authService.getUser()
      expect(user).toBeNull()
    })

    it('calls POST /logout on logout()', async () => {
      const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({ data: { success: true, data: null } })
      await authService.logout()
      expect(postSpy).toHaveBeenCalledWith('/logout')
    })
  })

  describe('portfolioService', () => {
    it('fetches aggregated portfolio payload', async () => {
      const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
        data: {
          success: true,
          data: { projects: [], contact: null, feeds: [], testimonials: [] },
        },
      })
      const result = await portfolioService.getPortfolio()
      expect(getSpy).toHaveBeenCalledWith('/portfolio')
      expect(result.projects).toEqual([])
    })

    it('fetches projects, feeds, testimonials, and contact', async () => {
      const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValue({ data: { success: true, data: [] } })
      await portfolioService.getProjects()
      await portfolioService.getFeeds()
      await portfolioService.getTestimonials()
      await portfolioService.getContact()

      expect(getSpy).toHaveBeenNthCalledWith(1, '/projects')
      expect(getSpy).toHaveBeenNthCalledWith(2, '/feeds')
      expect(getSpy).toHaveBeenNthCalledWith(3, '/testimonials')
      expect(getSpy).toHaveBeenNthCalledWith(4, '/contact')
    })
  })

  describe('linkjarService', () => {
    it('supports full Links CRUD', async () => {
      const linkObj = { id: 'l1', link: 'https://laravel.com', caption: 'Laravel', created_at: '2026-01-01' }
      const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({ data: { success: true, data: [linkObj] } })
      const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({ data: { success: true, data: linkObj } })
      const putSpy = vi.spyOn(apiClient, 'put').mockResolvedValueOnce({ data: { success: true, data: linkObj } })
      const delSpy = vi.spyOn(apiClient, 'delete').mockResolvedValueOnce({ data: { success: true, data: null } })

      const list = await linkjarService.getLinks()
      expect(list).toHaveLength(1)
      expect(getSpy).toHaveBeenCalledWith('/links')

      await linkjarService.createLink({ link: 'https://laravel.com', caption: 'Laravel' })
      expect(postSpy).toHaveBeenCalledWith('/links', { link: 'https://laravel.com', caption: 'Laravel' })

      await linkjarService.updateLink('l1', { link: 'https://laravel.com', caption: 'Updated' })
      expect(putSpy).toHaveBeenCalledWith('/links/l1', { link: 'https://laravel.com', caption: 'Updated' })

      await linkjarService.deleteLink('l1')
      expect(delSpy).toHaveBeenCalledWith('/links/l1')
    })

    it('supports Notes CRUD plus pin and archive toggles', async () => {
      const noteObj = {
        id: 'n1',
        user_id: 'u1',
        title: 'Idea',
        content: 'Build fast',
        color: 'dark' as const,
        pinned: true,
        archived: false,
        created_at: '2026-01-01',
        updated_at: '2026-01-01',
      }
      const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { success: true, data: noteObj } })

      await linkjarService.createNote({ title: 'Idea', content: 'Build fast', color: 'dark', pinned: true })
      await linkjarService.togglePinNote('n1')
      await linkjarService.toggleArchiveNote('n1')

      expect(postSpy).toHaveBeenNthCalledWith(1, '/notes', {
        title: 'Idea',
        content: 'Build fast',
        color: 'dark',
        pinned: true,
      })
      expect(postSpy).toHaveBeenNthCalledWith(2, '/notes/n1/pin')
      expect(postSpy).toHaveBeenNthCalledWith(3, '/notes/n1/archive')
    })
  })

  describe('adminService', () => {
    it('handles admin feed update, deletion, and image upload', async () => {
      const putSpy = vi.spyOn(apiClient, 'put').mockResolvedValueOnce({
        data: { success: true, data: { id: 'f1', caption: 'Updated', created_at: '2026-01-01', images: [] } },
      })
      const delSpy = vi.spyOn(apiClient, 'delete').mockResolvedValueOnce({
        data: { success: true, data: null },
      })
      const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          data: { url: '/storage/feeds/abc.jpg', folder: 'feeds', filename: 'abc.jpg' },
        },
      })

      const updated = await adminService.updateFeed('f1', 'Updated')
      expect(putSpy).toHaveBeenCalledWith('/admin/feeds/f1', { caption: 'Updated' })
      expect(updated.caption).toBe('Updated')

      await adminService.deleteFeed('f1')
      expect(delSpy).toHaveBeenCalledWith('/admin/feeds/f1')

      const file = new File(['dummy'], 'photo.jpg', { type: 'image/jpeg' })
      const upload = await adminService.uploadImage(file, 'feeds')
      expect(postSpy).toHaveBeenCalledWith(
        '/admin/upload',
        expect.any(FormData),
        expect.objectContaining({ headers: { 'Content-Type': 'multipart/form-data' } })
      )
      expect(upload.url).toBe('/storage/feeds/abc.jpg')
    })
  })

  describe('extractApiError', () => {
    it('extracts first Laravel validation error message', () => {
      const axiosLikeError = {
        isAxiosError: true,
        response: {
          data: {
            success: false,
            message: 'Validation failed',
            errors: {
              email: ['The email has already been taken.'],
            },
          },
        },
      }
      expect(extractApiError(axiosLikeError, 'Fallback')).toBe('The email has already been taken.')
    })

    it('falls back gracefully for unknown errors', () => {
      expect(extractApiError(null, 'Custom fallback')).toBe('Custom fallback')
    })
  })
})
