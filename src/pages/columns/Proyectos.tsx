import type { ColumnDef } from "@tanstack/react-table"
import { ArrowsUpDownIcon, PencilIcon, TrashIcon, EyeIcon } from "@heroicons/react/24/outline"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export type Proyecto = {
    idProyecto?: number
    nombre: string
    horasServicio: number
    estado: boolean
    descripcion: string
    capacidad: number
    fechaInicio: string
    fechaFin: string
    modalidad?: string
    creadoPor?: string
    idDepartamento?: number
    idMunicipio?: number
    idModalidad: string
    idInstitucion: string
    fechaCreación?: string
    fechaActualizado?: string
}

// Función simple que retorna las columnas
export function getProyectosColumns(
    onEditar: (proyecto: Proyecto) => void, 
    onVista: (proyecto: Proyecto) => void,
    onEliminar: (proyecto: Proyecto) => void
): ColumnDef<Proyecto>[] {
    return [
        {
            accessorKey: "idProyecto",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        ID
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                return <div className="font-medium">#{row.getValue("idProyecto")}</div>
            },
        },
        {
            accessorKey: "nombre",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Nombre
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                return <div className="font-medium">{row.getValue("nombre")}</div>
            },
        },
        {
            accessorKey: "institucion",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Institución
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
        },
        {
            accessorKey: "horasServicio",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Horas
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                const horas = row.getValue("horasServicio") as number
                return <div className="text-center font-medium">{horas} hrs</div>
            },
        },
        {
            accessorKey: "estado",
            header: "Estado",
            cell: ({ row }) => {
                const estado = row.getValue("estado") as boolean
                return (
                    <Badge 
                        variant={estado ? "default" : "secondary"}
                        className={estado ? "bg-green-100 text-green-800 hover:bg-green-100" : "bg-gray-100 text-gray-800 hover:bg-gray-100"}
                    >
                        {estado ? "Activo" : "Inactivo"}
                    </Badge>
                )
            },
        },
        {
            id: "acciones",
            header: "Acciones",
            cell: ({ row }) => {
                const proyecto = row.original
                
                return (
                    <div className="flex items-center space-x-1">
                        <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onVista(proyecto)}
                        >
                            <EyeIcon className="h-4 w-4 text-blue-600" />
                        </Button>
                        
                        <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onEditar(proyecto)}
                        >
                            <PencilIcon className="h-4 w-4 text-orange-600" />
                        </Button>
                        
                        <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onEliminar(proyecto)}
                        >
                            <TrashIcon className="h-4 w-4 text-red-600" />
                        </Button>
                    </div>
                )
            },
        },
    ]
}