function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      className="search"
      type="text"
      placeholder="Rechercher une prestation"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export default SearchBar