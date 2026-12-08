import { useEffect } from 'react'
import type { List_Detailed_Service } from '../../api.ts'
import NewRequest from './new_request.tsx'
import { logo } from '../../api.ts'

type Props = {
  service: List_Detailed_Service
  onClose: () => void
  isLogin: boolean
}

function ServiceDetail({ service, onClose, isLogin }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const image = service.path || logo(service.asso_name)

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer">
          ×
        </button>
        <h3 id="service-title">{service.name}</h3>
        <p><strong>{service.asso_name}</strong></p>
        <img
          className="modal-image"
          src={image}
          width={80}
          height={80}
          loading="lazy"
          alt=""
          onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        <p>{service.description}</p>
        <p>Coût approximatif : {service.approximative_cost} €</p>
        <p>Préavis approximatif : {service.approximative_time}</p>
        {isLogin ? (
          <NewRequest
            key={service.list_detailled_service_id}
            service_id={service.list_detailled_service_id}
          />
        ) : (
          <p>Connectez-vous pour faire une demande</p>
        )}
      </div>
    </div>
  )
}

export default ServiceDetail