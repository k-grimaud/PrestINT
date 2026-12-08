function SearchBar({ value, onChange, placeholder = 'Rechercher une prestation' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      className="search"
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export default SearchBar