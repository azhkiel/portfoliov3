import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { adminService, type Testimonial } from '@/services/api'
import AssistanceTab from './AssistanceTab'
import Toast, { type ToastMessage } from '@/components/linkjar/Toast'

export default function AssistanceDashboardPage() {
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const addToast = useCallback((msg: string, type: ToastMessage['type'] = 'success') => {
    setToasts((prev) => [...prev, { id: Math.random().toString(36).slice(2), message: msg, type }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    let active = true
    adminService
      .getTestimonials()
      .then((data) => {
        if (active) setItems(data ?? [])
      })
      .catch(() => {
        if (active) addToast('Gagal memuat testimoni.', 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [addToast])

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Assistance — Testimonials</h1>
            <p className="text-xs text-gray-500">Kelola testimoni &amp; screenshot chat untuk /assistance</p>
          </div>
          <div className="flex gap-2">
            <Link to="/assistance" className="px-3 py-1.5 rounded-lg text-sm border border-gray-200 hover:bg-gray-50">
              Lihat /assistance ↗
            </Link>
            <Link to="/dashboard/portfolio" className="px-3 py-1.5 rounded-lg text-sm border border-gray-200 hover:bg-gray-50">
              ← Portfolio
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-200">
            Memuat testimoni...
          </div>
        ) : (
          <AssistanceTab items={items} onChange={setItems} onToast={addToast} />
        )}
      </main>

      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
