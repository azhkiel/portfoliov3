import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, FileText, BarChart3, Code2, Cpu, BookOpen,
  FileCheck, Clock, ShieldCheck, MessageCircle, RefreshCw, Layers,
  Check, ArrowRight, ChevronDown, Star, Quote, Menu, X, Globe,
} from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { portfolioService, type Testimonial } from '@/services/api'

const WA_NUMBER = '62895359205631'

export default function AssistancePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [form, setForm] = useState({ name: '', service: 'Academic Assistance', deadline: '', desc: '' })
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { language, setLanguage, t } = useLanguage()

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenuOpen(false)
  }

  useEffect(() => {
    let active = true
    portfolioService
      .getTestimonials()
      .then((data) => {
        if (active) setTestimonials(data ?? [])
      })
      .catch(() => {
        if (active) setTestimonials([])
      })
    return () => {
      active = false
    }
  }, [])

  function submitToWA(e: React.FormEvent) {
    e.preventDefault()
    const msg = language === 'id' 
      ? `Halo, saya ingin berkonsultasi.\n\nNama: ${form.name}\nLayanan: ${form.service}\nDeadline: ${form.deadline || '-'}\nKebutuhan: ${form.desc}`
      : `Hello, I would like to consult.\n\nName: ${form.name}\nService: ${form.service}\nDeadline: ${form.deadline || '-'}\nNeeds: ${form.desc}`
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
  }

  const services = [
    { icon: Search, title: t('assistance.academicAssistance'), desc: t('assistance.academicDesc'), items: t('assistance.academicItems') },
    { icon: FileText, title: t('assistance.documentWord'), desc: t('assistance.documentDesc'), items: t('assistance.documentItems') },
    { icon: BarChart3, title: t('assistance.dataStatistics'), desc: t('assistance.dataDesc'), items: t('assistance.dataItems') },
    { icon: Code2, title: t('assistance.programming'), desc: t('assistance.programmingDesc'), items: t('assistance.programmingItems') },
    { icon: Cpu, title: t('assistance.iotEmbedded'), desc: t('assistance.iotDesc'), items: t('assistance.iotItems') },
    { icon: BookOpen, title: t('assistance.researchReference'), desc: t('assistance.researchDesc'), items: t('assistance.researchItems') },
  ]

  const faqs = [
    { q: t('assistance.faqQ1'), a: t('assistance.faqA1') },
    { q: t('assistance.faqQ2'), a: t('assistance.faqA2') },
    { q: t('assistance.faqQ3'), a: t('assistance.faqA3') },
    { q: t('assistance.faqQ4'), a: t('assistance.faqA4') },
  ]

  const navLinks = [
    { id: 'home', label: t('assistance.home') },
    { id: 'services', label: t('assistance.services') },
    { id: 'faq', label: t('assistance.faq') },
  ]

  return (
    <div className="min-h-screen bg-white text-black" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Floating Navbar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-fit rounded-full bg-white/80 backdrop-blur-md border border-white/40 shadow-lg">
        <div className="flex items-center justify-between gap-6 px-6 py-3 lg:gap-8">
          <Link to="/assistance" className="text-sm font-bold whitespace-nowrap hover:text-gray-600 transition-colors">
            {t('assistance.title')}
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((l) => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className="text-sm text-gray-600 hover:text-black transition-colors">
                {l.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
            className="hidden lg:flex items-center gap-1.5 text-xs text-gray-600 hover:text-black transition-colors"
            aria-label="Toggle language"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="uppercase font-medium">{language}</span>
          </button>

          <button onClick={() => scrollTo('order')} className="hidden lg:block px-4 py-2 text-sm font-medium text-white bg-black hover:bg-gray-900 transition-colors">
            {t('assistance.orderNow')}
          </button>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden" aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/40 bg-white/80 backdrop-blur-md rounded-b-3xl px-6 py-4">
            <div className="flex flex-col gap-2">
              {navLinks.map((l) => (
                <button key={l.id} onClick={() => scrollTo(l.id)} className="px-4 py-2 text-sm text-gray-600 hover:text-black transition-colors text-left">
                  {l.label}
                </button>
              ))}
              <button onClick={() => { setLanguage(language === 'id' ? 'en' : 'id'); setMobileMenuOpen(false) }} className="px-4 py-2 text-sm text-gray-600 hover:text-black transition-colors text-left flex items-center gap-2">
                <Globe className="w-4 h-4" />
                {language === 'id' ? 'English' : 'Indonesia'}
              </button>
              <button onClick={() => scrollTo('order')} className="mt-2 w-full px-4 py-2 text-sm font-medium text-white bg-black hover:bg-gray-900 transition-colors">
                {t('assistance.orderNow')}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section id="home" className="pt-24 pb-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs tracking-widest font-semibold text-gray-500 uppercase">{t('assistance.heroTag')}</span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mt-6 leading-tight">
            {t('assistance.heroTitle')}
          </h1>
          <p className="text-gray-600 mt-4 text-lg">
            {t('assistance.heroDesc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
            <button onClick={() => scrollTo('order')} className="bg-black text-white px-6 py-3 font-medium hover:bg-gray-900 transition-colors">
              {t('assistance.orderAssistance')}
            </button>
            <button onClick={() => scrollTo('services')} className="border border-gray-300 px-6 py-3 font-medium hover:bg-gray-50 transition-colors">
              {t('assistance.viewServices')}
            </button>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold">{t('assistance.servicesTitle')}</h2>
          <p className="text-gray-600 mt-2">{t('assistance.servicesDesc')}</p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {services.map((s) => (
              <div key={s.title} className="border border-gray-200 p-6">
                <s.icon className="w-6 h-6" />
                <h3 className="font-semibold mt-3">{s.title}</h3>
                <p className="text-sm text-gray-600 mt-2">{s.desc}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-gray-600 flex-1">
                  {(Array.isArray(s.items) ? s.items : []).slice(0, 4).map((it: string) => (
                    <li key={it} className="flex gap-2"><span className="text-gray-300">•</span> {it}</li>
                  ))}
                </ul>
                <button onClick={() => scrollTo('order')} className="mt-6 w-full border border-black px-4 py-2 font-medium hover:bg-black hover:text-white transition-colors">
                  {t('assistance.requestService')}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center">{t('assistance.faqTitle')}</h2>
          <div className="mt-10 space-y-3">
            {faqs.map((f, i) => (
              <div key={f.q} className="bg-white border border-gray-200">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-medium text-sm pr-4">{f.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-5 text-sm text-gray-600">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-black text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold">{t('assistance.ctaTitle')}</h2>
          <p className="text-gray-300 mt-3">{t('assistance.ctaDesc')}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
            <button onClick={() => scrollTo('order')} className="bg-white text-black px-6 py-3 font-medium hover:bg-gray-100 transition-colors">
              {t('assistance.startProject')}
            </button>
            <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" className="border border-gray-500 px-6 py-3 font-medium hover:border-white transition-colors">
              {t('assistance.chatWhatsApp')}
            </a>
          </div>
        </div>
      </section>

      {/* Order Form */}
      <section id="order" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-bold">{t('assistance.requestQuoteTitle')}</h2>
            <p className="text-sm text-gray-600 mt-2">{t('assistance.requestQuoteDesc')}</p>
            <form onSubmit={submitToWA} className="mt-6 space-y-4">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('assistance.yourName')} className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black" />
              <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black bg-white">
                {['Academic Assistance', 'Document & Word', 'Data & Statistics', 'Programming', 'Web Development', 'IoT', 'Other'].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <input type="datetime-local" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black" />
              <textarea required value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder={t('assistance.describeNeeds')} rows={4} className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black resize-none" />
              <button type="submit" className="w-full bg-black text-white py-3 font-medium hover:bg-gray-900 transition-colors flex items-center justify-center gap-2">
                {t('assistance.requestQuoteBtn')} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
          <div id="contact" className="space-y-6">
            <div className="border border-gray-200 p-6 bg-gray-50">
              <h3 className="font-semibold">{t('assistance.contactTitle')}</h3>
              <p className="text-sm text-gray-600 mt-2">{t('assistance.contactDesc')}</p>
              <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" className="inline-flex mt-4 bg-black text-white px-5 py-2.5 text-sm font-medium hover:bg-gray-900 transition-colors">
                {t('assistance.chatWhatsApp')}
              </a>
            </div>
            {testimonials.length > 0 && (
              <div className="border border-gray-200 p-6">
                <h3 className="font-semibold">{t('assistance.testimonialsTitle')}</h3>
                <div className="mt-4 space-y-3">
                  {testimonials.slice(0, 2).map((test) => (
                    <div key={test.id} className="border-l-2 border-gray-200 pl-4 py-2">
                      <p className="text-xs font-medium">{test.name}</p>
                      <p className="text-xs text-gray-600 mt-1">&ldquo;{test.message}&rdquo;</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-10 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-8 text-sm">
            <div>
              <div className="font-bold">{t('assistance.footerAbout')}</div>
              <p className="text-gray-600 mt-3 text-xs leading-relaxed">{t('assistance.footerAboutText')}</p>
            </div>
            <div>
              <div className="font-semibold">{t('assistance.footerExplore')}</div>
              <div className="mt-3 space-y-2 text-gray-600 text-xs">
                <button onClick={() => scrollTo('services')} className="block hover:text-black transition-colors">{t('assistance.services')}</button>
                <button onClick={() => scrollTo('faq')} className="block hover:text-black transition-colors">{t('assistance.faq')}</button>
                <Link to="/" className="block hover:text-black transition-colors">{t('nav.portfolio')}</Link>
              </div>
            </div>
            <div className="text-gray-500 text-xs">
              <div>© 2026 Azriel. All rights reserved.</div>
            </div>
          </div>
        </div>
      </footer>

      {lightbox && (
        <div onClick={() => setLightbox(null)} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <img src={lightbox} alt="Screenshot" className="max-h-[90vh] max-w-[90vw] object-contain" />
        </div>
      )}
    </div>
  )
}
