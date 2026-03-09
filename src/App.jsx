import React, { useState, useEffect, Suspense, lazy } from 'react'
import './App.css'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { FaDownload } from 'react-icons/fa'
import AnimatedHero from './components/AnimatedHero'
import TechStackCarousel from './components/TechStackCarousel'
import ChallengeRail, { buildChallengeItems } from './components/ChallengeRail'
import GitHubProjects from './components/GitHubProjects'
import CardNav from './components/CardNav'

const SplashCursor = lazy(() => import('./components/SplashCursor'))
const LiquidEther = lazy(() => import('./components/LiquidEther'))
import WorkExperienceSection from './components/WorkExperienceSection'
import EducationSection from './components/EducationSection'
import ContactSection from './components/ContactSection'
import { NAV_ITEMS, CHALLENGE_ITEMS, WORK_HISTORY, EDUCATION, CONTACT_INFO, RESUME_FILES } from './data/content'

// Simple Error Boundary to prevent SplashCursor from crashing the app
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('SplashCursor error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [formStatus, setFormStatus] = useState({ loading: false, success: false, error: false, message: '' })
  const [showEffects, setShowEffects] = useState(false)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    let done = false
    const enable = () => {
      if (done) return
      done = true
      setShowEffects(true)
    }
    const onInteract = () => enable()
    window.addEventListener('mousemove', onInteract, { once: true, passive: true })
    window.addEventListener('touchstart', onInteract, { once: true, passive: true })
    const t = setTimeout(enable, 2000)
    return () => {
      window.removeEventListener('mousemove', onInteract)
      window.removeEventListener('touchstart', onInteract)
      clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    let ticking = false
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (isMobileMenuOpen) setIsMobileMenuOpen(false)
          ticking = false
        })
        ticking = true
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isMobileMenuOpen])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isMobileMenuOpen && !e.target.closest('.card-nav')) {
        setIsMobileMenuOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [isMobileMenuOpen])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormStatus({ loading: true, success: false, error: false, message: '' })

    const formData = new FormData(e.target)
    const name = formData.get('name')
    const email = formData.get('email')
    const message = formData.get('message')

    try {
      const formspreeEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT || 'https://formspree.io/f/xyzbrvnz'
      
      const response = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name,
          email: email,
          message: message,
          _subject: `Contact Form Message from ${name}`,
          _replyto: email,
        }),
      })

      if (response.ok) {
        setFormStatus({ 
          loading: false, 
          success: true, 
          error: false, 
          message: '✅ Thank you for your message!' 
        })
        e.target.reset()
        
        setTimeout(() => {
          setFormStatus({ loading: false, success: false, error: false, message: '' })
        }, 5000)
      } else {
        throw new Error('Failed to send message')
      }
    } catch (error) {
      console.error('Form submission error:', error)
      setFormStatus({ 
        loading: false, 
        success: false, 
        error: true, 
        message: CONTACT_INFO.formErrorMessage 
      })
    }
  }


  const challengeItems = buildChallengeItems(CHALLENGE_ITEMS)

  return (
    <div className="App">
      {showEffects && (
        <Suspense fallback={null}>
          <LiquidEther
            colors={['#5227FF', '#FF9FFC', '#B19EEF', '#00D4FF', '#9D4EDD']}
            mouseForce={30}
            cursorSize={150}
            isViscous={false}
            viscous={30}
            iterationsViscous={32}
            iterationsPoisson={32}
            resolution={0.5}
            isBounce={false}
            autoDemo={true}
            autoSpeed={0.5}
            autoIntensity={2.2}
            takeoverDuration={0.25}
            autoResumeDelay={3000}
            autoRampDuration={0.6}
          />
          <ErrorBoundary fallback={null}>
            <SplashCursor />
          </ErrorBoundary>
        </Suspense>
      )}
      <CardNav
        items={NAV_ITEMS}
        buttonBgColor="#111"
        buttonTextColor="#fff"
      />

      {/* Hero Section */}
      <section id="home" className="hero">
        <AnimatedHero />
        <div className="hero-download">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button type="button" className="download-button" aria-haspopup="menu">
                <FaDownload className="button-icon" /> Download CV
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content className="cv-dropdown-content" align="center" sideOffset={8}>
                <DropdownMenu.Item asChild>
                  <a
                    href={`${import.meta.env.BASE_URL}${RESUME_FILES.resumePdf}`}
                    download={RESUME_FILES.resumePdf}
                    className="cv-dropdown-item"
                  >
                    PDF version
                  </a>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild>
                  <a
                    href={`${import.meta.env.BASE_URL}${RESUME_FILES.resumeDocx}`}
                    download={RESUME_FILES.resumeDocx}
                    className="cv-dropdown-item"
                  >
                    DOCX version
                  </a>
                </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="tech-stack-section">
        <div className="container">
          <h2 className="section-title">My Full Tech Stack</h2>
          <TechStackCarousel />
        </div>
      </section>

      {/* How I Solve Your Challenges */}
      <section id="experience" className="challenges-section">
        <div className="container">
          <h2 className="section-title">How I Solve Your Development Challenges</h2>
          <ChallengeRail items={challengeItems} />
        </div>
      </section>

      <WorkExperienceSection workHistory={WORK_HISTORY} baseUrl={import.meta.env.BASE_URL} />

      <EducationSection education={EDUCATION} baseUrl={import.meta.env.BASE_URL} />

      {/* Projects Section */}
      <section id="projects" className="projects-section">
        <div className="container">
          <h2 className="section-title">Projects</h2>
          <GitHubProjects />
        </div>
      </section>

      <ContactSection
        contactInfo={CONTACT_INFO}
        formStatus={formStatus}
        onSubmit={handleSubmit}
      />

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>Built with Karim Elhakim 🚀</p>
        </div>
      </footer>
    </div>
  )
}

export default App
