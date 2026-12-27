import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatWidget from './components/chat/ChatWidget'
import { PortfolioProvider } from './context/PortfolioContext'
import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Experience from './sections/Experience'

import Contact from './sections/Contact'

export default function Site() {
  return (
    <PortfolioProvider>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <Navbar />
      <main><Hero /><About /><Skills /><Projects /><Experience /><Contact /></main>
      <Footer />
      <ChatWidget />
    </PortfolioProvider>
  )
}
