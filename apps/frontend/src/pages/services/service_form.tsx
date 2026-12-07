import { useState } from 'react'
import type { ServiceIn } from '../../api.ts'

type Props = {
  initial?: ServiceIn
  onSubmit: (values: ServiceIn) => void
}

function ServiceForm({ initial, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [cost, setCost] = useState(initial?.approximative_cost ?? 0)
  const [time, setTime] = useState(initial?.approximative_time ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [path, setPath] = useState(initial?.path ?? '')

  return (
    <div>
      <h3>{initial ? 'Edit the service' : 'New service'}</h3>

      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={255} />
      </label>
      <br />

      <label>
        Approximate cost (€)
        <input type="number" min="0" value={cost} onChange={(e) => setCost(Number(e.target.value))} />
      </label>
      <br />

      <label>
        Approximate time (e.g. 2 days)
        <input value={time} onChange={(e) => setTime(e.target.value)} maxLength={50} />
      </label>
      <br />

      <label>
        Description
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <br />

      <label>
        Image URL (optional)
        <input value={path} onChange={(e) => setPath(e.target.value)} maxLength={512} />
      </label>
      <br />

      <button
        onClick={() =>
          onSubmit({
            name: name,
            approximative_cost: cost,
            approximative_time: time,
            description: description,
            path: path,
          })
        }
      >
        Save
      </button>
    </div>
  )
}

export default ServiceForm