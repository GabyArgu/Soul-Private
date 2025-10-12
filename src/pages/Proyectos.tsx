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
    idModalidad: string
    estado: boolean
}

export default function ProyectosPage() {
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [proyectoEditando, setProyectoEditando] = useState<Proyecto | null>(null);
    const [modo, setModo] = useState<'crear' | 'editar' | 'vista'>('crear');

    const columnas:ColumnDef<Proyecto>[] = [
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
                            className={estado ? "bg-secondary text-white" : "bg-red-500 text-gray-800 hover:bg-gray-100"}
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
            const response = await fetch('http://localhost:3000/api/proyectos', {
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

    const handleEliminarClick = async (proyecto: Proyecto) => {
        try {
            const response = await fetch(`http://localhost:3000/api/proyectos/${proyecto.idProyecto}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            })

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`)
            }

            //const result = await response.json()
            fetchProyectos(); // Recargar la lista
        } catch (error) {
            console.error('Error eliminando proyecto:', error)
        }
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

const proyectoSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido').max(200, 'El nombre no puede tener más de 200 caracteres'),
  descripcion: z.string().max(1000, 'La descripción no puede tener más de 1000 caracteres').optional(),
  idInstitucion: z.string().min(1, 'La institución es requerida'),
  capacidad: z.coerce.number().min(1, 'La capacidad debe ser mayor a 0'),
  horasServicio: z.coerce.number().min(1, 'Las horas de servicio deben ser mayor a 0'),
  fechaInicio: z.string().optional(),
  fechaFin: z.string().optional(),
  idModalidad: z.string().optional(),
  estado: z.boolean().default(true)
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
        resolver: zodResolver(proyectoSchema),
        defaultValues: {
            nombre: "",
            descripcion: "",
            idInstitucion: "",
            capacidad: 0,
            horasServicio: 0,
            fechaInicio: "",
            fechaFin: "",
            idModalidad: "",
            estado: true
        }
    })

    const { isSubmitting } = form.formState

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

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(data)
            })

            if (!response.ok) {
                throw new Error(`Error al ${modo === 'crear' ? 'crear' : 'actualizar'} proyecto`)
            }

            const resultado = await response.json()
            onSuccess(resultado.data || resultado)
            toast.success(`Proyecto ${modo === 'crear' ? 'creado' : 'actualizado'} correctamente`)
        } catch (error) {
            toast.error(error.message || 'Ha ocurrido un error')
            console.error(`Error ${modo === 'crear' ? 'creando' : 'actualizando'} proyecto:`, error)
        }
    }

    const textoBoton = isSubmitting
        ? (modo === 'crear' ? "Guardando..." : "Actualizando...")
        : (modo === 'crear' ? "Guardar" : "Actualizar Proyecto")

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Nombre del Proyecto */}
                    <FormField
                        control={form.control}
                        name="nombre"
                        render={({ field }) => (
                            <FormItem className="relative">
                                <FormLabel>Nombre *</FormLabel>
                                <FormControl>
                                    <>
                                        <Input
                                            {...field}
                                            readOnly={isVistaMode}
                                        />
                                        <InputBorder />
                                    </>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Descripción */}
                    <FormField
                        control={form.control}
                        name="descripcion"
                        render={({ field }) => (
                            <FormItem className="flex flex-col row-span-2 relative">
                                <FormLabel>Descripción</FormLabel>
                                <FormControl>
                                    <>
                                        <Textarea
                                            className="resize-none !h-full"
                                            {...field}
                                            readOnly={isVistaMode}
                                        />
                                        <InputBorder />
                                    </>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Institución */}
                    <FormField
                        control={form.control}
                        name="idInstitucion"
                        render={({ field }) => (
                            <FormItem className="relative">
                                <FormLabel>Institución *</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    disabled={isLoadingCatalogos || isVistaMode}
                                >
                                    <FormControl>
                                        <>
                                            <SelectTrigger className="w-full overflow-hidden">
                                                <SelectValue placeholder={
                                                    isLoadingCatalogos
                                                        ? "Cargando..."
                                                        : "Selecciona una institución"
                                                } />
                                            </SelectTrigger>
                                            <InputBorder />
                                        </>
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
                        control={form.control}
                        name="capacidad"
                        render={({ field }) => (
                            <FormItem className="relative">
                                <FormLabel>Capacidad *</FormLabel>
                                <FormControl>
                                    <>
                                        <Input
                                            type="number"
                                            {...field}
                                            readOnly={isVistaMode}
                                        />
                                        <InputBorder />
                                    </>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Horas */}
                    <FormField
                        control={form.control}
                        name="horasServicio"
                        render={({ field }) => (
                            <FormItem className="relative">
                                <FormLabel>Horas *</FormLabel>
                                <FormControl>
                                    <>
                                        <Input
                                            type="number"
                                            {...field}
                                            readOnly={isVistaMode}
                                        />
                                        <InputBorder />
                                    </>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Fecha de Inicio */}
                    <FormField
                        control={form.control}
                        name="fechaInicio"
                        render={({ field }) => (
                            <FormItem className="relative">
                                <FormLabel>Fecha de Inicio</FormLabel>
                                <FormControl>
                                    <>
                                        <Input
                                            type="date"
                                            {...field}
                                            readOnly={isVistaMode}
                                        />
                                        <InputBorder />
                                    </>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Fecha de Fin */}
                    <FormField
                        control={form.control}
                        name="fechaFin"
                        render={({ field }) => (
                            <FormItem className="relative">
                                <FormLabel>Fecha de Fin</FormLabel>
                                <FormControl>
                                    <>
                                        <Input
                                            type="date"
                                            {...field}
                                            readOnly={isVistaMode}
                                        />
                                        <InputBorder />
                                    </>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Modalidad */}
                    <FormField
                        control={form.control}
                        name="idModalidad"
                        render={({ field }) => (
                            <FormItem className="relative">
                                <FormLabel>Modalidad</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    disabled={isLoadingCatalogos || isVistaMode}
                                >
                                    <FormControl>
                                        <>
                                            <SelectTrigger>
                                                <SelectValue placeholder={
                                                    isLoadingCatalogos
                                                        ? "Cargando..."
                                                        : "Selecciona modalidad"
                                                } />
                                            </SelectTrigger>
                                            <InputBorder />
                                        </>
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
                <FormField
                    control={form.control}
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