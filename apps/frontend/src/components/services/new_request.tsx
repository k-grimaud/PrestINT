import { useState } from 'react'
import { post } from '../../api.ts'

function NewRequest({ service_id }: { service_id: number }) {
  const [open, setOpen] = useState(false)
  const [comment, setComment] = useState('')
  const [message, setMessage] = useState('')

  async function sendRequest() {
  const res = await post(`/service/${service_id}/request`, { comment: comment })

  if (res.ok) {
    setOpen(false)
    setComment('')
    setMessage('Request sent')
  } else if (res.status === 429) {
    setMessage('Too many requests, try again later.')
  } else {
    setMessage('Error ' + res.status)
  }
}

  return (
    <>
      {!open && (
        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={() => { setOpen(true); setMessage('') }}>Créer une demande de prestation</button>
        </div>
      )}

      {open && (
        <div className="form">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={512}
            placeholder="Your request"
          />
          <div className="actions">
            <button className="counter" onClick={sendRequest}>Send</button>
            <button className="counter" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      {message && <p>{message}</p>}
    </>
  )
}

export default NewRequest