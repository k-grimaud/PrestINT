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
      setError('Could not load your requests.')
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
      setError('This request has already been handled, it cannot be deleted.')
      loadRequests()
    } else {
      setError('Error ' + res.status)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  return (
    <>
      <h2>My requests</h2>
      {error && <p>{error}</p>}
      {requests.length === 0 && !error && <p>No requests yet.</p>}

      {requests.map((r) => (
        <div key={r.service_id}>
          <h3>{r.service_name}</h3>
          <p>{r.context}</p>
          <p>{new Date(r.created_at).toLocaleDateString()} - {r.status}</p>
          {r.status === 'acceptee' && (
            <button onClick={() => onNavigate(`/ticket/${r.service_id}`)}>Chat</button>
          )}
        </div>
      ))}
    </>
  )
}

export default MyRequests