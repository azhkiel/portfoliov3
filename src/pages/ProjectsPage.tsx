import { useEffect, useState } from 'react'
import Nav from '@/components/portfolio/Nav'
import Footer from '@/components/portfolio/Footer'
import ProjectCard from '@/components/portfolio/ProjectCard'
import { portfolioService, type Project } from '@/services/api'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    portfolioService
      .getProjects()
      .then((data) => {
        if (active) setProjects(data ?? [])
      })
      .catch(() => {
        if (active) setProjects([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-white text-black" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Nav />
      <main className="max-w-6xl mx-auto px-4 pt-24 pb-20">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Semua Proyek</h1>
          <div className="w-20 h-1 bg-black mx-auto mb-4" />
          <p className="text-gray-600 max-w-2xl mx-auto">
            Kumpulan lengkap proyek yang telah saya kerjakan. Di beranda hanya 3 terbaru ditampilkan.
          </p>
          {projects.length > 0 && (
            <p className="text-sm text-gray-400 mt-2">{projects.length} proyek</p>
          )}
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-12">Memuat proyek...</p>
        ) : projects.length === 0 ? (
          <p className="text-center text-gray-400 py-12">Belum ada proyek yang ditambahkan.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                delay={`${0.05 + (i % 6) * 0.07}s`}
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
