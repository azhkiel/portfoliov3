import { apiClient } from './apiClient'
import type {
  ApiResponse,
  ContactInfo,
  FeedItem,
  PortfolioPayload,
  Project,
  Testimonial,
} from './types'

export const portfolioService = {
  async getPortfolio(): Promise<PortfolioPayload> {
    const { data } = await apiClient.get<ApiResponse<PortfolioPayload>>('/portfolio')
    return data.data
  },

  async getProjects(): Promise<Project[]> {
    const { data } = await apiClient.get<ApiResponse<Project[]>>('/projects')
    return data.data
  },

  async getFeeds(): Promise<FeedItem[]> {
    const { data } = await apiClient.get<ApiResponse<FeedItem[]>>('/feeds')
    return data.data
  },

  async getTestimonials(): Promise<Testimonial[]> {
    const { data } = await apiClient.get<ApiResponse<Testimonial[]>>('/testimonials')
    return data.data
  },

  async getContact(): Promise<ContactInfo | null> {
    const { data } = await apiClient.get<ApiResponse<ContactInfo | null>>('/contact')
    return data.data
  },
}
