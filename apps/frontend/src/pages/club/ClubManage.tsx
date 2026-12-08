import { useEffect, useState } from 'react'
import { del, get, post, put, type List_Detailed_Service, type ServiceIn } from '../../api.ts'
import ServiceForm from '../services/service_form.tsx'

type Props = {
  asso_id: string
  isAdmin: boolean
  onNavigate: (to: string) => void
}

function ClubManage({ asso_id, isAdmin, onNavigate }: Props) {
  const [services, setServices] = useState<List_Detailed_Service[]>([])
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<List_Detailed_Service | null>(null)

  async function loadServices() {
    const res = await get(`/service?asso_id=${asso_id}&show_archived=true`)
    if (!res.ok) {
      setError('Error ' + res.status)
      return
    }
    setServices(await res.json())
  }

  async function createService(values: ServiceIn) {
    setError('')
    const res = await post('/service', { ...values, asso_id: asso_id })
    if (res.ok) {
      setShowForm(false)
      loadServices()
    } else {
      setError('Error ' + res.status)
    }
  }

  async function editService(values: ServiceIn) {
    if (editing === null) return
    setError('')
    const res = await put(`/service/${editing.list_detailled_service_id}`, values)
    if (res.ok) {
      setEditing(null)
      loadServices()
    } else {
      setError('Error ' + res.status)
    }
  }


  async function deleteService(id: number) {
    setError('')
    const res = await del(`/service/${id}`)
    if (res.ok) {
      loadServices()
    } else if (res.status === 409) {
      setError('Cette prestation a des demandes, elle ne peut pas être supprimée')
    } else {
      setError('Error ' + res.status)
    }
  }

  async function archiveService(id: number) {
    setError('')
    const res = await post(`/service/${id}/archive`)
    if (res.ok) {
      loadServices()
    } else {
      setError('Error ' + res.status)
    }
  }

  async function unarchiveService(id: number) {
    setError('')
    const res = await post(`/service/${id}/unarchive`)
    if (res.ok) {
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
      <h2>Gérer les prestations</h2>
      <div className="quick-links">
        <button className="counter" onClick={() => setShowForm(!showForm)}>Ajouter une prestation</button>
      </div> 
      {showForm && <ServiceForm onSubmit={createService} />}
       {editing && (
        <ServiceForm key={editing.list_detailled_service_id} initial={editing} onSubmit={editService} />
      )}     
      {error && <p className="login-error">{error}</p>}

      <div className="boxes">
        {services.map((s) => (
          <div key={s.list_detailled_service_id}>
            <h3>{s.name}</h3>
            {s.archived && <p className="status">archivée</p>}
            <div className="actions">
              <button className="counter" onClick={() => onNavigate(`/prestation/${s.list_detailled_service_id}/demandes`)}>
                Demandes
              </button>
              {isAdmin && (
                <button className="counter" onClick={() => setEditing(s)}>Modifier</button>
              )}
              {isAdmin && s.archived && (
                <button className="counter" onClick={() => unarchiveService(s.list_detailled_service_id)}>Désarchiver</button>
              )}  
              {isAdmin && !s.archived && s.has_requests && (
                <button className="counter" onClick={() => archiveService(s.list_detailled_service_id)}>Archiver</button>
              )}            
              {isAdmin && !s.has_requests && (
                <button className="counter" onClick={() => deleteService(s.list_detailled_service_id)}>Supprimer</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export default ClubManage