import { useMemo, useState } from 'react'

function SearchBar({ wards, onSelectWard }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return wards
    return wards.filter((ward) =>
      `${ward.name} ${ward.zone}`.toLowerCase().includes(normalized),
    )
  }, [query, wards])

  return (
    <div className="absolute left-1/2 top-5 z-[999] w-[420px] -translate-x-1/2">
      <div className="panel p-2">
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search ward or shelter..."
          className="w-full rounded-md bg-[rgba(7,17,31,0.8)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
        />
      </div>
      {open && (
        <ul className="panel search-dropdown mt-2 p-2">
          {filtered.map((ward) => (
            <li key={ward.id}>
              <button
                onClick={() => {
                  onSelectWard(ward)
                  setQuery(ward.name)
                  setOpen(false)
                }}
                className="mb-1 w-full rounded-md bg-[rgba(10,27,50,0.86)] px-3 py-2 text-left hover:bg-[rgba(0,201,177,0.12)]"
              >
                <p className="text-sm font-semibold">{ward.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{ward.zone}</p>
              </button>
            </li>
          ))}
          {!filtered.length && (
            <li className="px-3 py-2 text-xs text-[var(--text-muted)]">No wards found.</li>
          )}
        </ul>
      )}
    </div>
  )
}

export default SearchBar
