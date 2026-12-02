import { useEffect } from 'react'
import type { List_Detailed_Service } from '../../api.ts'

type Props = {
  service: List_Detailed_Service
  onClose: () => void
}

function ServiceDetail({ service, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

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
        <p>{service.description}</p>
        <p>Coût approximatif : {service.approximative_cost} €</p>
        <p>Préavis approximative : {service.approximative_time}</p>
      </div>
    </div>
  )
}

export default ServiceDetail