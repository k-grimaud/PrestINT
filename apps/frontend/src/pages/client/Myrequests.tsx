import { useEffect, useState } from 'react'
import { del, get } from '../../api.ts'

type MyRequest = {
  service_id: number
  service_name: string
  status: string
  context: string
  created_at: string
}

function MyRequests({ onNavigate }: { onNavigate: (to: string) => void }) {
  const [requests, setRequests] = useState<MyRequest[]>([])
  const [error, setError] = useState('')

  async function loadRequests() {
    const res = await get('/tickets/mine')
    if (!res.ok) {
      setError('Impossible de charger vos demandes.')
      return
    }
    setRequests(await res.json())
  }

  async function deleteRequest(id: number) {
    setError('')
    const res = await del(`/tickets/${id}`)
    if (res.ok) {
      loadRequests()
    } else if (res.status === 409) {
      setError('Cette demande a déjà été traitée, elle ne peut pas être supprimée.')
      loadRequests()
    } else {
      setError('Erreur')
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  return (
    <>
      <h2>Mes demandes</h2>
      {error && <p className="login-error">{error}</p>}
      {requests.length === 0 && !error && <p className="empty">Aucune demande pour l'instant.</p>}

      <div className="boxes">
        {requests.map((r) => (
          <div key={r.service_id}>
            <h3>{r.service_name}</h3>
            <p>{r.context}</p>
            <p>{new Date(r.created_at).toLocaleDateString()}</p>
            <p className={'status ' + r.status}>{r.status}</p>
            {(r.status === 'acceptee' || r.status === 'cloturee') && (
              <button className="counter" onClick={() => onNavigate(`/ticket/${r.service_id}`)}>Discussion</button>
            )}
            {r.status === 'demande' && (
              <button className="counter" onClick={() => deleteRequest(r.service_id)}>Supprimer</button>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

export default MyRequests