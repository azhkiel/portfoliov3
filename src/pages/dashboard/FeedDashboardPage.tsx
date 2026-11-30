import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { adminService, type FeedItem } from '@/services/api'
import FeedForm from './FeedForm'
import FeedList from './FeedList'
import Toast, { type ToastMessage } from '@/components/linkjar/Toast'

export default function FeedDashboardPage() {
  const [feeds, setFeeds] = useState<FeedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    setToasts((prev) => [...prev, { id: Math.random().toString(36).slice(2), message, type }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    let active = true
    adminService
      .getFeeds()
      .then((data) => {
        if (active) setFeeds(data ?? [])
      })
      .catch(() => {
        if (active) addToast('Gagal memuat feed.', 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [addToast])

  return (
    <div className="min-h-screen bg-gray-50 pb-16" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-black">Feed Dashboard</h1>
            <p className="text-xs text-gray-500">Kelola postingan visual journal Anda</p>
          </div>
          <div className="flex gap-2">
            <Link to="/feed" className="px-3 py-1.5 rounded-lg text-sm border border-gray-200 hover:bg-gray-50">
              Lihat /feed ↗
            </Link>
            <Link to="/dashboard/portfolio" className="px-3 py-1.5 rounded-lg text-sm border border-gray-200 hover:bg-gray-50">
              ← Portfolio
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8 mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <FeedForm
                onCreated={(newFeed) => setFeeds((prev) => [newFeed, ...prev])}
                onToast={addToast}
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            {loading ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
                Memuat feed...
              </div>
            ) : (
              <FeedList
                feeds={feeds}
                onUpdated={(updated) => setFeeds((prev) => prev.map((f) => (f.id === updated.id ? updated : f)))}
                onDeleted={(id) => setFeeds((prev) => prev.filter((f) => f.id !== id))}
                onToast={addToast}
              />
            )}
          </div>
        </div>
      </div>

      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
