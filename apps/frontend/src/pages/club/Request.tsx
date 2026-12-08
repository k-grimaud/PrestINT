import { useEffect, useState } from 'react'
import { get, patch, type Ongoing_Service } from '../../api.ts'

function Requests({ id, onNavigate }: { id: number; onNavigate: (to: string) => void }) {
  const [requests, setRequests] = useState<Ongoing_Service[]>([])
  const [error, setError] = useState('')

  async function loadRequests() {
    const res = await get(`/service/${id}/ongoing`)
    if (!res.ok) {
      setError('Erreur')
      return
    }
    setRequests(await res.json())
  }

  useEffect(() => {
    loadRequests()
  }, [id])

  async function changeStatus(ticketId: number, status: string) {
    setError('')
    const res = await patch(`/tickets/${ticketId}`, { status: status })
    if (res.ok) {
      loadRequests()
    } else {
      setError('Erreur')
    }
  }

  return (
    <>
      <h2>Demandes</h2>
      {error && <p className="login-error">{error}</p>}
      {requests.length === 0 && !error && <p className="empty">Aucune demande pour l'instant.</p>}

      <div className="boxes">
        {requests.map((r) => (
          <div key={r.service_id}>
            <p>{r.context}</p>
            <p className={'status ' + r.status}>{r.status}</p>

            <div className="actions">
              <button className="counter" onClick={() => onNavigate(`/ticket/${r.service_id}`)}>Discussion</button>
              {r.status === 'demande' && (
                <>
                  <button className="counter" onClick={() => changeStatus(r.service_id, 'acceptee')}>Accepter</button>
                  <button className="counter" onClick={() => changeStatus(r.service_id, 'refusee')}>Refuser</button>
                </>
              )}
              {r.status === 'acceptee' && (
                <>
                  <button className="counter" onClick={() => changeStatus(r.service_id, 'cloturee')}>Fermer</button>
                  <button className="counter" onClick={() => changeStatus(r.service_id, 'demande')}>Annuler l'acceptation</button>
                </>
              )}
              {r.status === 'cloturee' && (
                <button className="counter" onClick={() => changeStatus(r.service_id, 'acceptee')}>Rouvrir</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export default Requests