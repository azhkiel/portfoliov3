import { useState, useCallback, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusIcon, ArchiveIcon } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { linkjarService, type LinkItem, type NoteColor, type NoteItem } from '@/services/api'
import LinkCard from '@/components/linkjar/LinkCard'
import LinkModal from '@/components/linkjar/LinkModal'
import DeleteModal from '@/components/linkjar/DeleteModal'
import SearchBar from '@/components/linkjar/SearchBar'
import Toast, { type ToastMessage } from '@/components/linkjar/Toast'
import TabSwitcher from '@/components/linkjar/TabSwitcher'
import NoteModal from '@/components/linkjar/NoteModal'
import NotesGrid from '@/components/linkjar/NotesGrid'

type ActiveTab = 'links' | 'notes'

export default function LinksPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [tab, setTab] = useState<ActiveTab>('links')
  const [links, setLinks] = useState<LinkItem[]>([])
  const [notes, setNotes] = useState<NoteItem[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [search, setSearch] = useState('')

  const [linkModalOpen, setLinkModalOpen] = useState(false)
  const [editLink, setEditLink] = useState<LinkItem | null>(null)
  const [deleteLink, setDeleteLink] = useState<LinkItem | null>(null)
  const [savingLink, setSavingLink] = useState(false)
  const [deletingLink, setDeletingLink] = useState(false)

  const [noteModalOpen, setNoteModalOpen] = useState(false)
  const [editNote, setEditNote] = useState<NoteItem | null>(null)
  const [deleteNote, setDeleteNote] = useState<NoteItem | null>(null)
  const [savingNote, setSavingNote] = useState(false)
  const [deletingNote, setDeletingNote] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const [quickAdd, setQuickAdd] = useState(false)

  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { id, message, type }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([linkjarService.getLinks(), linkjarService.getNotes()])
      .then(([linksData, notesData]) => {
        if (!active) return
        setLinks(linksData ?? [])
        setNotes(notesData ?? [])
      })
      .catch(() => {
        if (active) addToast('Gagal memuat data LinkJar.', 'error')
      })
      .finally(() => {
        if (active) setLoadingData(false)
      })
    return () => {
      active = false
    }
  }, [addToast])

  const filteredLinks = useMemo(() => {
    if (!search.trim()) return links
    const q = search.toLowerCase()
    return links.filter(
      (l) => l.link.toLowerCase().includes(q) || (l.caption ?? '').toLowerCase().includes(q)
    )
  }, [links, search])

  const filteredNotes = useMemo(() => {
    if (!search.trim()) return notes
    const q = search.toLowerCase()
    return notes.filter(
      (n) => (n.title ?? '').toLowerCase().includes(q) || (n.content ?? '').toLowerCase().includes(q)
    )
  }, [notes, search])

  async function handleSaveLink({ link, caption }: { link: string; caption: string }) {
    setSavingLink(true)
    try {
      if (editLink) {
        const updated = await linkjarService.updateLink(editLink.id, { link, caption: caption || null })
        setLinks((prev) => prev.map((l) => (l.id === editLink.id ? updated : l)))
        addToast('Link diperbarui.')
        setLinkModalOpen(false)
        setEditLink(null)
      } else {
        const created = await linkjarService.createLink({ link, caption: caption || null })
        setLinks((prev) => [created, ...prev])
        addToast('Link ditambahkan.')
        setLinkModalOpen(false)
      }
    } catch {
      addToast(editLink ? 'Gagal menyimpan.' : 'Gagal menambah link.', 'error')
    } finally {
      setSavingLink(false)
    }
  }

  async function handleDeleteLink() {
    if (!deleteLink) return
    setDeletingLink(true)
    try {
      await linkjarService.deleteLink(deleteLink.id)
      setLinks((prev) => prev.filter((l) => l.id !== deleteLink.id))
      addToast('Link dihapus.', 'warning')
      setDeleteLink(null)
    } catch {
      addToast('Gagal menghapus.', 'error')
    } finally {
      setDeletingLink(false)
    }
  }

  async function handleSaveNote({
    title,
    content,
    color,
    pinned,
  }: {
    title: string
    content: string
    color: NoteColor
    pinned: boolean
  }) {
    setSavingNote(true)
    try {
      if (editNote) {
        const updated = await linkjarService.updateNote(editNote.id, {
          title: title || null,
          content: content || null,
          color,
          pinned,
        })
        setNotes((prev) => prev.map((n) => (n.id === editNote.id ? updated : n)))
        addToast('Catatan disimpan.')
        setNoteModalOpen(false)
        setEditNote(null)
      } else {
        const created = await linkjarService.createNote({
          title: title || null,
          content: content || null,
          color,
          pinned,
        })
        setNotes((prev) => [created, ...prev])
        addToast('Catatan ditambahkan.')
        setNoteModalOpen(false)
        setQuickAdd(false)
      }
    } catch {
      addToast(editNote ? 'Gagal menyimpan catatan.' : 'Gagal menambah catatan.', 'error')
    } finally {
      setSavingNote(false)
    }
  }

  async function handlePinNote(note: NoteItem) {
    try {
      const updated = await linkjarService.togglePinNote(note.id)
      setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)))
    } catch {
      addToast('Gagal mengubah pin.', 'error')
    }
  }

  async function handleArchiveNote(note: NoteItem) {
    try {
      const updated = await linkjarService.toggleArchiveNote(note.id)
      setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)))
      addToast(note.archived ? 'Catatan dipulihkan.' : 'Catatan diarsipkan.')
    } catch {
      addToast('Gagal mengubah arsip.', 'error')
    }
  }

  async function handleDeleteNote() {
    if (!deleteNote) return
    setDeletingNote(true)
    try {
      await linkjarService.deleteNote(deleteNote.id)
      setNotes((prev) => prev.filter((n) => n.id !== deleteNote.id))
      addToast('Catatan dihapus.', 'warning')
      setDeleteNote(null)
    } catch {
      addToast('Gagal menghapus catatan.', 'error')
    } finally {
      setDeletingNote(false)
    }
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="border-b border-gray-100 sticky top-0 z-40 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-gray-900">LinkJar</h1>
            <p className="text-xs text-gray-400">@{user?.username ?? 'user'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-400 hover:text-black transition-colors px-3 py-1.5 rounded-lg border border-transparent hover:border-gray-200"
          >
            Keluar
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
          <TabSwitcher
            active={tab}
            onChange={(t) => {
              setTab(t)
              setSearch('')
            }}
            linksCount={links.length}
            notesCount={notes.filter((n) => !n.archived).length}
          />
          <div className="flex-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder={tab === 'links' ? 'Cari link...' : 'Cari catatan...'}
            />
          </div>
        </div>

        {loadingData ? (
          <div className="text-center py-20 text-gray-400 text-sm">Memuat data...</div>
        ) : tab === 'links' ? (
          filteredLinks.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-sm">
                {search ? 'Tidak ada link yang cocok.' : 'Belum ada link tersimpan.'}
              </p>
              {!search && (
                <p className="text-gray-400 text-xs mt-1">Tekan tombol + di bawah untuk menambah.</p>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredLinks.map((link) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  onEdit={(l) => {
                    setEditLink(l)
                    setLinkModalOpen(true)
                  }}
                  onDelete={(l) => setDeleteLink(l)}
                />
              ))}
            </div>
          )
        ) : (
          <>
            {!quickAdd ? (
              <div
                onClick={() => setQuickAdd(true)}
                className="border border-gray-200 rounded-lg px-4 py-3 mb-6 cursor-text text-sm text-gray-400 hover:border-gray-400 transition-colors"
              >
                Tulis catatan...
              </div>
            ) : (
              <NoteModal
                open={true}
                editTarget={null}
                onClose={() => setQuickAdd(false)}
                onSave={handleSaveNote}
                loading={savingNote}
              />
            )}

            <div className="flex items-center justify-between mb-4">
              <span />
              <button
                onClick={() => setShowArchived((s) => !s)}
                className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                  showArchived ? 'text-black' : 'text-gray-400 hover:text-black'
                }`}
              >
                <ArchiveIcon size={13} />
                {showArchived ? 'Sembunyikan arsip' : 'Tampilkan arsip'}
              </button>
            </div>

            <NotesGrid
              notes={filteredNotes}
              showArchived={showArchived}
              onEdit={(n) => {
                setEditNote(n)
                setNoteModalOpen(true)
              }}
              onPin={handlePinNote}
              onArchive={handleArchiveNote}
              onDelete={(n) => setDeleteNote(n)}
            />
          </>
        )}
      </main>

      {tab === 'links' && (
        <button
          onClick={() => {
            setEditLink(null)
            setLinkModalOpen(true)
          }}
          className="fixed bottom-6 right-6 w-12 h-12 bg-black text-white rounded-full shadow-md flex items-center justify-center z-40 hover:bg-gray-800 transition-colors"
          aria-label="Tambah link"
        >
          <PlusIcon size={20} />
        </button>
      )}
      {tab === 'notes' && !quickAdd && (
        <button
          onClick={() => {
            setEditNote(null)
            setNoteModalOpen(true)
          }}
          className="fixed bottom-6 right-6 w-12 h-12 bg-black text-white rounded-full shadow-md flex items-center justify-center z-40 hover:bg-gray-800 transition-colors"
          aria-label="Tambah catatan"
        >
          <PlusIcon size={20} />
        </button>
      )}

      <LinkModal
        open={linkModalOpen}
        editTarget={editLink}
        onClose={() => {
          setLinkModalOpen(false)
          setEditLink(null)
        }}
        onSave={handleSaveLink}
        loading={savingLink}
      />
      <DeleteModal
        open={!!deleteLink}
        onClose={() => setDeleteLink(null)}
        onConfirm={handleDeleteLink}
        loading={deletingLink}
        itemType="link"
      />
      <NoteModal
        open={noteModalOpen}
        editTarget={editNote}
        onClose={() => {
          setNoteModalOpen(false)
          setEditNote(null)
        }}
        onSave={handleSaveNote}
        loading={savingNote}
      />
      <DeleteModal
        open={!!deleteNote}
        onClose={() => setDeleteNote(null)}
        onConfirm={handleDeleteNote}
        loading={deletingNote}
        itemType="note"
      />

      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
