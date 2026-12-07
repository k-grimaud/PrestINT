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
  } else {
    setMessage('Error ' + res.status)
  }
}

  return (
    <>
    <div className="modal-actions">
      <button type="button" className="btn-primary" onClick={() => {setOpen(true) ; setMessage('')}} aria-label="Créer une demande de prestation">Créer une demande de prestation</button>
    </div>
      {open && (
        <dialog open>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={512}
            placeholder="Your request"
          />
          <button onClick={sendRequest}>Send</button>
          <button onClick={() => setOpen(false)}>Cancel</button>
        </dialog>
      )}

      {message && <p>{message}</p>}
    </>
  )
}

export default NewRequest