import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import { Globe } from 'lucide-react'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const { language, setLanguage, t } = useLanguage()

  const links = [
    { href: '/#home', label: t('nav.beranda') },
    { href: '/#about', label: t('nav.tentang') },
    { href: '/#projects', label: t('nav.proyek') },
    { href: '/#feed', label: t('nav.feed') },
    { href: '/#assistance', label: t('nav.assistance') },
    { href: '/#skills', label: t('nav.skills') },
  ]

  const contactLink = { href: '/#contact', label: t('nav.kontak') }

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (!href.includes('#')) return
    const id = href.split('#')[1]
    if (window.location.pathname === '/') {
      const el = document.getElementById(id)
      if (!el) return
      e.preventDefault()
      const top = el.getBoundingClientRect().top + window.scrollY - 72
      window.scrollTo({ top, behavior: 'smooth' })
      window.history.pushState(null, '', href)
    }
    setOpen(false)
  }

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (!hash) return
    const el = document.getElementById(hash)
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top, behavior: 'smooth' })
  }, [])

  return (
    <nav
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-fit rounded-full bg-white/80 backdrop-blur-md border border-white/40 shadow-lg"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <div className="flex items-center justify-between gap-6 px-6 py-3 md:gap-8 md:px-8">
        {/* Logo & Brand */}
        <Link to="/" className="flex items-center gap-2 hover:text-gray-600 transition-colors flex-shrink-0">
          <img src="/vector.png" alt="Logo" width={28} height={28} className="w-7 h-7" />
          <div className="hidden sm:block text-sm font-bold whitespace-nowrap">
            Azriel
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-6 items-center">
          {links.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              onClick={(e) => handleNavClick(e, l.href)}
              className="text-sm text-gray-600 hover:text-black transition-colors font-medium whitespace-nowrap"
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Language Toggle (Desktop) */}
        <button
          onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
          className="hidden md:flex items-center gap-1.5 text-xs text-gray-600 hover:text-black transition-colors"
          aria-label="Toggle language"
        >
          <Globe className="w-3.5 h-3.5" />
          <span className="uppercase font-medium">{language}</span>
        </button>

        {/* Contact CTA Button (Desktop) */}
        <Link
          to={contactLink.href}
          onClick={(e) => handleNavClick(e, contactLink.href)}
          className="hidden md:block px-4 py-2 text-sm font-medium text-white bg-black hover:bg-gray-900 transition-colors whitespace-nowrap"
        >
          {contactLink.label}
        </Link>

        {/* Mobile Toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden focus:outline-none flex-shrink-0"
          aria-label="Toggle menu"
        >
          <div className="w-6 h-6 flex flex-col justify-center items-center gap-1">
            <span className={`w-5 h-0.5 bg-black transition-all ${open ? 'rotate-45 translate-y-1.5' : ''}`} />
            <span className={`w-5 h-0.5 bg-black transition-all ${open ? 'opacity-0' : ''}`} />
            <span className={`w-5 h-0.5 bg-black transition-all ${open ? '-rotate-45 -translate-y-1.5' : ''}`} />
          </div>
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-white/40 bg-white/80 backdrop-blur-md rounded-b-3xl px-6 py-4">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                onClick={(e) => handleNavClick(e, l.href)}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-black transition-colors"
              >
                {l.label}
              </Link>
            ))}
            <Link
              to={contactLink.href}
              onClick={(e) => handleNavClick(e, contactLink.href)}
              className="px-4 py-2 text-sm font-medium text-white bg-black hover:bg-gray-900 transition-colors"
            >
              {contactLink.label}
            </Link>
            <button
              onClick={() => {
                setLanguage(language === 'id' ? 'en' : 'id')
                setOpen(false)
              }}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-black transition-colors flex items-center gap-2"
            >
              <Globe className="w-4 h-4" />
              {language === 'id' ? 'English' : 'Indonesia'}
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}