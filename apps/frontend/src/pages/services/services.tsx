import { useEffect, useState } from 'react'
import { get, post, type List_Detailed_Service} from '../../api.ts'
import './services.css'

import SearchBar from '../../components/search/SearchBar.tsx'
import ServiceList from '../../components/services/ServiceList.tsx'
import ServiceDetail from '../../components/services/ServiceDetailed.tsx'

function Services() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [services, setServices] = useState<List_Detailed_Service[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [isLogin, setIsLogin] = useState(false)
  const [search, setSearch] = useState('')

  function getCookie(name: string): string | null {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${name}=`))
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null
  }

  const token = getCookie('session')

  async function is_login() {
    setBusy(true)
    setError('')
    try {
      const res = await get('/auth/islogin')
      if (!res.ok) throw new Error('Erreur serveur')
      const data: { isLogin: boolean } = await res.json()
      setIsLogin(data.isLogin)
    } catch {
      setError('Serveur injoignable, réessayez.')
    } finally {
      setBusy(false)
    }
  }
  
  async function services_data() {
    setBusy(true)
    setError('')
    try {
      const res = await get(`/service`)
      if (!res.ok) throw new Error('Erreur serveur')
      const data: List_Detailed_Service[] = await res.json()
      setServices(data)
    } catch {
      setError('Serveur injoignable, réessayez.')
    } finally {
      setBusy(false)
    }
  }

  const text = search.toLowerCase()
  const results = services.filter((service) =>
    service.name.toLowerCase().includes(text) ||
    service.asso_name.toLowerCase().includes(text)
  )

  const selected = services.find((s) => s.list_detailled_service_id === selectedId) ?? null

  useEffect(() => {
    services_data()
    is_login()
  }, [])

  return (
    <>
      <h2>Prestations des clubs de l'INT</h2>
      <SearchBar value={search} onChange={setSearch} />
          {error ? (
            <p>{error}</p>
          ) : (
            <ServiceList services={results} onSelect={(s) => setSelectedId(s.list_detailled_service_id)} />
          )}

          {selected && (
            <ServiceDetail service={selected} isLogin={isLogin} onClose={() => setSelectedId(null)} />
          )}
      {busy && <p>Chargement…</p>}
      {error && <p>{error}</p>}

      <section id="spacer"></section>
    </>
  )
}

export default Services
