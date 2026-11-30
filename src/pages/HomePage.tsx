import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'
import SnakeGame from '@/components/SnakeGame'
import PortfolioPage from '@/components/portfolio/PortfolioPage'
import { portfolioService, type ContactInfo, type FeedItem, type Project } from '@/services/api'

export default function HomePage() {
  const [showPortfolio, setShowPortfolio] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [contact, setContact] = useState<ContactInfo | null>(null)
  const [feeds, setFeeds] = useState<FeedItem[]>([])
  const { language } = useLanguage()

  useEffect(() => {
    let active = true
    portfolioService
      .getPortfolio()
      .then((data) => {
        if (!active) return
        setProjects(data.projects ?? [])
        setContact(data.contact ?? null)
        setFeeds(data.feeds ?? [])
      })
      .catch(() => {
        // Fallback gracefully with defaults if API is unavailable
      })
    return () => {
      active = false
    }
  }, [])

  function handleEnterPortfolio() {
    setShowPortfolio(true)
  }

  const text = {
    id: { title: 'Mainkan untuk masuk.', desc: 'Bermain snake atau buka portfolio.', btn: 'Buka Portfolio' },
    en: { title: 'Play to enter.', desc: 'Play snake or enter portfolio.', btn: 'Enter Portfolio' },
  }[language]

  return (
    <>
      <div
        aria-hidden={!showPortfolio}
        style={{ display: showPortfolio ? 'block' : 'none' }}
      >
        <PortfolioPage projects={projects} contact={contact} feeds={feeds} />
      </div>

      <AnimatePresence>
        {!showPortfolio && (
          <motion.div
            key="gate"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-white flex items-center justify-center"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            <div className="border border-gray-200 p-8 flex flex-col items-center gap-5 max-w-sm w-full mx-4 bg-white">
              <div className="flex items-center gap-2">
                <img src="/vector.png" alt="Logo" width={26} height={26} className="w-[26px] h-[26px]" />
                <span className="text-base font-semibold text-black">Azriel</span>
              </div>

              <div className="text-center">
                <p className="text-base font-semibold text-black">{text.title}</p>
                <p className="text-xs text-gray-500 mt-2">{text.desc}</p>
              </div>

              <SnakeGame onEnterPortfolio={handleEnterPortfolio} />

              <div className="flex items-center justify-between w-full pt-2">
                <span className="text-xs text-gray-400">WASD / Arrow Keys</span>
                <button
                  onClick={handleEnterPortfolio}
                  className="text-xs font-medium text-black border border-gray-200 px-3 py-2 hover:bg-gray-50 transition-colors"
                >
                  {text.btn}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
