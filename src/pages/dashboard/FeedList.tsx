import { useState } from 'react'
import { adminService, extractApiError, type FeedItem } from '@/services/api'
import type { ToastMessage } from '@/components/linkjar/Toast'

interface Props {
  feeds: FeedItem[]
  onUpdated: (feed: FeedItem) => void
  onDeleted: (id: string) => void
  onToast: (msg: string, type?: ToastMessage['type']) => void
}

export default function FeedList({ feeds, onUpdated, onDeleted, onToast }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editCaption, setEditCaption] = useState('')
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<FeedItem | null>(null)

  const startEdit = (feed: FeedItem) => {
    setEditingId(feed.id)
    setEditCaption(feed.caption || '')
  }

  const handleUpdate = async (id: string) => {
    setLoadingId(id)
    try {
      const updated = await adminService.updateFeed(id, editCaption.trim() || null)
      onUpdated(updated)
      setEditingId(null)
      onToast('Caption diperbarui.')
    } catch (err) {
      onToast(extractApiError(err, 'Gagal memperbarui caption.'), 'error')
    } finally {
      setLoadingId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const id = deleteTarget.id
    setLoadingId(id)
    try {
      await adminService.deleteFeed(id)
      onDeleted(id)
      onToast('Post dihapus.', 'warning')
      setDeleteTarget(null)
    } catch (err) {
      onToast(extractApiError(err, 'Gagal menghapus post.'), 'error')
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-black">Kelola Feed Anda</h2>
        </div>

        <div className="divide-y divide-gray-200">
          {feeds.length === 0 ? (
            <div className="p-6 text-center text-gray-500">Belum ada post.</div>
          ) : (
            feeds.map((feed) => {
              const sortedImages = [...(feed.images || [])].sort((a, b) => a.order_index - b.order_index)
              return (
                <div key={feed.id} className="p-6 flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-48 aspect-square relative rounded-lg overflow-hidden bg-gray-100 shrink-0">
                    {sortedImages.length > 0 ? (
                      <img
                        src={sortedImages[0].image_url}
                        alt="Thumbnail"
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                    )}
                    {sortedImages.length > 1 && (
                      <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                        +{sortedImages.length - 1}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col">
                    <div className="text-sm text-gray-400 mb-2">
                      Dibuat pada: {new Date(feed.created_at).toLocaleString('id-ID')}
                    </div>

                    {editingId === feed.id ? (
                      <div className="flex-1 flex flex-col gap-3">
                        <textarea
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-black focus:border-black"
                          rows={3}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdate(feed.id)}
                            disabled={loadingId === feed.id}
                            className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50"
                          >
                            {loadingId === feed.id ? 'Menyimpan...' : 'Simpan'}
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            disabled={loadingId === feed.id}
                            className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 disabled:opacity-50"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-between">
                        <p className="text-gray-800 text-sm whitespace-pre-wrap">
                          {feed.caption || <span className="italic text-gray-400">Tidak ada caption.</span>}
                        </p>

                        <div className="flex gap-3 mt-4">
                          <button
                            onClick={() => startEdit(feed)}
                            disabled={loadingId === feed.id}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
                          >
                            Edit Caption
                          </button>
                          <button
                            onClick={() => setDeleteTarget(feed)}
                            disabled={loadingId === feed.id}
                            className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                          >
                            {loadingId === feed.id ? 'Menghapus...' : 'Hapus Post'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
            <h3 className="font-bold text-gray-900">Hapus post feed?</h3>
            <p className="text-sm text-gray-500 mt-2">
              Post dan semua gambar terkait akan dihapus permanen.
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                disabled={loadingId === deleteTarget.id}
                className="flex-1 py-2 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-60"
              >
                {loadingId === deleteTarget.id ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
