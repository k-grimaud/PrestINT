import { type List_Detailed_Service } from '../../api.ts'

type Props = {
  services: List_Detailed_Service[]
  onSelect: (service: List_Detailed_Service) => void
}

function ServiceList({ services, onSelect }: Props) {
  return (
    <section className="boxes">
      {services.map((service) => (
        <button
          key={service.list_detailled_service_id}
          type="button"
          className="box"
          onClick={() => onSelect(service)}
        >
          <h3>{service.name}</h3>
          <p>{service.asso_name}</p>
        </button>
      ))}
    </section>
  )
}

export default ServiceList