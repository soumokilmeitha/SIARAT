import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
} from '@tanstack/react-table'
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  pageSize?: number
  mode?: 'server' | 'client'
  totalCount?: number
  currentPage?: number
  onPageChange?: (page: number) => void
}

export function DataTable<TData, TValue>({
  columns,
  data,
  pageSize = 10,
  mode,
  totalCount,
  currentPage,
  onPageChange,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])

  const isServerSide = mode ? mode === 'server' : totalCount !== undefined && !!onPageChange
  const totalPages = isServerSide && totalCount !== undefined
    ? Math.max(1, Math.ceil(totalCount / pageSize))
    : 0

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: !isServerSide ? getPaginationRowModel() : undefined,
    getSortedRowModel: getSortedRowModel(),
    manualPagination: isServerSide,
    pageCount: isServerSide ? totalPages : undefined,
  })

  const canPrev = isServerSide ? (currentPage || 1) > 1 : table.getCanPreviousPage()
  const canNext = isServerSide ? (currentPage || 1) < totalPages : table.getCanNextPage()
  const curPage = isServerSide ? (currentPage || 1) : table.getState().pagination.pageIndex + 1

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full caption-bottom text-sm">
          <thead className="border-b bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn(
                      'h-10 px-4 text-left align-middle font-medium text-muted-foreground',
                      header.column.getCanSort() && 'cursor-pointer select-none hover:text-foreground'
                    )}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <ChevronUp className="h-3 w-3" />,
                        desc: <ChevronDown className="h-3 w-3" />,
                      }[header.column.getIsSorted() as string] ??
                        (header.column.getCanSort() && <ChevronsUpDown className="h-3 w-3" />)}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b transition-colors hover:bg-muted/50">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="p-4 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  Tidak ada data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isServerSide ? (
            <>Menampilkan {Math.min(pageSize, data.length)} dari {totalCount} data</>
          ) : (
            <>Halaman {curPage} dari {table.getPageCount()}</>
          )}
        </p>
        <div className="flex items-center gap-2">
          <button
            className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-sm hover:bg-accent disabled:opacity-50"
            onClick={() => (isServerSide ? onPageChange!((currentPage || 1) - 1) : table.previousPage())}
            disabled={!canPrev}
          >
            Sebelumnya
          </button>
          <button
            className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-sm hover:bg-accent disabled:opacity-50"
            onClick={() => (isServerSide ? onPageChange!((currentPage || 1) + 1) : table.nextPage())}
            disabled={!canNext}
          >
            Selanjutnya
          </button>
        </div>
      </div>
    </div>
  )
}