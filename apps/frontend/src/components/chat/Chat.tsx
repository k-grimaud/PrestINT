import { useEffect, useState } from 'react'
import { API, get, post } from '../../api.ts'

type Message = {
  id: number
  sender_id: string
  sender_name: string
  message: string
  date: string
}

type Props = {
  ticket_id: number
  user_id: string
}

function Chat({ ticket_id, user_id }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [closed, setClosed] = useState(false)


  useEffect(() => {
    get(`/tickets/${ticket_id}`).then(async (res) => {
      if (res.ok) {
        const ticket = await res.json()
        setClosed(ticket.status === 'cloturee' || ticket.status === 'refusee')
      }
    })
  }, [ticket_id])
 
  useEffect(() => {
    const source = new EventSource(`${API}/tickets/${ticket_id}/messages/stream`)

    source.onmessage = (e) => {
      const msg: Message = JSON.parse(e.data)
      setMessages((old) => (old.some((m) => m.id === msg.id) ? old : [...old, msg]))
    }

    return () => source.close()
  }, [ticket_id])

  async function send() {
    if (!text.trim()) return
    setError('')

    const res = await post(`/tickets/${ticket_id}/messages`, { message: text })
    if (res.ok) {
      setText('')
    } else if (res.status === 429) {
      setError('Trop de messages, patientez un peu.')
    } else if (res.status === 409) {
      setClosed(true)
    } else {
      setError('Message non envoyé.')
    }
  }

  return (
    <>
      <h2>Discussion</h2>

      <div className="chat">
        <div className="messages">
          {messages.map((m) => (
            <div key={m.id} className={m.sender_id === user_id ? 'message mine' : 'message'}>
              <strong>{m.sender_name}</strong>
              <p>{m.message}</p>
              <small>{new Date(m.date).toLocaleString()}</small>
            </div>
          ))}
        </div>

         {closed && <p className="empty">Cette demande est close, vous pouvez seulement lire les messages.</p>}
        <div className="chat-form">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            placeholder="Votre message"
            disabled={closed}
          />
          <button className="counter" onClick={send} disabled={closed}>Envoyer</button>
        </div>
        {error && <p className="login-error">{error}</p>}
      </div>
    </>
  )
}

export default Chat