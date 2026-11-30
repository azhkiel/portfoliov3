import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { extractApiError } from '@/services/api'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const cleanUsername = username.trim().toLowerCase()
    if (cleanUsername.length < 3) {
      setError('Username minimal 3 karakter.')
      return
    }
    if (!/^[a-zA-Z0-9_\-.]+$/.test(cleanUsername)) {
      setError('Username hanya boleh huruf, angka, titik, strip, dan garis bawah.')
      return
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter (kombinasi huruf dan angka).')
      return
    }
    if (password !== confirm) {
      setError('Password tidak cocok.')
      return
    }

    setLoading(true)
    try {
      await register({
        username: cleanUsername,
        email: email.trim().toLowerCase(),
        password,
        password_confirmation: confirm,
      })
      navigate('/links', { replace: true })
    } catch (err) {
      setError(extractApiError(err, 'Pendaftaran gagal. Periksa kembali data kamu.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-white flex items-center justify-center p-4"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <div className="border border-gray-200 rounded-xl w-full max-w-sm p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-xl font-semibold text-gray-900">Buat akun</h1>
          <p className="text-gray-400 text-sm mt-1">Gratis, selamanya</p>
        </div>

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div>
            <label htmlFor="reg-username" className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
            <input
              id="reg-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="azriel123"
              required
              minLength={3}
              maxLength={30}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-black focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kamu@email.com"
              required
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-black focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 karakter (huruf & angka)"
              required
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-black focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-gray-700 mb-1.5">Konfirmasi password</label>
            <input
              id="reg-confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Ulangi password"
              required
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-black focus:outline-none transition-colors"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full py-2.5 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Mendaftar...' : 'Daftar'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-black font-medium hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  )
}
