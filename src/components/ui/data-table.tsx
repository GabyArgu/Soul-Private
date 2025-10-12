import { useState } from "react"
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState
} from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon
} from "@heroicons/react/24/solid"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchPlaceholder?: string
  onAgregar?: () => void
  hideAgregar?: boolean // <- Nueva prop
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder = "Buscar...",
  onAgregar,
  hideAgregar = false // <- Valor por defecto
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [rowSelection, setRowSelection] = useState({})

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      rowSelection,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    // Opcional: puedes personalizar la lógica de filtrado global
    globalFilterFn: 'includesString',
  })

  // Función para limpiar el buscador
  const clearSearch = () => {
    setGlobalFilter("")
  }

  return (
    <div>
      {/* Input de Búsqueda Global con Icono */}
      <div className="flex justify-between items-center pb-8">
        <div className="relative w-1/4">
          <MagnifyingGlassIcon className="absolute right-0 h-9 w-9 text-white bg-secondary p-2 rounded-xl rounded-l-none" />
          <Input
            placeholder={searchPlaceholder}
            value={globalFilter ?? ""}
            onChange={(event) => setGlobalFilter(event.target.value)}
            className="pr-10"
          />
        </div>

        {/* Botón Agregar - Solo se muestra si no está oculto y existe la función onAgregar */}
        {!hideAgregar && onAgregar && (
          <Button variant="secondary" onClick={onAgregar}>
            <PlusIcon className="h-4 w-4 mr-2" />
            Agregar
          </Button>
        )}
      </div>

      {/* Información de resultados */}
      {globalFilter && (
        <div className="text-sm text-muted-foreground mb-4">
          {table.getFilteredRowModel().rows.length} resultado(s) encontrado(s)
          <Button
            variant="ghost"
            size="sm"
            onClick={clearSearch}
            className="ml-2 h-6 text-xs"
          >
            Limpiar búsqueda
          </Button>
        </div>
      )}

      {data.length > 0 ? (
        <>
          {/* Tabla Principal */}
          <div className="rounded-md border bg-table-primary">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id} className="text-center">
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      {globalFilter ? "No se encontraron resultados para tu búsqueda." : "No se encontraron resultados."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Controles de Paginación con Iconos */}
          <div className="flex items-center justify-between px-2 py-4">
            <div className="text-sm text-muted-foreground">
              Página {table.getState().pagination.pageIndex + 1} de{" "}
              {table.getPageCount()}
              {globalFilter && (
                <span> • {table.getFilteredRowModel().rows.length} resultado(s)</span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeftIcon className="h-4 w-4 mr-1" />
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Siguiente
                <ChevronRightIcon className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground mb-4">No se encontraron registros.</p>
        </div>
      )}
    </div>
  )
}