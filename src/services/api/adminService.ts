import { apiClient } from './apiClient'
import type {
  AdminUser,
  ApiResponse,
  ContactInfo,
  FeedItem,
  Project,
  Testimonial,
  UploadResult,
  User,
} from './types'

export interface ProjectPayload {
  title: string
  description?: string | null
  image_url?: string | null
  tags?: string[]
  link?: string | null
  sort_order?: number
}

export interface TestimonialPayload {
  name: string
  service?: string | null
  rating?: number | null
  message: string
  screenshot_url?: string | null
  sort_order?: number
  is_published?: boolean
}

export interface CreateFeedPayload {
  caption?: string | null
  images: Array<{ image_url: string; order_index: number }>
}

export type UploadFolder = 'feeds' | 'projects' | 'testimonials' | 'uploads'

export const adminService = {
  async verifyAdmin(): Promise<User> {
    const { data } = await apiClient.get<ApiResponse<User>>('/admin/verify')
    return data.data
  },

  // ── Users ──
  async getUsers(): Promise<AdminUser[]> {
    const { data } = await apiClient.get<ApiResponse<AdminUser[]>>('/admin/users')
    return data.data
  },

  async deleteUser(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/admin/users/${id}`)
  },

  // ── Projects ──
  async getProjects(): Promise<Project[]> {
    const { data } = await apiClient.get<ApiResponse<Project[]>>('/admin/projects')
    return data.data
  },

  async createProject(payload: ProjectPayload): Promise<Project> {
    const { data } = await apiClient.post<ApiResponse<Project>>('/admin/projects', payload)
    return data.data
  },

  async updateProject(id: string, payload: Partial<ProjectPayload>): Promise<Project> {
    const { data } = await apiClient.put<ApiResponse<Project>>(`/admin/projects/${id}`, payload)
    return data.data
  },

  async deleteProject(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/admin/projects/${id}`)
  },

  async reorderProjects(orders: Array<{ id: string; sort_order: number }>): Promise<void> {
    await apiClient.post<ApiResponse<null>>('/admin/projects/reorder', { orders })
  },

  // ── Contact ──
  async getContact(): Promise<ContactInfo | null> {
    const { data } = await apiClient.get<ApiResponse<ContactInfo | null>>('/admin/contact')
    return data.data
  },

  async updateContact(payload: Omit<ContactInfo, 'id' | 'created_at' | 'updated_at'>): Promise<ContactInfo> {
    const { data } = await apiClient.put<ApiResponse<ContactInfo>>('/admin/contact', payload)
    return data.data
  },

  // ── Testimonials ──
  async getTestimonials(): Promise<Testimonial[]> {
    const { data } = await apiClient.get<ApiResponse<Testimonial[]>>('/admin/testimonials')
    return data.data
  },

  async createTestimonial(payload: TestimonialPayload): Promise<Testimonial> {
    const { data } = await apiClient.post<ApiResponse<Testimonial>>('/admin/testimonials', payload)
    return data.data
  },

  async updateTestimonial(id: string, payload: Partial<TestimonialPayload>): Promise<Testimonial> {
    const { data } = await apiClient.put<ApiResponse<Testimonial>>(`/admin/testimonials/${id}`, payload)
    return data.data
  },

  async deleteTestimonial(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/admin/testimonials/${id}`)
  },

  // ── Feeds ──
  async getFeeds(): Promise<FeedItem[]> {
    const { data } = await apiClient.get<ApiResponse<FeedItem[]>>('/admin/feeds')
    return data.data
  },

  async createFeed(payload: CreateFeedPayload): Promise<FeedItem> {
    const { data } = await apiClient.post<ApiResponse<FeedItem>>('/admin/feeds', payload)
    return data.data
  },

  async updateFeed(id: string, caption: string | null): Promise<FeedItem> {
    const { data } = await apiClient.put<ApiResponse<FeedItem>>(`/admin/feeds/${id}`, { caption })
    return data.data
  },

  async deleteFeed(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/admin/feeds/${id}`)
  },

  // ── File Upload (local public storage) ──
  async uploadImage(file: File | Blob, folder: UploadFolder = 'uploads', filename?: string): Promise<UploadResult> {
    const formData = new FormData()
    if (file instanceof File) {
      formData.append('file', file)
    } else {
      formData.append('file', file, filename || `upload-${Date.now()}.jpg`)
    }
    formData.append('folder', folder)

    const { data } = await apiClient.post<ApiResponse<UploadResult>>('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },
}
