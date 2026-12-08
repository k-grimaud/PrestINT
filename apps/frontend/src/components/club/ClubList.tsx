import { logo } from '../../api.ts'

export type Club = { asso_id: string, asso_name: string}

type Props = {
  clubs: Club[]
  onSelect: (to: string) => void
}

function ClubList({ clubs, onSelect }: Props) {
  return (
    <section className="boxes">
      {clubs.map((club) => (
        < a
          key={club.asso_id}
          href={`/club/${club.asso_id}`}
          className='box'
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey) return
              e.preventDefault()
              onSelect(`/club/${club.asso_id}`)
          }}
        >
          <img src={logo(club.asso_name)} alt="" width={80} height={80} loading="lazy" />
          <h3>{ club.asso_name }</h3>
        </a>
      ))}
    </section>
  )
}

export default ClubList