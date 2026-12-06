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

  const slug = service.asso_name
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')


  const logo = service.path || `/logo_${slug}.png`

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
          src={logo}
          width={80}
          height={80}
          loading="lazy"
          alt=""
          onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        <p>{service.description}</p>
        <p>Coût approximatif : {service.approximative_cost} €</p>
        <p>Préavis approximative : {service.approximative_time}</p>
        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onClose} aria-label="Créer une demande de prestation">
            Créer une demande de prestation
          </button>
        </div>
      </div>
    </div>
  )
}

export default ServiceDetail