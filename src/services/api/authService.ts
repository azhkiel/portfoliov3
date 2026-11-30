import { apiClient, ensureCsrfCookie } from './apiClient'
import type { ApiResponse, User } from './types'

export interface RegisterPayload {
  username: string
  email: string
  password: string
  password_confirmation: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface ResetPasswordPayload {
  token: string
  email: string
  password: string
  password_confirmation: string
}

export const authService = {
  async register(payload: RegisterPayload): Promise<User> {
    await ensureCsrfCookie()
    const { data } = await apiClient.post<ApiResponse<User>>('/register', payload)
    return data.data
  },

  async login(payload: LoginPayload): Promise<User> {
    await ensureCsrfCookie()
    const { data } = await apiClient.post<ApiResponse<User>>('/login', payload)
    return data.data
  },

  async logout(): Promise<void> {
    await apiClient.post<ApiResponse<null>>('/logout')
  },

  async getUser(): Promise<User | null> {
    try {
      const { data } = await apiClient.get<ApiResponse<User>>('/user')
      return data.data
    } catch {
      return null
    }
  },

  async forgotPassword(email: string): Promise<string> {
    await ensureCsrfCookie()
    const { data } = await apiClient.post<ApiResponse<null>>('/forgot-password', { email })
    return data.message
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<string> {
    await ensureCsrfCookie()
    const { data } = await apiClient.post<ApiResponse<null>>('/reset-password', payload)
    return data.message
  },
}
