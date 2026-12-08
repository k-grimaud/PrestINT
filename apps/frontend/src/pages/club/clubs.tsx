import { useEffect, useState } from 'react'
import { get, type Associations} from '../../api.ts'
import './clubs.css'

import SearchBar from '../../components/search/SearchBar.tsx'
import ClubList from '../../components/club/ClubList.tsx'

function Clubs() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [clubs, setClubs] = useState<Associations[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isLogin, setIsLogin] = useState(false)
  const [search, setSearch] = useState('')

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
  
  async function clubs_data() {
    setBusy(true)
    setError('')
    try {
      const res = await get(`/club`)
      if (!res.ok) throw new Error('Erreur serveur')
      const data: Associations[] = await res.json()
      setClubs(data)
    } catch {
      setError('Serveur injoignable, réessayez.')
    } finally {
      setBusy(false)
    }
  }

  const text = search.toLowerCase()
  const results = clubs.filter((club) =>
    club.name.toLowerCase().includes(text)
  )

  const selected = clubs.find((s) => s.asso_id === selectedId) ?? null

  useEffect(() => {
    clubs_data()
    is_login()
  }, [])

  return (
    <>
      <h2>Listes des associations et clubs de l'INT</h2>
      <SearchBar value={search} onChange={setSearch} />
          {error ? (
            <p>{error}</p>
          ) : (
            <ClubList clubs={results} onSelect={(s : Associations) => setSelectedId(s.asso_id)} />
          )}

          {selected && (
            <ClubList clubs={selected} isLogin={isLogin} onClose={() => setSelectedId(null)} />
          )}
      {busy && <p>Chargement…</p>}
      {error && <p>{error}</p>}

      <section id="spacer"></section>
    </>
  )
}

export default Clubs
