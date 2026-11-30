import axios, { AxiosError } from 'axios'
import type { ApiResponse } from './types'

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'
export const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || ''

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

export async function ensureCsrfCookie(): Promise<void> {
  const url = BACKEND_BASE_URL
    ? `${BACKEND_BASE_URL.replace(/\/$/, '')}/sanctum/csrf-cookie`
    : '/sanctum/csrf-cookie'

  await axios.get(url, {
    withCredentials: true,
    headers: { Accept: 'application/json' },
  })
}

export function extractApiError(error: unknown, fallback = 'Terjadi kesalahan. Coba lagi.'): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<ApiResponse<unknown>>
    const data = err.response?.data
    if (data?.errors) {
      const firstField = Object.values(data.errors)[0]
      if (Array.isArray(firstField) && firstField[0]) {
        return firstField[0]
      }
    }
    if (data?.message) {
      return data.message
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
