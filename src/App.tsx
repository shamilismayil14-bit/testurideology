import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { GrandStart, GrandResult } from './pages/Grand'
import { useEffect, useState } from 'react'
import Logo from './components/Logo'
import { store } from './lib/codec'
import { SITE_NAME } from './lib/content'
import Home from './pages/Home'
import Tests from './pages/Tests'
import IdeologyTest from './pages/IdeologyTest'
import ForeignTest, { ForeignResult } from './pages/ForeignTest'
import AxesTest from './pages/AxesTest'
import IdeologyResult from './pages/IdeologyResult'
import AxesResult from './pages/AxesResult'
import Library from './pages/Library'
import IdeologyPage from './pages/IdeologyPage'
import Tree from './pages/Tree'
import QuestionTree from './pages/QuestionTree'
import { EntityList, EntityPage } from './pages/Refs'
import PhotoHelper from './pages/PhotoHelper'
import Compare from './pages/Compare'
import MapPage from './pages/MapPage'
import Methodology from './pages/Methodology'
import About from './pages/About'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function initialTheme(): 'light' | 'dark' {
  const saved = store.get<string>('tui.theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function ThemeButton() {
  const [t, setT] = useState(initialTheme)
  useEffect(() => { document.documentElement.dataset.theme = t; store.set('tui.theme', t) }, [t])
  return (
    <button className="theme-btn" onClick={() => setT(t === 'dark' ? 'light' : 'dark')} aria-label={t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={t === 'dark' ? 'Light mode' : 'Dark mode'}>
      {t === 'dark' ? '☀' : '☾'}
    </button>
  )
}

export default function App() {
  return (
    <HashRouter>
      <ScrollTop />
      <header className="top">
        <Link to="/" className="brand" aria-label={SITE_NAME}>
          <Logo /> <span className="beta">Beta</span>
        </Link>
        <nav>
          <NavLink to="/tests">Tests</NavLink>
          <NavLink to="/library">Library</NavLink>
          <NavLink to="/tree">Family tree</NavLink>
          <NavLink to="/questions">Question tree</NavLink>
          <NavLink to="/compare">Compare</NavLink>
          <NavLink to="/map">Map</NavLink>
          <NavLink to="/methodology">Method</NavLink>
          <ThemeButton />
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tests" element={<Tests />} />
          <Route path="/test/ideology" element={<IdeologyTest />} />
          <Route path="/test/ideology/:mode" element={<IdeologyTest />} />
          <Route path="/test/axes/:mode" element={<AxesTest />} />
          <Route path="/test/foreign" element={<ForeignTest />} />
          <Route path="/test/grand" element={<GrandStart />} />
          <Route path="/result/grand" element={<GrandResult />} />
          <Route path="/result/foreign" element={<ForeignResult />} />
          <Route path="/result/ideology" element={<IdeologyResult />} />
          <Route path="/result/axes" element={<AxesResult />} />
          <Route path="/s/:code" element={<AxesResult />} />
          <Route path="/library" element={<Library />} />
          <Route path="/library/:slug" element={<IdeologyPage />} />
          <Route path="/figures" element={<EntityList kind="figure" />} />
          <Route path="/figures/:id" element={<EntityPage kind="figure" />} />
          <Route path="/countries" element={<EntityList kind="country" />} />
          <Route path="/countries/:id" element={<EntityPage kind="country" />} />
          <Route path="/parties" element={<EntityList kind="party" />} />
          <Route path="/parties/:id" element={<EntityPage kind="party" />} />
          <Route path="/tree" element={<Tree />} />
          <Route path="/questions" element={<QuestionTree />} />
          <Route path="/photo-helper" element={<PhotoHelper />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/methodology" element={<Methodology />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <footer>
        <span>{SITE_NAME} · beta</span>
        <Link to="/methodology">How it's scored</Link>
        <Link to="/about">About &amp; privacy</Link>
      </footer>
    </HashRouter>
  )
}
