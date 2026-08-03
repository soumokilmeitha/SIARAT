import { useState } from 'react'
import { Plus, UserPlus, X, Users } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Profile } from '@/types'

export interface PesertaItem {
  profile_id?: string | null
  nama: string
  jabatan?: string | null
}

interface PesertaRapatInputProps {
  value: PesertaItem[]
  onChange: (items: PesertaItem[]) => void
  users: Profile[]
}

export function PesertaRapatInput({ value, onChange, users }: PesertaRapatInputProps) {
  const [nama, setNama] = useState('')
  const [jabatan, setJabatan] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')

  const availableUsers = users.filter(
    (u) => !value.some((p) => p.profile_id && p.profile_id === u.id)
  )

  const addManual = () => {
    const trimmed = nama.trim()
    if (!trimmed) return
    if (value.some((p) => p.nama.toLowerCase() === trimmed.toLowerCase())) {
      setNama('')
      setJabatan('')
      return
    }
    onChange([...value, { profile_id: null, nama: trimmed, jabatan: jabatan.trim() || null }])
    setNama('')
    setJabatan('')
  }

  const addUser = (userId: string) => {
    if (!userId) return
    const user = users.find((u) => u.id === userId)
    if (!user || value.some((p) => p.profile_id === userId)) return
    onChange([
      ...value,
      { profile_id: user.id, nama: user.nama, jabatan: user.jabatan?.nama || null },
    ])
    setSelectedUserId('')
  }

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium flex items-center gap-1.5">
          <Users className="h-4 w-4" />
          Peserta ditambahkan ({value.length})
        </p>
      </div>

      <div className="rounded-lg border bg-muted/30 p-3 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Tambah Peserta Manual
        </p>
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Input
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama peserta"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addManual()
              }
            }}
          />
          <Input
            value={jabatan}
            onChange={(e) => setJabatan(e.target.value)}
            placeholder="Jabatan / Instansi (opsional)"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addManual()
              }
            }}
          />
          <Button type="button" variant="secondary" onClick={addManual} disabled={!nama.trim()}>
            <Plus className="h-4 w-4" />
            Tambah
          </Button>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-border">
          <UserPlus className="h-4 w-4 text-muted-foreground shrink-0" />
          <Select
            value={selectedUserId}
            onChange={(e) => addUser(e.target.value)}
            placeholder="Atau pilih dari pengguna terdaftar..."
            options={availableUsers.map((u) => ({ value: u.id, label: u.nama }))}
            className="flex-1"
          />
        </div>
      </div>

      {value.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6 border border-dashed rounded-lg">
          Belum ada peserta. Tambahkan secara manual atau pilih dari pengguna terdaftar.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {value.map((p, i) => (
            <div key={`${p.profile_id || p.nama}-${i}`} className="flex items-center gap-3 rounded-md border p-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {p.nama.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.nama}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {p.jabatan || (p.profile_id ? 'Anggota terdaftar' : '-')}
                </p>
              </div>
              {p.profile_id && (
                <span className="shrink-0 rounded-full bg-green-500/10 px-2 py-0.5 text-[10px] font-medium text-green-600">
                  Pengguna
                </span>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                onClick={() => remove(i)}
                aria-label={`Hapus peserta ${p.nama}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
