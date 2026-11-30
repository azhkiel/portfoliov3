export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  errors?: Record<string, string[]>
}

export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'user'
  created_at: string
  updated_at?: string
}

export interface AdminUser extends User {
  links_count?: number
  notes_count?: number
}

export interface Project {
  id: string
  title: string
  description: string | null
  image_url: string | null
  tags: string[]
  link: string | null
  sort_order: number
  created_at?: string
  updated_at?: string
}

export interface ContactInfo {
  id?: string
  github: string
  email: string
  linkedin: string
  instagram: string
  created_at?: string
  updated_at?: string
}

export interface FeedImage {
  id: string
  image_url: string
  order_index: number
}

export interface FeedItem {
  id: string
  caption: string | null
  created_at: string
  updated_at?: string
  images: FeedImage[]
}

export interface Testimonial {
  id: string
  name: string
  service: string | null
  rating: number | null
  message: string
  screenshot_url: string | null
  sort_order: number
  is_published: boolean
  created_at: string
  updated_at?: string
}

export interface LinkItem {
  id: string
  user_id?: string
  link: string
  caption: string | null
  created_at: string
  updated_at?: string
}

export type NoteColor = 'default' | 'muted' | 'dark'

export interface NoteItem {
  id: string
  user_id: string
  title: string | null
  content: string | null
  color: NoteColor
  pinned: boolean
  archived: boolean
  created_at: string
  updated_at: string
}

export interface PortfolioPayload {
  projects: Project[]
  contact: ContactInfo | null
  feeds: FeedItem[]
  testimonials: Testimonial[]
}

export interface UploadResult {
  url: string
  folder: string
  filename: string
}
