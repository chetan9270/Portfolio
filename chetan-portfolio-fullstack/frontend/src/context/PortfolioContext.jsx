import { createContext, useContext, useEffect, useState } from 'react'
import { profile as staticProfile } from '../data/profile'
import { projects as staticProjects } from '../data/projects'
import { skillGroups as staticSkillGroups } from '../data/skills'
import { loadPortfolio } from '../services/portfolioService'

// The site renders instantly from src/data. When the backend answers, live data replaces it.
// If the backend is asleep or down, visitors still see the full site.
const fallback = { profile: staticProfile, projects: staticProjects, skillGroups: staticSkillGroups, experience: [], certifications: [], live: false }
const PortfolioContext = createContext(fallback)

export function PortfolioProvider({ children }) {
  const [state, setState] = useState(fallback)

  useEffect(() => {
    const controller = new AbortController()
    loadPortfolio(staticProfile, controller.signal)
      .then((live) => {
        if (controller.signal.aborted || Object.keys(live).length === 0) return
        setState({ ...fallback, ...live, live: true })
      })
      .catch(() => {}) // keep the fallback content
    return () => controller.abort()
  }, [])

  return <PortfolioContext.Provider value={state}>{children}</PortfolioContext.Provider>
}

export const usePortfolio = () => useContext(PortfolioContext)
