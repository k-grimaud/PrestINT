import { useEffect, useState } from 'react'
import './App.css'
import { fetchMe, type User } from './api.ts'
import Dashboard from './pages/dashboard/dashboard.tsx'
import Compte from './pages/compte/compte.tsx'
import Erreur from './pages/erreur/erreur.tsx'
import Services from './pages/services/services.tsx'
import Navbar from './pages/navbar/Navbar.tsx'


function Route() {
  // undefined = ask /me null = log out
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [path, setPath] = useState(location.pathname)
  const [failure, setFailure] = useState<number>()

  useEffect(() => {
    fetchMe().then(setUser).catch((e) => setFailure(e.cause ?? 503))
    const onBack = () => setPath(location.pathname)
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  function goTo(to: string) {
    if (to === location.pathname) return
    history.pushState(null, '', to)
    setPath(to)
    window.scrollTo(0,0)
  }

  // const service = path.match(/^\/service\/(\d+)$/)
  // const org = path.match(/^\/org\/([^/]+)$/)
  // const request = path.match(/^\/service\/(\d+)\/request$/)
  // const requests = path.match(/^\/service\/(\d+)\/requests$/)

  if (failure) return <Erreur status={failure} />
  if (user === undefined) return null

  let content
  if (path === '/' || path === '/services') content = <Services />
  else if (path === '/account')
    content = user ? <Dashboard user={user} onLogout={() => setUser(null)} /> : <Compte onLogin={setUser} />
  else content = <Erreur status={404} /> // 404 by default

  return (
    <>
      <Navbar path={path} isLogged={user !== null} onNavigate={goTo} />
      {content}
    </>
  )
}

export default Route