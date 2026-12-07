import { useEffect, useState } from 'react'
import { get, post, type List_Detailed_Service, type ServiceIn } from '../../api.ts'
import ServiceForm from '../services/service_form.tsx'

type Props = {
  asso_id: string
  onNavigate: (to: string) => void
}

function ClubManage({ asso_id, onNavigate }: Props) {
  const [services, setServices] = useState<List_Detailed_Service[]>([])
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')

  async function loadServices() {
    const res = await get(`/service?asso_id=${asso_id}`)
    if (!res.ok) {
      setError('Error ' + res.status)
      return
    }
    setServices(await res.json())
  }

  async function createService(values: ServiceIn) {
    console.log('asso_id =', asso_id)
    setError('')
    const res = await post('/service', { ...values, asso_id: asso_id })
    if (res.ok) {
      setShowForm(false)
      loadServices()
    } else {
      setError('Error ' + res.status)
    }
  }

  useEffect(() => {
    loadServices()
  }, [asso_id])

  return (
    <>
      <h2>Manage services</h2>
      <button onClick={() => setShowForm(!showForm)}>Add a service</button>
      {showForm && <ServiceForm onSubmit={createService} />}
      {error && <p>{error}</p>}

      {services.map((s) => (
        <div key={s.list_detailled_service_id}>
          <h3>{s.name}</h3>
          <button onClick={() => onNavigate(`/prestation/${s.list_detailled_service_id}/demandes`)}>
            Requests
          </button>
        </div>
      ))}
    </>
  )
}

export default ClubManage