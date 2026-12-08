import { type Associations } from '../../api.ts'

type Props = {
  clubs: Associations[]
  onSelect: (club: Associations) => void
}

function ClubList({ clubs, onSelect }: Props) {
  return (
    <section className="boxes">
      {clubs.map((club) => (
        <button
          key={club.asso_id}
          type="button"
          className="box"
          onClick={() => onSelect(club)}
        >
          <h3>{club.name}</h3>
          <p>{club.status}</p>
        </button>
      ))}
    </section>
  )
}

export default ClubList