import { useEffect, useState } from 'react'
import { get, type List_Detailed_Service} from '../../api.ts'
import './clubs.css'

import SearchBar from '../../components/search/SearchBar.tsx'
import ClubList, { type Club } from '../../components/club/ClubList.tsx'

function Clubs({ onNavigate }: { onNavigate: (to: string) => void }) {
  const [clubs, setClubs] = useState<Club[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    get('/service')
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((services: List_Detailed_Service[]) => {
        const byId = new Map(services.map((s) => [s.asso_id, s.asso_name]))
        setClubs([...byId].map(([asso_id, asso_name]) => ({ asso_id, asso_name })))
      })
      .catch(() => setError('Serveur injoignable, réessayez.'))
      .finally(() => setBusy(false))
  }, [])

  const text = search.toLowerCase()
  const results = clubs.filter((c) => c.asso_name.toLowerCase().includes(text))

  return (
    <>
      <h2>Listes des associations et clubs de l'INT</h2>
      <SearchBar value={search} onChange={setSearch} placeholder="Rechercher un club" />
      {busy && <p>Chargement…</p>}
      {error ? <p>{error}</p> : <ClubList clubs={results} onSelect={onNavigate} />}
      <section id="spacer"></section>
    </>
  )
}

export default Clubs
