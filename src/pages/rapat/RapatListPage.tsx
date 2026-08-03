import { useState, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Eye, Edit, Trash2, X } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { SearchInput } from '@/components/shared/SearchInput'
import { DataTable } from '@/components/shared/DataTable'
import { LoadingState } from '@/components/shared/LoadingState'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { PermissionGate } from '@/components/shared/PermissionGate'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useRapat, useDeleteRapat } from '@/hooks/queries/useRapat'
import { formatDate } from '@/lib/utils'
import { ROUTES } from '@/config/routes'
import { ColumnDef } from '@tanstack/react-table'
import { Rapat } from '@/types'
import { SEO } from '@/components/shared/SEO'

export default function RapatListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const jenis = searchParams.get('jenis')

  const { data, isLoading, error, refetch } = useRapat({ search, page, kategori: jenis || undefined })
  const deleteRapat = useDeleteRapat()

  const handleSearch = useCallback((value: string) => {
    setSearch(value)
    setPage(1)
  }, [])

  const clearJenis = useCallback(() => {
    setSearchParams({})
    setPage(1)
  }, [setSearchParams])

  const columns: ColumnDef<Rapat>[] = [
    {
      accessorKey: 'nomor_rapat',
      header: 'Nomor',
    },
    {
      accessorKey: 'judul',
      header: 'Judul',
      cell: ({ row }) => (
        <span className="font-medium">{row.original.judul}</span>
      ),
    },
    {
      accessorKey: 'tanggal',
      header: 'Tanggal',
      cell: ({ row }) => formatDate(row.original.tanggal),
    },
    {
      accessorKey: 'tempat',
      header: 'Tempat',
    },
    {
      accessorKey: 'kategori',
      header: 'Jenis Rapat',
      cell: ({ row }) => (
        <Badge variant="outline" style={{ borderColor: row.original.kategori?.warna }}>
          {row.original.kategori?.nama}
        </Badge>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge label={row.original.status} />,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => navigate(ROUTES.RAPAT_DETAIL(row.original.id))} aria-label="Lihat detail">
            <Eye className="h-4 w-4" />
          </Button>
          <PermissionGate permission="manage_rapat">
            <Button variant="ghost" size="icon" onClick={() => navigate(ROUTES.RAPAT_EDIT(row.original.id))} aria-label="Edit rapat">
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.id)} aria-label="Hapus rapat">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ]

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState onRetry={refetch} />

  return (
    <div className="space-y-4">
      <SEO title="Daftar Rapat" />
      <PageHeader
        title="Daftar Rapat"
        description="Kelola seluruh rapat"
        action={
          <PermissionGate permission="manage_rapat">
            <Button onClick={() => navigate(ROUTES.RAPAT_BARU)}>
              <Plus className="h-4 w-4" />
              Buat Rapat
            </Button>
          </PermissionGate>
        }
      />

      <SearchInput placeholder="Cari rapat..." onSearch={handleSearch} />

      {jenis && (
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            Jenis Rapat: {jenis}
            <button onClick={clearJenis} aria-label="Hapus filter jenis" className="ml-1 rounded-full hover:bg-accent">
              <X className="h-3 w-3" />
            </button>
          </Badge>
        </div>
      )}

      {data?.data && data.data.length > 0 ? (
        <DataTable
          columns={columns}
          data={data.data}
          totalCount={data.count}
          currentPage={page}
          onPageChange={setPage}
        />
      ) : (
        <EmptyState
          title="Belum ada rapat"
          description="Buat rapat pertama Anda"
          action={
            <PermissionGate permission="manage_rapat">
              <Button onClick={() => navigate(ROUTES.RAPAT_BARU)}>
                <Plus className="h-4 w-4" />
                Buat Rapat
              </Button>
            </PermissionGate>
          }
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Hapus Rapat"
        description="Apakah Anda yakin ingin menghapus rapat ini? Semua data terkait akan ikut terhapus."
        onConfirm={() => {
          if (deleteId) {
            deleteRapat.mutate(deleteId, {
              onSuccess: () => toast.success('Rapat berhasil dihapus'),
              onError: (err: any) => toast.error(err?.message || 'Gagal menghapus rapat'),
            })
            setDeleteId(null)
          }
        }}
      />
    </div>
  )
}
