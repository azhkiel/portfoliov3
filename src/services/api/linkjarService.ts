import { apiClient } from './apiClient'
import type { ApiResponse, LinkItem, NoteColor, NoteItem } from './types'

export interface LinkPayload {
  link: string
  caption?: string | null
}

export interface NotePayload {
  title?: string | null
  content?: string | null
  color?: NoteColor
  pinned?: boolean
  archived?: boolean
}

export interface NoteQueryParams {
  q?: string
  color?: NoteColor
  pinned?: boolean
  archived?: boolean
}

export const linkjarService = {
  // ── Links ──
  async getLinks(): Promise<LinkItem[]> {
    const { data } = await apiClient.get<ApiResponse<LinkItem[]>>('/links')
    return data.data
  },

  async createLink(payload: LinkPayload): Promise<LinkItem> {
    const { data } = await apiClient.post<ApiResponse<LinkItem>>('/links', payload)
    return data.data
  },

  async updateLink(id: string, payload: LinkPayload): Promise<LinkItem> {
    const { data } = await apiClient.put<ApiResponse<LinkItem>>(`/links/${id}`, payload)
    return data.data
  },

  async deleteLink(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/links/${id}`)
  },

  // ── Notes ──
  async getNotes(params?: NoteQueryParams): Promise<NoteItem[]> {
    const { data } = await apiClient.get<ApiResponse<NoteItem[]>>('/notes', { params })
    return data.data
  },

  async createNote(payload: NotePayload): Promise<NoteItem> {
    const { data } = await apiClient.post<ApiResponse<NoteItem>>('/notes', payload)
    return data.data
  },

  async updateNote(id: string, payload: NotePayload): Promise<NoteItem> {
    const { data } = await apiClient.put<ApiResponse<NoteItem>>(`/notes/${id}`, payload)
    return data.data
  },

  async deleteNote(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/notes/${id}`)
  },

  async togglePinNote(id: string): Promise<NoteItem> {
    const { data } = await apiClient.post<ApiResponse<NoteItem>>(`/notes/${id}/pin`)
    return data.data
  },

  async toggleArchiveNote(id: string): Promise<NoteItem> {
    const { data } = await apiClient.post<ApiResponse<NoteItem>>(`/notes/${id}/archive`)
    return data.data
  },
}
