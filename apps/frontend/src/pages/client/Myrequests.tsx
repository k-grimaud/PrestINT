import { useEffect, useState } from 'react'
import { get } from '../../api.ts'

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

  useEffect(() => {
    get('/tickets/mine').then(async (res) => {
      if (!res.ok) {
        setError('Could not load your requests.')
        return
      }
      setRequests(await res.json())
    })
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