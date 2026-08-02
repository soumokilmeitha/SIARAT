import { useState, useEffect, useRef } from 'react'
import { Search, FileText, Users, CheckSquare } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/useDebounce'
import { supabase } from '@/config/supabase'
import { cn } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<{
    rapat: any[]
    tindakLanjut: any[]
    users: any[]
  }>({ rapat: [], tindakLanjut: [], users: [] })
  const [isSearching, setIsSearching] = useState(false)
  const debouncedQuery = useDebounce(query, 500)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults({ rapat: [], tindakLanjut: [], users: [] })
      return
    }

    let cancelled = false

    const search = async () => {
      setIsSearching(true)
      try {
        const [rapatRes, tlRes, usersRes] = await Promise.all([
          supabase.from('rapat').select('id, judul, nomor_rapat').ilike('judul', `%${debouncedQuery}%`).limit(5),
          supabase.from('tindak_lanjut').select('id, judul').ilike('judul', `%${debouncedQuery}%`).limit(5),
          supabase.from('profiles').select('id, nama, email').ilike('nama', `%${debouncedQuery}%`).limit(5),
        ])
        if (cancelled) return
        setResults({
          rapat: rapatRes.data || [],
          tindakLanjut: tlRes.data || [],
          users: usersRes.data || [],
        })
      } catch {
        if (cancelled) return
        setResults({ rapat: [], tindakLanjut: [], users: [] })
      } finally {
        if (!cancelled) setIsSearching(false)
      }
    }

    search()
    return () => { cancelled = true }
  }, [debouncedQuery])

  const totalResults = results.rapat.length + results.tindakLanjut.length + results.users.length

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={inputRef}
        placeholder="Cari rapat, tugas, PIC..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setIsOpen(true) }}
        onFocus={() => setIsOpen(true)}
        className="pl-9"
      />

      {isOpen && (query.length >= 2 || isSearching) && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border bg-card shadow-lg">
            {isSearching ? (
              <div className="p-4 text-center text-sm text-muted-foreground">Mencari...</div>
            ) : totalResults === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                Tidak ditemukan hasil untuk "{query}"
              </div>
            ) : (
              <div className="max-h-80 overflow-auto p-2">
                {results.rapat.length > 0 && (
                  <div className="mb-2">
                    <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">RAPAT</p>
                    {results.rapat.map((r: any) => (
                      <button
                        key={r.id}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
                        onClick={() => { navigate(ROUTES.RAPAT_DETAIL(r.id)); setIsOpen(false); setQuery('') }}
                      >
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{r.judul}</span>
                        <span className="text-xs text-muted-foreground">{r.nomor_rapat}</span>
                      </button>
                    ))}
                  </div>
                )}
                {results.tindakLanjut.length > 0 && (
                  <div className="mb-2">
                    <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">TINDAK LANJUT</p>
                    {results.tindakLanjut.map((t: any) => (
                      <button
                        key={t.id}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
                        onClick={() => { navigate(ROUTES.TINDAK_LANJUT_DETAIL(t.id)); setIsOpen(false); setQuery('') }}
                      >
                        <CheckSquare className="h-4 w-4 text-muted-foreground" />
                        <span>{t.judul}</span>
                      </button>
                    ))}
                  </div>
                )}
                {results.users.length > 0 && (
                  <div>
                    <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">PENGGUNA</p>
                    {results.users.map((u: any) => (
                      <button
                        key={u.id}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
                        onClick={() => { setIsOpen(false); setQuery('') }}
                      >
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{u.nama}</span>
                        <span className="text-xs text-muted-foreground">{u.email}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
