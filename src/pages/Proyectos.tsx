import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowsUpDownIcon, PencilIcon, TrashIcon, EyeIcon } from "@heroicons/react/24/solid"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

type Proyecto = {
    idProyecto?: number
    nombre: string
    descripcion: string
    idInstitucion: string
    capacidad: number
    horasServicio: number
    fechaInicio: string
    fechaFin: string
    fechaAplicacion: string
    idModalidad: string
    estado: boolean
    carreras: any[]
    habilidades: any[]
    idiomas: any[]
}

export default function ProyectosPage() {
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [proyectoEditando, setProyectoEditando] = useState<Proyecto | null>(null);
    const [proyectoEliminar, setProyectoEliminar] = useState<Proyecto | null>(null);
    const [modo, setModo] = useState<'crear' | 'editar' | 'vista'>('crear');

    const columnas: ColumnDef<Proyecto>[] = [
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
                return <div className="font-medium text-center">{row.getValue("idProyecto")}</div>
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
                    <div className="flex justify-center">
                        <Badge
                            variant={estado ? "default" : "secondary"}
                            className={estado ? "bg-secondary text-white hover:bg-[#4193CB]" : "bg-[#9BCDD3] text-white hover:bg-[#B4D7DB]"}
                        >
                            {estado ? "Activo" : "Inactivo"}
                        </Badge>
                    </div>
                )
            },
        },
        {
            id: "acciones",
            header: "Acciones",
            cell: ({ row }) => {
                const proyecto = row.original

                return (
                    <div className="flex items-center space-x-1 justify-center">
                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleVistaClick(proyecto)}
                        >
                            <EyeIcon className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEditarClick(proyecto)}
                        >
                            <PencilIcon className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEliminarClick(proyecto)}
                        >
                            <TrashIcon className="h-4 w-4" />
                        </Button>
                    </div>
                )
            },
        },
    ]

    const fetchProyectos = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('http://localhost:3000/api/proyectos?tipo=admin', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            })

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`)
            }

            const result = await response.json()
            setProyectos(result.data || result)
        } catch (error) {
            console.error('Error obteniendo proyectos:', error)
            setProyectos([])
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchProyectos();
    }, [])

    // Abrir modal para crear
    const handleAgregarClick = () => {
        setProyectoEditando(null);
        setModo('crear');
        setIsModalOpen(true);
    }

    // Abrir modal para editar
    const handleEditarClick = (proyecto: Proyecto) => {
        setProyectoEditando(proyecto);
        setModo('editar');
        setIsModalOpen(true);
    }

    const handleVistaClick = (proyecto: Proyecto) => {
        setProyectoEditando(proyecto);
        setModo('vista');
        setIsModalOpen(true);
    }

    // Cuando se guarda (crear o editar)
    const handleSuccess = () => {
        setIsModalOpen(false);
        setProyectoEditando(null);
        fetchProyectos();
    }

    // Cuando se cancela
    const handleCancel = () => {
        setIsModalOpen(false);
        setProyectoEditando(null);
    }

    const handleEliminarClick = (proyecto: Proyecto) => {
        setProyectoEliminar(proyecto);
        setIsDeleteModalOpen(true);
    }

    const confirmarEliminar = async () => {
        if (!proyectoEliminar) return;

        try {
            const response = await fetch(`http://localhost:3000/api/proyectos/${proyectoEliminar.idProyecto}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            })

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`)
            }

            toast.success('Proyecto eliminado correctamente');
            setIsDeleteModalOpen(false);
            setProyectoEliminar(null);
            fetchProyectos(); // Recargar la lista
        } catch (error) {
            console.error('Error eliminando proyecto:', error);
            toast.error('Error al eliminar el proyecto');
        }
    }

    const cancelarEliminar = () => {
        setIsDeleteModalOpen(false);
        setProyectoEliminar(null);
    }

    return (
        <div className="container mx-auto py-6">
            <h1 className="text-5xl font-bold text-muted-foreground text-center mb-6">Proyectos</h1>

            {isLoading ? (
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Cargando proyectos...</p>
                </div>
            ) : (
                <DataTable
                    columns={columnas}
                    data={proyectos}
                    onAgregar={handleAgregarClick}
                    searchPlaceholder="Buscar Proyectos..."
                />
            )}

            {/* Modal único para crear y editar */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="!max-w-6xl max-h-[90vh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle className="text-3xl text-muted-foreground font-bold">
                            {modo === 'crear' ? 'Crear' : modo === 'editar' ? 'Editar' : 'Ver información'} 
                        </DialogTitle>
                    </DialogHeader>
                    <ProyectoForm
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                        proyectoEditar={proyectoEditando}
                        modo={modo}
                    />
                </DialogContent>
            </Dialog>

            {/* Modal de confirmación para eliminar */}
            <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl text-muted-foreground font-bold text-center">
                            Confirmar Eliminación
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-2">
                        <p className="text-center text-gray-700 mb-0">
                            ¿Estás seguro que quieres eliminar el proyecto?
                        </p>
                        <p className="text-center text-gray-600 text-sm mb-1">
                            <strong>{proyectoEliminar?.nombre}</strong>
                        </p>

                    </div>
                    <div className="flex justify-center space-x-4 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={cancelarEliminar}
                            className="bg-[#F1D057]  text-white hover:bg-[#EACA54] "
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmarEliminar}
                            className="bg-[#3382B8]  hover:bg-[#4193CB] text-white"
                        >
                            Eliminar
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

/*----------------------Formulario--------------------------*/

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { X, Plus, Search } from "lucide-react"
import toast from "react-hot-toast"
import InputBorder from "@/components/ui/input-border"
import { z } from 'zod'

// Función para obtener la fecha de hoy en formato YYYY-MM-DD
const getTomorrowDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
}

// Función para abreviar nombres de carreras
const abreviarCarrera = (nombre: string): string => {
    const abreviaciones: { [key: string]: string } = {
        'ingeniería': 'Ing.',
        'licenciatura': 'Lic.',
        'técnico': 'Tec.',
        'especialidad': 'espe.'
    }

    let abreviado = nombre;

    // Reemplazar palabras completas
    Object.keys(abreviaciones).forEach(palabra => {
        const regex = new RegExp(`\\b${palabra}\\b`, 'gi');
        abreviado = abreviado.replace(regex, abreviaciones[palabra]);
    });

    // Si después de abreviar sigue siendo muy largo, tomar solo las primeras palabras
    if (abreviado.length > 45) {
        const palabras = abreviado.split(' ');
        if (palabras.length > 3) {
            abreviado = palabras.slice(0, 3).join(' ') + '...';
        }
    }

    return abreviado;
}

const proyectoSchema = z.object({
    nombre: z.string().min(1, 'El nombre es requerido').max(200, 'El nombre no puede tener más de 200 caracteres'),
    descripcion: z.string().max(1000, 'La descripción no puede tener más de 1000 caracteres').optional(),
    idInstitucion: z.string().min(1, 'La institución es requerida'),
    capacidad: z.coerce.number().min(1, 'La capacidad debe ser mayor a 0'),
    horasServicio: z.coerce.number().min(1, 'Las horas de servicio deben ser mayor a 0'),
    fechaInicio: z.string().optional(),
    fechaFin: z.string().optional(),
    fechaAplicacion: z.string().optional(),
    idModalidad: z.string().optional(),
    estado: z.boolean().default(true),
    carreras: z.array(z.number()).default([]),
    habilidades: z.array(z.object({
        idHabilidad: z.number(),
        nombre: z.string(),
        tipo: z.string()
    })).default([]),
    idiomas: z.array(z.object({
        idIdioma: z.number(),
        nombre: z.string(),
        idINivel: z.number(),
        nivel: z.string()
    })).default([])
}).refine((data) => {
    if (data.fechaAplicacion) {
        return new Date(data.fechaAplicacion) >= new Date(getTomorrowDate());
    }
    return true;
}, {
    message: "La fecha de aplicación debe ser mayor a la fecha actual",
    path: ["fechaAplicacion"]
}).refine((data) => {
    if (data.fechaAplicacion && data.fechaInicio) {
        return new Date(data.fechaInicio) > new Date(data.fechaAplicacion);
    }
    return true;
}, {
    message: "La fecha de inicio debe ser mayor a la fecha de aplicación",
    path: ["fechaInicio"]
}).refine((data) => {
    if (data.fechaInicio && data.fechaFin) {
        return new Date(data.fechaFin) >= new Date(data.fechaInicio);
    }
    return true;
}, {
    message: "La fecha de fin debe ser mayor o igual a la fecha de inicio",
    path: ["fechaFin"]
})

type ProyectoFormData = z.infer<typeof proyectoSchema>

interface ProyectoFormProps {
    onSuccess?: (proyecto: Proyecto) => void
    onCancel: () => void
    proyectoEditar?: Proyecto | null
    modo: 'crear' | 'editar' | 'vista'
}

interface Institucion {
    idInstitucion: number
    nombre: string
}

interface Modalidad {
    idModalidad: number
    nombre: string
}

interface Carrera {
    idCarrera: number
    nombre: string
}

interface Habilidad {
    idHabilidad: number
    nombre: string
    tipo: string
}

interface Idioma {
    idIdioma: number
    nombre: string
}

interface NivelIdioma {
    idINivel: number
    codigo: string
    nombre: string
}

// Componente de Autocomplete para Habilidades
const HabilidadesAutocomplete = ({
    habilidades,
    tipo,
    onAgregarHabilidad,
    habilidadesSeleccionadas,
    disabled = false
}: {
    habilidades: Habilidad[]
    tipo: string
    onAgregarHabilidad: (habilidad: Habilidad) => void
    habilidadesSeleccionadas: any[]
    disabled?: boolean
}) => {
    const [busqueda, setBusqueda] = useState("")
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false)

    const sugerencias = habilidades.filter(h =>
        h.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
        !habilidadesSeleccionadas.some(hab => hab.idHabilidad === h.idHabilidad)
    )

    const agregarNuevaHabilidad = () => {
        if (busqueda.trim() && !habilidadesSeleccionadas.some(h => h.nombre.toLowerCase() === busqueda.toLowerCase())) {
            const nuevaHabilidad: Habilidad = {
                idHabilidad: Date.now(),
                nombre: busqueda.trim(),
                tipo: tipo
            }
            onAgregarHabilidad(nuevaHabilidad)
            setBusqueda("")
            setMostrarSugerencias(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            if (sugerencias.length > 0) {
                onAgregarHabilidad(sugerencias[0])
                setBusqueda("")
                setMostrarSugerencias(false)
            } else {
                agregarNuevaHabilidad()
            }
        }
    }

    return (
        <div className="relative">
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                        placeholder={`Buscar ${tipo.toLowerCase()}...`}
                        value={busqueda}
                        onChange={(e) => {
                            setBusqueda(e.target.value)
                            setMostrarSugerencias(true)
                        }}
                        onFocus={() => setMostrarSugerencias(true)}
                        onKeyDown={handleKeyDown}
                        disabled={disabled}
                        className="pl-10"
                    />
                    <InputBorder />
                </div>
                <Button
                    type="button"
                    onClick={agregarNuevaHabilidad}
                    disabled={!busqueda.trim() || disabled}
                    className="bg-[#3382B8] hover:bg-[#4193CB] text-white"
                >
                    <Plus className="h-4 w-4" />
                </Button>
            </div>

            {mostrarSugerencias && busqueda && sugerencias.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {sugerencias.map((habilidad) => (
                        <button
                            key={habilidad.idHabilidad}
                            type="button"
                            className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
                            onClick={() => {
                                onAgregarHabilidad(habilidad)
                                setBusqueda("")
                                setMostrarSugerencias(false)
                            }}
                        >
                            {habilidad.nombre}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

// Componente para mostrar información en modo vista - Mismo diseño que crear/editar
const VistaInformacion = ({
    proyecto,
    carreras,
    habilidades,
    idiomas,
    getCarreraNombre,
    instituciones,
    modalidades
}: {
    proyecto: ProyectoFormData
    carreras: number[]
    habilidades: any[]
    idiomas: any[]
    getCarreraNombre: (id: number) => string
    instituciones: Institucion[]
    modalidades: Modalidad[]
}) => {
    const habilidadesTecnicas = habilidades.filter(h => h.tipo === 'Técnica')
    const habilidadesBlandas = habilidades.filter(h => h.tipo === 'Blanda')

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                {/* Nombre del Proyecto */}
                <div className="space-y-2">
                    <FormLabel>Nombre</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">{proyecto.nombre}</span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Descripción */}
                <div className="flex flex-col md:row-span-2 space-y-2">
                    <FormLabel>Descripción</FormLabel>
                    <div className="relative h-full">
                        <div className="p-3  border border-gray-200 rounded-md bg-gray-50 h-full min-h-[150px]">
                            <span className="text-sm whitespace-pre-wrap">{proyecto.descripcion || 'Sin descripción'}</span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Institución */}
                <div className="space-y-2">
                    <FormLabel>Institución</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">
                                {instituciones.find(inst => inst.idInstitucion.toString() === proyecto.idInstitucion)?.nombre || proyecto.idInstitucion}
                            </span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Capacidad */}
                <div className="space-y-2">
                    <FormLabel>Capacidad</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">{proyecto.capacidad} participantes</span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Horas */}
                <div className="space-y-2">
                    <FormLabel>Horas</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">{proyecto.horasServicio} horas</span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Fecha de Aplicación */}
                <div className="space-y-2">
                    <FormLabel>Fecha de Aplicación</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">{proyecto.fechaAplicacion || 'No especificada'}</span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Fecha de Inicio */}
                <div className="space-y-2">
                    <FormLabel>Fecha de Inicio</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">{proyecto.fechaInicio || 'No especificada'}</span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Fecha de Fin */}
                <div className="space-y-2">
                    <FormLabel>Fecha de Fin</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">{proyecto.fechaFin || 'No especificada'}</span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Modalidad */}
                <div className="space-y-2">
                    <FormLabel>Modalidad</FormLabel>
                    <div className="relative">
                        <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
                            <span className="text-sm">
                                {modalidades.find(mod => mod.idModalidad.toString() === proyecto.idModalidad)?.nombre || proyecto.idModalidad || 'No especificada'}
                            </span>
                        </div>
                        <InputBorder />
                    </div>
                </div>

                {/* Carreras Relacionadas - Versión solo lectura */}
                <div className="space-y-2">
                    <FormLabel>Carreras Relacionadas</FormLabel>
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-1 min-h-8">
                            {carreras.length > 0 ? (
                                carreras.map((idCarrera) => (
                                    <Badge
                                        key={idCarrera}
                                        variant="secondary"
                                        className="px-2 py-1 text-xs bg-[#3382B8] text-white"
                                    >
                                        {abreviarCarrera(getCarreraNombre(idCarrera))}
                                    </Badge>
                                ))
                            ) : (
                                <div className="text-center py-2 text-gray-500 text-sm border border-dashed border-gray-300 rounded-md w-full">
                                    No se requiere carrera específica
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                

                {/* Habilidades Técnicas - Versión solo lectura */}
                <div className="space-y-2">
                    <FormLabel>Habilidades Técnicas</FormLabel>
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-1 min-h-8">
                            {habilidadesTecnicas.length > 0 ? (
                                habilidadesTecnicas.map((habilidad) => (
                                    <Badge
                                        key={habilidad.idHabilidad}
                                        variant="secondary"
                                        className="px-2 py-1 text-xs bg-[#F1D057] text-gray-800"
                                    >
                                        {habilidad.nombre}
                                    </Badge>
                                ))
                            ) : (
                                <div className="text-center py-2 text-gray-500 text-sm border border-dashed border-gray-300 rounded-md w-full">
                                    No se requiere habilidades técnicas
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Habilidades Blandas - Versión solo lectura */}
                <div className="space-y-2">
                    <FormLabel>Habilidades Blandas</FormLabel>
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-1 min-h-8">
                            {habilidadesBlandas.length > 0 ? (
                                habilidadesBlandas.map((habilidad) => (
                                    <Badge
                                        key={habilidad.idHabilidad}
                                        variant="secondary"
                                        className="px-2 py-1 text-xs bg-[#9BCDD3] text-white"
                                    >
                                        {habilidad.nombre}
                                    </Badge>
                                ))
                            ) : (
                                <div className="text-center py-2 text-gray-500 text-sm border border-dashed border-gray-300 rounded-md w-full">
                                    No se requiere habilidades blandas
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Idiomas Requeridos - Versión solo lectura */}
                <div className="space-y-2">
                    <FormLabel>Idiomas Requeridos</FormLabel>
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-1 min-h-8">
                            {idiomas.length > 0 ? (
                                idiomas.map((idioma) => (
                                    <Badge
                                        key={idioma.idIdioma}
                                        variant="secondary"
                                        className="px-2 py-1 text-xs bg-[#3382B8] text-white"
                                    >
                                        {idioma.nombre} ({idioma.nivel})
                                    </Badge>
                                ))
                            ) : (
                                <div className="text-center py-2 text-gray-500 text-sm border border-dashed border-gray-300 rounded-md w-full">
                                    No se requiere idiomas
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Estado - Solo una vez */}
            <div className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <FormLabel className="text-base">
                        Estado del Proyecto
                    </FormLabel>
                    <FormDescription>
                        El proyecto está {proyecto.estado ? 'activo' : 'inactivo'}
                    </FormDescription>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${proyecto.estado
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                    }`}>
                    {proyecto.estado ? 'Activo' : 'Inactivo'}
                </div>
            </div>
        </div>
    )
}

function ProyectoForm({
    onSuccess,
    onCancel,
    proyectoEditar,
    modo
}: ProyectoFormProps) {
    const [instituciones, setInstituciones] = useState<Institucion[]>([])
    const [modalidades, setModalidades] = useState<Modalidad[]>([])
    const [carreras, setCarreras] = useState<Carrera[]>([])
    const [habilidadesTecnicas, setHabilidadesTecnicas] = useState<Habilidad[]>([])
    const [habilidadesBlandas, setHabilidadesBlandas] = useState<Habilidad[]>([])
    const [idiomas, setIdiomas] = useState<Idioma[]>([])
    const [nivelesIdioma, setNivelesIdioma] = useState<NivelIdioma[]>([])
    const [isLoadingCatalogos, setIsLoadingCatalogos] = useState(true)

    // Estados para los selects
    const [carreraSeleccionada, setCarreraSeleccionada] = useState<string>("")
    const [idiomaSeleccionado, setIdiomaSeleccionado] = useState<string>("")
    const [nivelSeleccionado, setNivelSeleccionado] = useState<string>("")

    const isVistaMode = modo === 'vista'

    const form = useForm<ProyectoFormData>({
        resolver: zodResolver(proyectoSchema as any),
        defaultValues: {
            nombre: "",
            descripcion: "",
            idInstitucion: "",
            capacidad: 0,
            horasServicio: 0,
            fechaInicio: "",
            fechaFin: "",
            fechaAplicacion: "",
            idModalidad: "",
            estado: true,
            carreras: [],
            habilidades: [],
            idiomas: []
        }
    })

    const { isSubmitting } = form.formState
    const fechaAplicacion = form.watch('fechaAplicacion')
    const fechaInicio = form.watch('fechaInicio')

    // Cargar catálogos al montar el componente
    useEffect(() => {
        const cargarCatalogos = async () => {
            try {
                setIsLoadingCatalogos(true)

                const [
                    institucionesRes,
                    modalidadesRes,
                    carrerasRes,
                    habilidadesRes,
                    idiomasRes,
                    nivelesIdiomaRes
                ] = await Promise.all([
                    fetch('http://localhost:3000/api/instituciones', { credentials: 'include' }),
                    fetch('http://localhost:3000/api/proyectos/modalidades', { credentials: 'include' }),
                    fetch('http://localhost:3000/api/proyectos/catalogos/carreras', { credentials: 'include' }),
                    fetch('http://localhost:3000/api/proyectos/catalogos/habilidades', { credentials: 'include' }),
                    fetch('http://localhost:3000/api/proyectos/catalogos/idiomas', { credentials: 'include' }),
                    fetch('http://localhost:3000/api/proyectos/catalogos/niveles-idioma', { credentials: 'include' })
                ])

                if (institucionesRes.ok) {
                    const institucionesData = await institucionesRes.json()
                    setInstituciones(institucionesData.data || institucionesData)
                }

                if (modalidadesRes.ok) {
                    const modalidadesData = await modalidadesRes.json()
                    setModalidades(modalidadesData.data || modalidadesData)
                }

                if (carrerasRes.ok) {
                    const carrerasData = await carrerasRes.json()
                    setCarreras(carrerasData.data || carrerasData)
                }

                if (habilidadesRes.ok) {
                    const habilidadesData = await habilidadesRes.json()
                    const tecnicas = habilidadesData.data?.filter((h: Habilidad) => h.tipo === 'Técnica') || []
                    const blandas = habilidadesData.data?.filter((h: Habilidad) => h.tipo === 'Blanda') || []
                    setHabilidadesTecnicas(tecnicas)
                    setHabilidadesBlandas(blandas)
                }

                if (idiomasRes.ok) {
                    const idiomasData = await idiomasRes.json()
                    setIdiomas(idiomasData.data || idiomasData)
                }

                if (nivelesIdiomaRes.ok) {
                    const nivelesIdiomaData = await nivelesIdiomaRes.json()
                    setNivelesIdioma(nivelesIdiomaData.data || nivelesIdiomaData)
                }
            } catch (error) {
                console.error('Error cargando catálogos:', error)
            } finally {
                setIsLoadingCatalogos(false)
            }
        }

        cargarCatalogos()
    }, [])

    // Reset form cuando cambia el proyecto a editar
    useEffect(() => {
        if (isLoadingCatalogos) return;

        if ((modo === 'editar' || modo === 'vista') && proyectoEditar) {
            const cargarDatosProyecto = async () => {
                try {
                    const response = await fetch(`http://localhost:3000/api/proyectos/${proyectoEditar.idProyecto}`, {
                        credentials: 'include'
                    });

                    if (response.ok) {
                        const proyectoData = await response.json();
                        const proyectoCompleto = proyectoData.data;

                        form.reset({
                            nombre: proyectoCompleto.nombre || "",
                            descripcion: proyectoCompleto.descripcion || "",
                            idInstitucion: proyectoCompleto.idInstitucion?.toString() || "",
                            capacidad: proyectoCompleto.capacidad || 0,
                            horasServicio: proyectoCompleto.horasServicio || 0,
                            fechaInicio: proyectoCompleto.fechaInicio?.split('T')[0] || "",
                            fechaFin: proyectoCompleto.fechaFin?.split('T')[0] || "",
                            fechaAplicacion: proyectoCompleto.fechaAplicacion?.split('T')[0] || "",
                            idModalidad: proyectoCompleto.idModalidad?.toString() || "",
                            estado: proyectoCompleto.estado ?? true,
                            carreras: proyectoCompleto.carreras?.map((c: any) => c.idCarrera) || [],
                            habilidades: proyectoCompleto.habilidades?.map((h: any) => ({
                                idHabilidad: h.idHabilidad,
                                nombre: h.nombre,
                                tipo: h.tipo
                            })) || [],
                            idiomas: proyectoCompleto.idiomas?.map((i: any) => ({
                                idIdioma: i.idIdioma,
                                nombre: i.nombre,
                                idINivel: i.idINivel,
                                nivel: i.nombreNivel
                            })) || []
                        });
                    }
                } catch (error) {
                    console.error('Error cargando datos del proyecto:', error);
                }
            };

            cargarDatosProyecto();
        } else {
            form.reset({
                nombre: "",
                descripcion: "",
                idInstitucion: "",
                capacidad: 0,
                horasServicio: 0,
                fechaInicio: "",
                fechaFin: "",
                fechaAplicacion: "",
                idModalidad: "",
                estado: true,
                carreras: [],
                habilidades: [],
                idiomas: []
            })
        }
    }, [proyectoEditar, modo, form, isLoadingCatalogos])

    const onSubmit = async (data: ProyectoFormData) => {
        if (isVistaMode || !onSuccess) return;

        try {
            const url = modo === 'crear'
                ? 'http://localhost:3000/api/proyectos'
                : `http://localhost:3000/api/proyectos/${proyectoEditar?.idProyecto}`

            const method = modo === 'crear' ? 'POST' : 'PUT'

            const datosEnviar = modo === 'crear'
                ? { ...data, estado: true }
                : data

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(datosEnviar)
            })

            if (!response.ok) {
                throw new Error(`Error al ${modo === 'crear' ? 'crear' : 'actualizar'} proyecto`)
            }

            const resultado = await response.json()
            onSuccess(resultado.data || resultado)
            toast.success(`Proyecto ${modo === 'crear' ? 'creado' : 'actualizado'} correctamente`)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Error al crear el proyecto')
            console.error(`Error ${modo === 'crear' ? 'creando' : 'actualizando'} proyecto:`, error)
        }
    }

    const textoBoton = isSubmitting
        ? (modo === 'crear' ? "Guardando..." : "Actualizando...")
        : (modo === 'crear' ? "Guardar" : "Actualizar Proyecto")

    // Funciones para manejar las selecciones
    const agregarCarrera = () => {
        if (!carreraSeleccionada) return
        const currentCarreras = form.getValues('carreras') || []
        if (!currentCarreras.includes(parseInt(carreraSeleccionada))) {
            const newCarreras = [...currentCarreras, parseInt(carreraSeleccionada)]
            form.setValue('carreras', newCarreras)
        }
        setCarreraSeleccionada("")
    }

    const quitarCarrera = (idCarrera: number) => {
        const currentCarreras = form.getValues('carreras') || []
        const newCarreras = currentCarreras.filter(id => id !== idCarrera)
        form.setValue('carreras', newCarreras)
    }

    const agregarHabilidad = (habilidad: Habilidad) => {
        const currentHabilidades = form.getValues('habilidades') || []
        if (!currentHabilidades.some(h => h.idHabilidad === habilidad.idHabilidad)) {
            const newHabilidades = [...currentHabilidades, habilidad]
            form.setValue('habilidades', newHabilidades)
        }
    }

    const quitarHabilidad = (idHabilidad: number) => {
        const currentHabilidades = form.getValues('habilidades') || []
        const newHabilidades = currentHabilidades.filter(h => h.idHabilidad !== idHabilidad)
        form.setValue('habilidades', newHabilidades)
    }

    const agregarIdioma = () => {
        if (!idiomaSeleccionado || !nivelSeleccionado) return
        const currentIdiomas = form.getValues('idiomas') || []
        const idioma = idiomas.find(i => i.idIdioma.toString() === idiomaSeleccionado)
        const nivel = nivelesIdioma.find(n => n.idINivel.toString() === nivelSeleccionado)

        if (idioma && nivel && !currentIdiomas.some(i => i.idIdioma === idioma.idIdioma)) {
            const newIdiomas = [...currentIdiomas, {
                idIdioma: idioma.idIdioma,
                nombre: idioma.nombre,
                idINivel: nivel.idINivel,
                nivel: nivel.nombre
            }]
            form.setValue('idiomas', newIdiomas)
        }
        setIdiomaSeleccionado("")
        setNivelSeleccionado("")
    }

    const quitarIdioma = (idIdioma: number) => {
        const currentIdiomas = form.getValues('idiomas') || []
        const newIdiomas = currentIdiomas.filter(i => i.idIdioma !== idIdioma)
        form.setValue('idiomas', newIdiomas)
    }

    // Obtener nombres para mostrar
    const getCarreraNombre = (idCarrera: number) => {
        return carreras.find(c => c.idCarrera === idCarrera)?.nombre || ""
    }

    // Componente para mostrar mensaje cuando no hay selecciones
    const MensajeSinSeleccion = ({ tipo }: { tipo: string }) => (
        <div className="text-center py-4 text-gray-500 text-sm border border-dashed border-gray-300 rounded-md">
            Para este proyecto no se requiere {tipo} en específico
        </div>
    )

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6">
                {isVistaMode ? (
                    // MODO VISTA - Diseño completo con todos los campos
                    <VistaInformacion
                        proyecto={form.getValues()}
                        carreras={form.watch('carreras') || []}
                        habilidades={form.watch('habilidades') || []}
                        idiomas={form.watch('idiomas') || []}
                        getCarreraNombre={getCarreraNombre}
                        instituciones={instituciones}
                        modalidades={modalidades}
                    />
                ) : (
                    // MODO CREAR/EDITAR - Diseño en grid
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                            {/* Nombre del Proyecto */}
                            <FormField
                                control={form.control as any}
                                name="nombre"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre *</FormLabel>
                                        <FormControl>
                                            <span className="relative">
                                                <Input
                                                    {...field}
                                                    readOnly={isVistaMode}
                                                />
                                                <InputBorder />
                                            </span>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Descripción */}
                            <FormField
                                control={form.control as any}
                                name="descripcion"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col md:row-span-2">
                                        <FormLabel>Descripción</FormLabel>
                                        <FormControl>
                                            <span className="relative h-full">
                                                <Textarea
                                                    className="resize-none !h-full min-h-[120px]"
                                                    {...field}
                                                    readOnly={isVistaMode}
                                                />
                                                <InputBorder />
                                            </span>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Institución */}
                            <FormField
                                control={form.control as any}
                                name="idInstitucion"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Institución *</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            disabled={isLoadingCatalogos || isVistaMode}
                                        >
                                            <FormControl>
                                                <span className="relative">
                                                    <SelectTrigger className="w-full overflow-hidden">
                                                        <SelectValue placeholder={
                                                            isLoadingCatalogos
                                                                ? "Cargando..."
                                                                : "Selecciona una institución"
                                                        } />
                                                    </SelectTrigger>
                                                    <InputBorder />
                                                </span>
                                            </FormControl>
                                            <SelectContent>
                                                {instituciones.map((inst) => (
                                                    <SelectItem
                                                        key={inst.idInstitucion}
                                                        value={inst.idInstitucion.toString()}
                                                    >
                                                        {inst.nombre}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Capacidad */}
                            <FormField
                                control={form.control as any}
                                name="capacidad"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Capacidad *</FormLabel>
                                        <FormControl>
                                            <span className="relative">
                                                <Input
                                                    type="number"
                                                    {...field}
                                                    readOnly={isVistaMode}
                                                />
                                                <InputBorder />
                                            </span>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Horas */}
                            <FormField
                                control={form.control as any}
                                name="horasServicio"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Horas *</FormLabel>
                                        <FormControl>
                                            <span className="relative">
                                                <Input
                                                    type="number"
                                                    {...field}
                                                    readOnly={isVistaMode}
                                                />
                                                <InputBorder />
                                            </span>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Fecha de Aplicación */}
                            <FormField
                                control={form.control as any}
                                name="fechaAplicacion"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Fecha de Aplicación</FormLabel>
                                        <FormControl>
                                            <span className="relative">
                                                <Input
                                                    type="date"
                                                    {...field}
                                                    readOnly={isVistaMode}
                                                    min={getTomorrowDate()}
                                                />
                                                <InputBorder />
                                            </span>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Fecha de Inicio */}
                            <FormField
                                control={form.control as any}
                                name="fechaInicio"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Fecha de Inicio</FormLabel>
                                        <FormControl>
                                            <span className="relative">
                                                <Input
                                                    type="date"
                                                    {...field}
                                                    readOnly={isVistaMode}
                                                    disabled={!fechaAplicacion}
                                                    min={fechaAplicacion ? new Date(new Date(fechaAplicacion).getTime() + 86400000).toISOString().split('T')[0] : undefined}
                                                />
                                                <InputBorder />
                                            </span>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Fecha de Fin */}
                            <FormField
                                control={form.control as any}
                                name="fechaFin"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Fecha de Fin</FormLabel>
                                        <FormControl>
                                            <span className="relative">
                                                <Input
                                                    type="date"
                                                    {...field}
                                                    readOnly={isVistaMode}
                                                    disabled={!fechaInicio}
                                                    min={fechaInicio || undefined}
                                                />
                                                <InputBorder />
                                            </span>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Modalidad */}
                            <FormField
                                control={form.control as any}
                                name="idModalidad"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Modalidad</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            disabled={isLoadingCatalogos || isVistaMode}
                                        >
                                            <FormControl>
                                                <span className="relative">
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={
                                                            isLoadingCatalogos
                                                                ? "Cargando..."
                                                                : "Selecciona modalidad"
                                                        } />
                                                    </SelectTrigger>
                                                    <InputBorder />
                                                </span>
                                            </FormControl>
                                            <SelectContent>
                                                {modalidades.map((mod) => (
                                                    <SelectItem
                                                        key={mod.idModalidad}
                                                        value={mod.idModalidad.toString()}
                                                    >
                                                        {mod.nombre}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Carreras Relacionadas */}
                            <FormItem>
                                <FormLabel>Carreras Relacionadas</FormLabel>
                                <div className="space-y-2">
                                    <div className="flex gap-2">
                                        <Select
                                            value={carreraSeleccionada}
                                            onValueChange={setCarreraSeleccionada}
                                            disabled={isLoadingCatalogos}
                                        >
                                            <FormControl>
                                                <span className="relative flex-1">
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecciona carreras" />
                                                    </SelectTrigger>
                                                    <InputBorder />
                                                </span>
                                            </FormControl>
                                            <SelectContent>
                                                {carreras
                                                    .filter(c => !form.watch('carreras')?.includes(c.idCarrera))
                                                    .map((carrera) => (
                                                        <SelectItem
                                                            key={carrera.idCarrera}
                                                            value={carrera.idCarrera.toString()}
                                                        >
                                                            {abreviarCarrera(carrera.nombre)}
                                                        </SelectItem>
                                                    ))}
                                            </SelectContent>
                                        </Select>
                                        <Button
                                            type="button"
                                            size="icon"
                                            onClick={agregarCarrera}
                                            disabled={!carreraSeleccionada}
                                            className="bg-[#3382B8] hover:bg-[#4193CB] text-white"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="flex flex-wrap gap-1 min-h-8">
                                        {form.watch('carreras')?.length > 0 ? (
                                            form.watch('carreras')?.map((idCarrera) => (
                                                <Badge key={idCarrera} variant="secondary" className="px-2 py-1 text-xs bg-[#3382B8] text-white hover:bg-[#4193CB]">
                                                    {abreviarCarrera(getCarreraNombre(idCarrera))}
                                                    <button
                                                        type="button"
                                                        onClick={() => quitarCarrera(idCarrera)}
                                                        className="ml-1 hover:text-red-500"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            ))
                                        ) : (
                                            <MensajeSinSeleccion tipo="una carrera" />
                                        )}
                                    </div>
                                </div>
                            </FormItem>

                            {/* Habilidades Técnicas */}
                            <FormItem>
                                <FormLabel>Habilidades Técnicas</FormLabel>
                                <div className="space-y-2">
                                    <HabilidadesAutocomplete
                                        habilidades={habilidadesTecnicas}
                                        tipo="Técnica"
                                        onAgregarHabilidad={agregarHabilidad}
                                        habilidadesSeleccionadas={form.watch('habilidades') || []}
                                        disabled={isLoadingCatalogos}
                                    />
                                    <div className="flex flex-wrap gap-1 min-h-8">
                                        {form.watch('habilidades')?.filter(h => h.tipo === 'Técnica').length > 0 ? (
                                            form.watch('habilidades')
                                                ?.filter(h => h.tipo === 'Técnica')
                                                .map((habilidad) => (
                                                    <Badge key={habilidad.idHabilidad} variant="secondary" className="px-2 py-1 text-xs bg-[#F1D057] text-gray-800 hover:bg-[#EACA54]">
                                                        {habilidad.nombre}
                                                        <button
                                                            type="button"
                                                            onClick={() => quitarHabilidad(habilidad.idHabilidad)}
                                                            className="ml-1 hover:text-red-500"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </Badge>
                                                ))
                                        ) : (
                                            <MensajeSinSeleccion tipo="habilidades técnicas" />
                                        )}
                                    </div>
                                </div>
                            </FormItem>

                            {/* Habilidades Blandas */}
                            <FormItem>
                                <FormLabel>Habilidades Blandas</FormLabel>
                                <div className="space-y-2">
                                    <HabilidadesAutocomplete
                                        habilidades={habilidadesBlandas}
                                        tipo="Blanda"
                                        onAgregarHabilidad={agregarHabilidad}
                                        habilidadesSeleccionadas={form.watch('habilidades') || []}
                                        disabled={isLoadingCatalogos}
                                    />
                                    <div className="flex flex-wrap gap-1 min-h-8">
                                        {form.watch('habilidades')?.filter(h => h.tipo === 'Blanda').length > 0 ? (
                                            form.watch('habilidades')
                                                ?.filter(h => h.tipo === 'Blanda')
                                                .map((habilidad) => (
                                                    <Badge key={habilidad.idHabilidad} variant="secondary" className="px-2 py-1 text-xs bg-[#9BCDD3] text-white hover:bg-[#B4D7DB]">
                                                        {habilidad.nombre}
                                                        <button
                                                            type="button"
                                                            onClick={() => quitarHabilidad(habilidad.idHabilidad)}
                                                            className="ml-1 hover:text-red-500"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </Badge>
                                                ))
                                        ) : (
                                            <MensajeSinSeleccion tipo="habilidades blandas" />
                                        )}
                                    </div>
                                </div>
                            </FormItem>

                            {/* Idiomas Requeridos */}
                            <FormItem>
                                <FormLabel>Idiomas Requeridos</FormLabel>
                                <div className="space-y-2">
                                    <div className="flex gap-2">
                                        <Select
                                            value={idiomaSeleccionado}
                                            onValueChange={setIdiomaSeleccionado}
                                            disabled={isLoadingCatalogos}
                                        >
                                            <FormControl>
                                                <span className="relative flex-1">
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecciona idioma" />
                                                    </SelectTrigger>
                                                    <InputBorder />
                                                </span>
                                            </FormControl>
                                            <SelectContent>
                                                {idiomas
                                                    .filter(i => !form.watch('idiomas')?.some(idi => idi.idIdioma === i.idIdioma))
                                                    .map((idioma) => (
                                                        <SelectItem
                                                            key={idioma.idIdioma}
                                                            value={idioma.idIdioma.toString()}
                                                        >
                                                            {idioma.nombre}
                                                        </SelectItem>
                                                    ))}
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={nivelSeleccionado}
                                            onValueChange={setNivelSeleccionado}
                                            disabled={!idiomaSeleccionado}
                                        >
                                            <FormControl>
                                                <span className="relative flex-1">
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Nivel" />
                                                    </SelectTrigger>
                                                    <InputBorder />
                                                </span>
                                            </FormControl>
                                            <SelectContent>
                                                {nivelesIdioma.map((nivel) => (
                                                    <SelectItem
                                                        key={nivel.idINivel}
                                                        value={nivel.idINivel.toString()}
                                                    >
                                                        {nivel.nombre}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Button
                                            type="button"
                                            size="icon"
                                            onClick={agregarIdioma}
                                            disabled={!idiomaSeleccionado || !nivelSeleccionado}
                                            className="bg-[#3382B8] hover:bg-[#4193CB] text-white"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="flex flex-wrap gap-1 min-h-8">
                                        {form.watch('idiomas')?.length > 0 ? (
                                            form.watch('idiomas')?.map((idioma) => (
                                                <Badge key={idioma.idIdioma} variant="secondary" className="px-2 py-1 text-xs bg-[#3382B8] text-white hover:bg-[#4193CB]">
                                                    {idioma.nombre} ({idioma.nivel})
                                                    <button
                                                        type="button"
                                                        onClick={() => quitarIdioma(idioma.idIdioma)}
                                                        className="ml-1 hover:text-red-500"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            ))
                                        ) : (
                                            <MensajeSinSeleccion tipo="idiomas" />
                                        )}
                                    </div>
                                </div>
                            </FormItem>
                        </div>

                        {/* Estado - Solo en modo editar */}
                        {modo === 'editar' && (
                            <FormField
                                control={form.control as any}
                                name="estado"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-base">
                                                Estado del Proyecto
                                            </FormLabel>
                                            <FormDescription>
                                                Activa o desactiva el proyecto en el sistema
                                            </FormDescription>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        )}
                    </>
                )}

                <div className="flex justify-end space-x-2 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={isSubmitting}
                    >
                        {isVistaMode ? 'Cerrar' : 'Cancelar'}
                    </Button>
                    {!isVistaMode && (
                        <Button type="submit" variant="secondary" disabled={isSubmitting || isLoadingCatalogos}>
                            {textoBoton}
                        </Button>
                    )}
                </div>
            </form>
        </Form >
    )
}