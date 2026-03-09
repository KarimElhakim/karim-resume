import { useState, useEffect, useRef } from 'react'
import * as NavigationMenu from '@radix-ui/react-navigation-menu'
import './CardNav.css'

const CardNav = ({
  logo,
  logoAlt = 'Logo',
  items = [],
  buttonBgColor = '#111',
  buttonTextColor = '#fff'
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const navRef = useRef(null)
  const toggleRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  const prevOpenRef = useRef(isOpen)
  useEffect(() => {
    if (prevOpenRef.current && !isOpen) {
      toggleRef.current?.focus()
    }
    prevOpenRef.current = isOpen
  }, [isOpen])

  const [isScrolled, setIsScrolled] = useState(false)
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 100)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleMobileLinkClick = () => setIsOpen(false)

  return (
    <nav ref={navRef} className={`card-nav ${isScrolled ? 'scrolled' : ''}`}>
      <div className="card-nav-container">
        {logo && (
          <a href="#home" className="card-nav-logo">
            <img src={logo} alt={logoAlt} />
          </a>
        )}
        <button
          ref={toggleRef}
          type="button"
          className={`card-nav-toggle ${isOpen ? 'active' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          <span />
          <span />
          <span />
        </button>

        {/* Desktop: Radix Navigation Menu — data-driven only */}
        <div className="card-nav-desktop">
          <NavigationMenu.Root orientation="horizontal" className="card-nav-radix">
            <NavigationMenu.List className="card-nav-radix-list">
              {items.map((item, index) => (
                <NavigationMenu.Item key={index} value={item.label} className="card-nav-radix-item">
                  {item.links && item.links.length > 0 ? (
                    <>
                      <NavigationMenu.Trigger
                        className="card-nav-button card-nav-radix-trigger"
                        style={{
                          backgroundColor: buttonBgColor,
                          color: buttonTextColor
                        }}
                      >
                        {item.label}
                      </NavigationMenu.Trigger>
                      <NavigationMenu.Content
                        className="card-nav-dropdown card-nav-radix-content"
                        style={{
                          backgroundColor: item.bgColor,
                          color: item.textColor
                        }}
                      >
                        <ul className="card-nav-dropdown-list">
                          {item.links.map((link, linkIndex) => (
                            <li key={linkIndex}>
                              <NavigationMenu.Link asChild>
                                <a
                                  href={link.href}
                                  className="card-nav-link"
                                  target={link.external ? '_blank' : undefined}
                                  rel={link.external ? 'noopener noreferrer' : undefined}
                                  aria-label={link.ariaLabel || link.label}
                                >
                                  {link.label}
                                </a>
                              </NavigationMenu.Link>
                            </li>
                          ))}
                        </ul>
                      </NavigationMenu.Content>
                    </>
                  ) : (
                    <NavigationMenu.Link asChild>
                      <a
                        href={item.href || '#'}
                        className="card-nav-button"
                        style={{
                          backgroundColor: buttonBgColor,
                          color: buttonTextColor
                        }}
                      >
                        {item.label}
                      </a>
                    </NavigationMenu.Link>
                  )}
                </NavigationMenu.Item>
              ))}
            </NavigationMenu.List>
            <div className="card-nav-radix-viewport-wrapper">
              <NavigationMenu.Viewport className="card-nav-radix-viewport" />
            </div>
          </NavigationMenu.Root>
        </div>

        {/* Mobile: custom overlay/sheet — same data */}
        <div className={`card-nav-mobile ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen}>
          <div className="card-nav-mobile-inner">
            {items.map((item, index) => (
              <div key={index} className="card-nav-mobile-item">
                <a
                  href={item.href || '#'}
                  className="card-nav-mobile-head"
                  style={{ color: item.textColor }}
                  onClick={handleMobileLinkClick}
                >
                  {item.label}
                </a>
                {item.links && item.links.length > 0 && (
                  <div
                    className="card-nav-mobile-links"
                    style={{ backgroundColor: item.bgColor, color: item.textColor }}
                  >
                    {item.links.map((link, linkIndex) => (
                      <a
                        key={linkIndex}
                        href={link.href}
                        className="card-nav-link"
                        onClick={handleMobileLinkClick}
                        aria-label={link.ariaLabel || link.label}
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noopener noreferrer' : undefined}
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default CardNav
