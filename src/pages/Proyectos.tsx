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
                            {modo === 'crear' ? 'Crear' : modo === 'editar' ? 'Editar' : 'Ver información'} Proyecto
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
import toast from "react-hot-toast"
import InputBorder from "@/components/ui/input-border"
import { z } from 'zod'

// Función para obtener la fecha de hoy en formato YYYY-MM-DD
const getTomorrowDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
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
    estado: z.boolean().default(true)
}).refine((data) => {
    // Validación: fechaAplicacion debe ser mayor a la fecha actual
    if (data.fechaAplicacion) {
        return new Date(data.fechaAplicacion) >= new Date(getTomorrowDate());
    }
    return true;
}, {
    message: "La fecha de aplicación debe ser mayor a la fecha actual",
    path: ["fechaAplicacion"]
}).refine((data) => {
    // Validación: fechaInicio debe ser mayor a fechaAplicacion
    if (data.fechaAplicacion && data.fechaInicio) {
        return new Date(data.fechaInicio) > new Date(data.fechaAplicacion);
    }
    return true;
}, {
    message: "La fecha de inicio debe ser mayor a la fecha de aplicación",
    path: ["fechaInicio"]
}).refine((data) => {
    // Validación: fechaFin debe ser mayor o igual a fechaInicio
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

function ProyectoForm({
    onSuccess,
    onCancel,
    proyectoEditar,
    modo
}: ProyectoFormProps) {
    const [instituciones, setInstituciones] = useState<Institucion[]>([])
    const [modalidades, setModalidades] = useState<Modalidad[]>([])
    const [isLoadingCatalogos, setIsLoadingCatalogos] = useState(true)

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
            estado: true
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

                const [institucionesRes, modalidadesRes] = await Promise.all([
                    fetch('http://localhost:3000/api/instituciones', {
                        credentials: 'include'
                    }),
                    fetch('http://localhost:3000/api/proyectos/modalidades', {
                        credentials: 'include'
                    })
                ])

                if (institucionesRes.ok) {
                    const institucionesData = await institucionesRes.json()
                    setInstituciones(institucionesData.data || institucionesData)
                }

                if (modalidadesRes.ok) {
                    const modalidadesData = await modalidadesRes.json()
                    setModalidades(modalidadesData.data || modalidadesData)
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
            form.reset({
                nombre: proyectoEditar.nombre || "",
                descripcion: proyectoEditar.descripcion || "",
                idInstitucion: proyectoEditar.idInstitucion?.toString() || "",
                capacidad: proyectoEditar.capacidad || 0,
                horasServicio: proyectoEditar.horasServicio || 0,
                fechaInicio: proyectoEditar.fechaInicio.split('T')[0] || "",
                fechaFin: proyectoEditar.fechaFin.split('T')[0] || "",
                fechaAplicacion: proyectoEditar.fechaAplicacion?.split('T')[0] || "",
                idModalidad: proyectoEditar.idModalidad?.toString() || "",
                estado: proyectoEditar.estado ?? true
            })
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
                estado: true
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

            // Para crear, forzamos el estado a true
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

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6">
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
                            <FormItem className="flex flex-col row-span-2">
                                <FormLabel>Descripción</FormLabel>
                                <FormControl>
                                    <span className="relative h-full">
                                        <Textarea
                                            className="resize-none !h-full"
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
                </div>

                {/* Estado */}
                {(modo === 'editar' || modo === 'vista') && (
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
                                        {isVistaMode
                                            ? `El proyecto está ${field.value ? 'activo' : 'inactivo'}`
                                            : 'Activa o desactiva el proyecto en el sistema'
                                        }
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        disabled={isVistaMode}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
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