import { useLanguage } from '@/context/LanguageContext'
import { useLocation } from 'react-router-dom'

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage()
  const location = useLocation()

  // Don't show language toggle on assistance page
  const showToggle = !location.pathname.includes('/assistance')

  if (!showToggle) return null

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setLanguage('id')}
        className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
          language === 'id'
            ? 'bg-black text-white'
            : 'text-gray-600 hover:text-black'
        }`}
        aria-label="Switch to Indonesian"
      >
        ID
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
          language === 'en'
            ? 'bg-black text-white'
            : 'text-gray-600 hover:text-black'
        }`}
        aria-label="Switch to English"
      >
        EN
      </button>
    </div>
  )
}