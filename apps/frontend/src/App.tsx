import { useEffect, useState } from 'react'
import './App.css'
import { fetchMe, roleIn, type User } from './api.ts'
import Dashboard from './pages/dashboard/dashboard.tsx'
import Compte from './pages/compte/compte.tsx'
import Erreur from './pages/erreur/erreur.tsx'
import Services from './pages/services/services.tsx'
import Navbar from './pages/navbar/Navbar.tsx'
import ClubManage from './pages/club/ClubManage.tsx'
import Requests from './pages/club/Request.tsx'
import Chat from './components/chat/Chat.tsx'
import MyRequests from './pages/client/Myrequests.tsx'
import Clubs from './pages/club/clubs.tsx'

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

const club = path.match(/^\/club\/([^/]+)\/gestion$/)
const requests = path.match(/^\/prestation\/(\d+)\/demandes$/)
const ticket = path.match(/^\/ticket\/(\d+)$/)

  let content
  if (path === '/' || path === '/club') content = <Clubs />
  else if (path === '/services') content = <Services />
  else if (path === '/account')
    content = user ? <Dashboard user={user} onLogout={() => setUser(null)} /> : <Compte onLogin={setUser} />
  else if (path === '/my-requests')
    content = user ? <MyRequests onNavigate={goTo} /> : <Compte onLogin={setUser} />
  else if (club)
    content = user ? <ClubManage key={club[1]} asso_id={club[1]} isAdmin={roleIn(user, club[1]) === 'org_admin'} onNavigate={goTo} />: <Compte onLogin={setUser} />
  else if (requests)
    content = user ? <Requests key={requests[1]} id={Number(requests[1])} onNavigate={goTo} /> : <Compte onLogin={setUser} />
  else if (ticket)
    content = user ? <Chat key={ticket[1]} ticket_id={Number(ticket[1])} user_id={user.user_id} /> : <Compte onLogin={setUser} />
  else content = <Erreur status={404} /> // 404 by default

  return (
    <>
      <Navbar path={path} isLogged={user !== null} onNavigate={goTo} />
      {user && (
        <div className="quick-links">
          <button className="counter" onClick={() => goTo('/my-requests')}>My requests</button>
          {user.roles.map((r) => (
            <button key={r.asso_id} className="counter" onClick={() => goTo(`/club/${r.asso_id}/gestion`)}>
              Manage {r.asso_name}
            </button>
          ))}
        </div>
      )}
      {content}
    </>
  )
}

export default Route