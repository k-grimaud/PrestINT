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
      <button onClick={() => {setOpen(true) ; setMessage('')}}> Request </button>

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