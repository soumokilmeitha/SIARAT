import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { SearchInput } from '@/components/shared/SearchInput'
import { DataTable } from '@/components/shared/DataTable'
import { LoadingState } from '@/components/shared/LoadingState'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PriorityBadge } from '@/components/shared/PriorityBadge'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { Button } from '@/components/ui/button'
import { useTindakLanjut } from '@/hooks/queries/useTindakLanjut'
import { usePrioritas, useStatus, useUnitKerja } from '@/hooks/queries/useMasterData'
import { formatDate, getDaysRemaining } from '@/lib/utils'
import { ROUTES } from '@/config/routes'
import { ColumnDef } from '@tanstack/react-table'
import { TindakLanjut } from '@/types'
import { SEO } from '@/components/shared/SEO'

export default function TindakLanjutListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, error, refetch } = useTindakLanjut({ search, page })
  const { data: statusList } = useStatus()
  const { data: prioritasList } = usePrioritas()
  const { data: unitKerja } = useUnitKerja()

  const handleSearch = useCallback((value: string) => {
    setSearch(value)
    setPage(1)
  }, [])

  const columns: ColumnDef<TindakLanjut>[] = [
    {
      accessorKey: 'judul',
      header: 'Judul',
      cell: ({ row }) => (
        <button
          className="font-medium text-primary hover:underline text-left"
          onClick={() => navigate(ROUTES.TINDAK_LANJUT_DETAIL(row.original.id))}
        >
          {row.original.judul}
        </button>
      ),
    },
    {
      id: 'pic',
      header: 'PIC',
      cell: ({ row }) => row.original.pic?.nama || '-',
    },
    {
      accessorKey: 'deadline',
      header: 'Deadline',
      cell: ({ row }) => {
        const days = getDaysRemaining(row.original.deadline)
        return (
          <div>
            <span className="text-sm">{formatDate(row.original.deadline)}</span>
            <span className={`ml-2 text-xs ${days < 0 ? 'text-destructive' : days <= 3 ? 'text-yellow-600' : 'text-muted-foreground'}`}>
              {days < 0 ? `Terlambat ${Math.abs(days)} hari` : `H-${days}`}
            </span>
          </div>
        )
      },
    },
    {
      id: 'prioritas',
      header: 'Prioritas',
      cell: ({ row }) => <PriorityBadge priority={row.original.prioritas?.nama || '-'} />,
    },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge label={row.original.status?.nama || '-'} />,
    },
    {
      id: 'progress',
      header: 'Progress',
      cell: ({ row }) => <ProgressBar value={row.original.progress} size="sm" />,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <Button variant="ghost" size="icon" onClick={() => navigate(ROUTES.TINDAK_LANJUT_DETAIL(row.original.id))} aria-label="Detail tindak lanjut">
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ]

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState onRetry={refetch} />

  return (
    <div className="space-y-4">
      <SEO title="Tindak Lanjut" />
      <PageHeader
        title="Tindak Lanjut"
        description="Monitoring seluruh tindak lanjut"
      />

      <SearchInput placeholder="Cari tindak lanjut..." onSearch={handleSearch} />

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
          title="Belum ada tindak lanjut"
          description="Tindak lanjut akan muncul setelah keputusan rapat dibuat"
        />
      )}
    </div>
  )
}
