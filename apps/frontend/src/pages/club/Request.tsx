import { useEffect, useState } from 'react'
import { get, patch, type Ongoing_Service } from '../../api.ts'

function Requests({ id, onNavigate }: { id: number; onNavigate: (to: string) => void }) {
  const [requests, setRequests] = useState<Ongoing_Service[]>([])
  const [error, setError] = useState('')

  async function loadRequests() {
    const res = await get(`/service/${id}/ongoing`)
    if (!res.ok) {
      setError('Error ' + res.status)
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
      setError('Error ' + res.status)
    }
  }

  return (
    <>
      <h2>Requests</h2>
      {error && <p>{error}</p>}

      {requests.map((r) => (
        <div key={r.service_id}>
          <p>{r.context}</p>
          <p>{r.status}</p>

          <button onClick={() => onNavigate(`/ticket/${r.service_id}`)}>Chat</button>

          {r.status === 'demande' && (
            <>
              <button onClick={() => changeStatus(r.service_id, 'acceptee')}>Accept</button>
              <button onClick={() => changeStatus(r.service_id, 'refusee')}>Refuse</button>
            </>
          )}
          {r.status === 'acceptee' && (
            <button onClick={() => changeStatus(r.service_id, 'cloturee')}>Close</button>
          )}
        </div>
      ))}
    </>
  )
}

export default Requests