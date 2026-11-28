import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import Home from './pages/Home'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import Producers from './pages/Producers'
import ProducerProfile from './pages/ProducerProfile'
import Feed from './pages/Feed'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Plans from './pages/Plans'
import Dashboard from './pages/Dashboard'
import MyAccount from './pages/MyAccount'
import NotFound from './pages/NotFound'
import About from './pages/About'

// O mapa (Leaflet) só é carregado quando a página é aberta.
const MapPage = lazy(() => import('./pages/MapPage'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// HashRouter: funciona em qualquer hospedagem estática (GitHub Pages,
// Netlify, Vercel) sem configurar redirecionamentos.
export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="eventos" element={<Events />} />
          <Route path="evento/:id" element={<EventDetail />} />
          <Route path="produtores" element={<Producers />} />
          <Route path="produtor/:id" element={<ProducerProfile />} />
          <Route path="feed" element={<Feed />} />
          <Route path="planos" element={<Plans />} />
          <Route
            path="mapa"
            element={
              <Suspense fallback={<p className="muted">Carregando mapa...</p>}>
                <MapPage />
              </Suspense>
            }
          />
          <Route path="sobre" element={<About />} />
          <Route path="entrar" element={<Login />} />
          <Route path="cadastro" element={<Signup />} />
          <Route
            path="painel"
            element={
              <RequireAuth role="producer">
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="minha-conta"
            element={
              <RequireAuth role="user">
                <MyAccount />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
