import { useEffect, useRef, useState, type ReactNode } from 'react'
import { matchRoute, type Route } from '../routes'
import { SITE_NAME, SITE_TAGLINE } from '../site'
import './layout.css'

/** The menu, each item with the pages it is marked on. */
const NAV: { href: string; label: string; pages: Route['page'][] }[] = [
  { href: '/', label: 'Today', pages: ['home'] },
  { href: '/month', label: 'Calendar', pages: ['month'] },
  { href: '/feasts', label: 'Fasts and feasts', pages: ['feasts', 'observance'] },
  { href: '/lessons', label: 'Lessons', pages: ['lessons', 'lesson'] },
  { href: '/bahire-hasab', label: 'Bahire Hasab', pages: ['bahire-hasab'] },
  { href: '/about', label: 'About', pages: ['about'] },
]

/** The bar, menu and footer around every page except Record Mode. */
export function Layout({ children }: { children: ReactNode }) {
  const { page } = matchRoute(window.location.pathname)
  const [menuOpen, setMenuOpen] = useState(false)
  const [bar, showBar] = useBar(menuOpen)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className="site" data-nav={menuOpen ? 'solid' : bar} data-menu={menuOpen ? 'open' : undefined}>
      <a className="skip" href="#content">
        Skip to the page
      </a>
      <header className="bar" onFocus={showBar}>
        <a className="mark" href="/">
          {SITE_NAME}
        </a>
        <button
          ref={menuButton}
          className="menu-btn"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <nav className="menu" id="menu" aria-label="Main">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} aria-current={item.pages.includes(page) ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      {children}

      <footer className="ftr">
        <div className="frame">
          <div>
            <a className="mark" href="/">
              {SITE_NAME}
            </a>
            <p>{SITE_TAGLINE}</p>
          </div>
          <div>
            <p>
              Dates are calculated with <a href="/bahire-hasab">Bahire Hasab</a>, the Ethiopian Orthodox Church's
              traditional reckoning, and checked against the church's own published rules.
            </p>
            <p>
              <a href="/feasts#subscribe">Calendar feed</a>, <a href="/about#parishes">for parishes</a>,{' '}
              <a href="https://github.com/DawitZelleke/ethiopian-calendar">source code</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

type Bar = 'top' | 'hidden' | 'solid'

/** How far the page must move, in pixels, before the bar answers. */
const AT_TOP = 4
const DOWN = 6
const UP = 2

/** The bar's state: clear at the top of the page, gone on the way down, solid on the way up. */
function useBar(menuOpen: boolean): [Bar, () => void] {
  const [bar, setBar] = useState<Bar>('top')
  const lastY = useRef(0)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const y = Math.max(window.scrollY, 0)
      if (menuOpen) {
        lastY.current = y
      } else if (y <= AT_TOP) {
        setBar('top')
        lastY.current = y
      } else if (y > lastY.current + DOWN) {
        setBar('hidden')
        lastY.current = y
      } else if (y < lastY.current - UP) {
        setBar('solid')
        lastY.current = y
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [menuOpen])

  // A hidden bar comes back when the keyboard reaches a link in it.
  return [bar, () => setBar((b) => (b === 'hidden' ? 'solid' : b))]
}
