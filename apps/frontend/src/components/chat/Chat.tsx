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
      setError('Too many messages, wait a bit.')
    } else if (res.status === 409) {
      setClosed(true)
    } else {
      setError('Message not sent.')
    }
  }

  return (
    <>
      <h2>Chat - request #{ticket_id}</h2>

      <div>
        {messages.map((m) => (
          <p key={m.id} style={{ textAlign: m.sender_id === user_id ? 'right' : 'left' }}>
            <strong>{m.sender_name}</strong>: {m.message}
            <br />
            <small>{new Date(m.date).toLocaleString()}</small>
          </p>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={1000}
        placeholder="Your message"
      />
      <button onClick={send}>Send</button>
      {error && <p>{error}</p>}
    </>
  )
}

export default Chat