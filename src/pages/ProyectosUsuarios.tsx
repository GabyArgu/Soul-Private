import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowsUpDownIcon, EyeIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/solid"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form"
import toast from "react-hot-toast"
import InputBorder from "@/components/ui/input-border"
import { useForm } from "react-hook-form"
import { z } from 'zod'
import { zodResolver } from "@hookform/resolvers/zod"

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
    institucion: string
    carreras: any[]
    habilidades: any[]
    idiomas: any[]
}

// Schema para validación (solo para estructura)
const proyectoSchema = z.object({
    nombre: z.string(),
    descripcion: z.string(),
    idInstitucion: z.string(),
    capacidad: z.number(),
    horasServicio: z.number(),
    fechaInicio: z.string(),
    fechaFin: z.string(),
    fechaAplicacion: z.string(),
    idModalidad: z.string(),
    estado: z.boolean()
})

type ProyectoFormData = z.infer<typeof proyectoSchema>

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

// Componente del formulario de vista
// En ProyectosUsuarios.tsx - REEMPLAZAR el componente ProyectoFormVista:

// Componente del formulario de vista
function ProyectoFormVista({ proyecto, onCancel }: { proyecto: Proyecto, onCancel: () => void }) {
    const [proyectoCompleto, setProyectoCompleto] = useState<Proyecto | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const cargarProyectoCompleto = async () => {
            try {
                setIsLoading(true);
                const response = await fetch(`http://localhost:3000/api/proyectos/${proyecto.idProyecto}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include'
                });

                if (response.ok) {
                    const result = await response.json();
                    setProyectoCompleto(result.data);
                }
            } catch (error) {
                console.error('Error cargando proyecto completo:', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (proyecto.idProyecto) {
            cargarProyectoCompleto();
        }
    }, [proyecto.idProyecto]);

    const form = useForm<ProyectoFormData>({
        resolver: zodResolver(proyectoSchema),
        defaultValues: {
            nombre: proyecto?.nombre || "",
            descripcion: proyecto?.descripcion || "",
            idInstitucion: proyecto?.idInstitucion || "",
            capacidad: proyecto?.capacidad || 0,
            horasServicio: proyecto?.horasServicio || 0,
            fechaInicio: proyecto?.fechaInicio?.split('T')[0] || "",
            fechaFin: proyecto?.fechaFin?.split('T')[0] || "",
            fechaAplicacion: proyecto?.fechaAplicacion?.split('T')[0] || "",
            idModalidad: proyecto?.idModalidad || "",
            estado: proyecto?.estado ?? true
        }
    });

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-8">
                <p className="text-muted-foreground">Cargando información del proyecto...</p>
            </div>
        );
    }

    if (!proyectoCompleto) {
        return (
            <div className="flex justify-center items-center py-8">
                <p className="text-red-500">Error al cargar la información del proyecto</p>
            </div>
        );
    }

    const habilidadesTecnicas = proyectoCompleto.habilidades?.filter((h: any) => h.tipo === 'Técnica') || [];
    const habilidadesBlandas = proyectoCompleto.habilidades?.filter((h: any) => h.tipo === 'Blanda') || [];

    return (
        <Form {...form}>
            <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    {/* Nombre del Proyecto */}
                    <FormField
                        control={form.control}
                        name="nombre"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            {...field}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Descripción */}
                    <FormField
                        control={form.control}
                        name="descripcion"
                        render={({ field }) => (
                            <FormItem className="flex flex-col md:row-span-2">
                                <FormLabel>Descripción</FormLabel>
                                <FormControl>
                                    <span className="relative h-full">
                                        <Textarea
                                            className="resize-none !h-full min-h-[150px] bg-gray-50"
                                            {...field}
                                            readOnly={true}
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Institución */}
                    <FormField
                        control={form.control}
                        name="idInstitucion"
                        render={() => (
                            <FormItem>
                                <FormLabel>Institución</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            value={proyecto.institucion}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Capacidad */}
                    <FormField
                        control={form.control}
                        name="capacidad"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Capacidad</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            type="number"
                                            {...field}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Horas */}
                    <FormField
                        control={form.control}
                        name="horasServicio"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Horas</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            type="number"
                                            {...field}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Fecha de Aplicación */}
                    <FormField
                        control={form.control}
                        name="fechaAplicacion"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fecha de Aplicación</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            type="date"
                                            {...field}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Fecha de Inicio */}
                    <FormField
                        control={form.control}
                        name="fechaInicio"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fecha de Inicio</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            type="date"
                                            {...field}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Fecha de Fin */}
                    <FormField
                        control={form.control}
                        name="fechaFin"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fecha de Fin</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            type="date"
                                            {...field}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Modalidad */}
                    <FormField
                        control={form.control}
                        name="idModalidad"
                        render={() => (
                            <FormItem>
                                <FormLabel>Modalidad</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            value={proyecto.idModalidad || "No especificada"}
                                            readOnly={true}
                                            className="bg-gray-50"
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    {/* Carreras Relacionadas - Versión solo lectura */}
                    <div className="space-y-2">
                        <FormLabel>Carreras Relacionadas</FormLabel>
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-1 min-h-8">
                                {proyectoCompleto.carreras?.length > 0 ? (
                                    proyectoCompleto.carreras.map((carrera: any) => (
                                        <Badge
                                            key={carrera.idCarrera}
                                            variant="secondary"
                                            className="px-2 py-1 text-xs bg-[#3382B8] text-white"
                                        >
                                            {abreviarCarrera(carrera.nombre)}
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
                                    habilidadesTecnicas.map((habilidad: any) => (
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
                                    habilidadesBlandas.map((habilidad: any) => (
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
                                {proyectoCompleto.idiomas?.length > 0 ? (
                                    proyectoCompleto.idiomas.map((idioma: any) => (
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
                                    El proyecto está {field.value ? 'activo' : 'inactivo'}
                                </FormDescription>
                            </div>
                            <FormControl>
                                <div className="flex items-center space-x-3">
                                    <Switch
                                        checked={field.value}
                                        disabled={true}
                                    />
                                    <Badge
                                        className={field.value ?
                                            "bg-secondary text-white" :
                                            "bg-[#9BCDD3] text-white"
                                        }
                                    >
                                        {field.value ? "Aprobado" : "Pendiente"}
                                    </Badge>
                                </div>
                            </FormControl>
                        </FormItem>
                    )}
                />

                <div className="flex justify-end space-x-2 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        className="bg-[#B4D7DB] border-[#B4D7DB] text-white hover:bg-[#9BCDD3] hover:border-[#9BCDD3]"
                    >
                        Cerrar
                    </Button>
                </div>
            </form>
        </Form>
    );
}

export default function ProyectosUsuariosPage() {
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [proyectoSeleccionado, setProyectoSeleccionado] = useState<Proyecto | null>(null);
    const [isAprobarModalOpen, setIsAprobarModalOpen] = useState(false);
    const [proyectoAprobar, setProyectoAprobar] = useState<Proyecto | null>(null);
    const [isRechazarModalOpen, setIsRechazarModalOpen] = useState(false);
    const [proyectoRechazar, setProyectoRechazar] = useState<Proyecto | null>(null);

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
                            className={estado ?
                                "bg-secondary text-white hover:bg-[#4193CB]" :
                                "bg-[#9BCDD3] text-white hover:bg-[#B4D7DB]"
                            }
                        >
                            {estado ? "Aprobado" : "Pendiente"}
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
                const estaAprobado = proyecto.estado

                return (
                    <div className="flex items-center space-x-1 justify-center">
                        {/* Botón Ver */}
                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleVistaClick(proyecto)}
                        >
                            <EyeIcon className="h-4 w-4" />
                        </Button>

                        {/* Botón Aprobar - Solo si está pendiente */}
                        {!estaAprobado && (
                            <Button
                                variant="warning"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleAprobarClick(proyecto)}
                            >
                                <CheckIcon className="h-4 w-4" />
                            </Button>
                        )}

                        {/* Botón Rechazar */}
                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleRechazarClick(proyecto)}
                        >
                            <XMarkIcon className="h-4 w-4" />
                        </Button>
                    </div>
                )
            },
        },
    ]

    const fetchProyectosUsuarios = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('http://localhost:3000/api/proyectos?tipo=usuarios', {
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
            console.error('Error obteniendo proyectos de usuario:', error)
            setProyectos([])
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchProyectosUsuarios();
    }, [])

    const handleVistaClick = (proyecto: Proyecto) => {
        setProyectoSeleccionado(proyecto);
        setIsModalOpen(true);
    }

    const handleAprobarClick = (proyecto: Proyecto) => {
        setProyectoAprobar(proyecto);
        setIsAprobarModalOpen(true);
    }

    const handleRechazarClick = (proyecto: Proyecto) => {
        setProyectoRechazar(proyecto);
        setIsRechazarModalOpen(true);
    }

    const confirmarAprobar = async () => {
        if (!proyectoAprobar) return;

        try {
            console.log('Aprobando proyecto ID:', proyectoAprobar.idProyecto);

            const response = await fetch(`http://localhost:3000/api/proyectos/${proyectoAprobar.idProyecto}/aprobar`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            })

            const result = await response.json();

            if (!response.ok) {
                console.error('Error del servidor:', result);
                throw new Error(result.message || `Error ${response.status}: ${response.statusText}`);
            }

            toast.success('Proyecto aprobado correctamente');
            setIsAprobarModalOpen(false);
            setProyectoAprobar(null);
            fetchProyectosUsuarios();
        } catch (error) {
            console.error('Error aprobando proyecto:', error);
            toast.error(error instanceof Error ? error.message : 'Error al aprobar proyecto');
        }
    }

    const confirmarRechazar = async () => {
        if (!proyectoRechazar) return;

        try {
            const response = await fetch(`http://localhost:3000/api/proyectos/${proyectoRechazar.idProyecto}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            })

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`)
            }

            toast.success('Proyecto rechazado');
            setIsRechazarModalOpen(false);
            setProyectoRechazar(null);
            fetchProyectosUsuarios();
        } catch (error) {
            console.error('Error rechazando proyecto:', error)
            toast.error('Error al rechazar proyecto');
        }
    }

    const handleCancel = () => {
        setIsModalOpen(false);
        setProyectoSeleccionado(null);
    }

    return (
        <div className="container mx-auto py-6">
            <h1 className="text-5xl font-bold text-muted-foreground text-center mb-6">
                Proyectos Usuarios
            </h1>

            {isLoading ? (
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Cargando proyectos de usuarios...</p>
                </div>
            ) : (
                <DataTable
                    columns={columnas}
                    data={proyectos}
                    searchPlaceholder="Buscar proyectos "
                    hideAgregar={true}
                />
            )}

            {/* Modal de vista - Con el mismo diseño bonito */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="!max-w-6xl max-h-[90vh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle className="text-3xl text-muted-foreground font-bold">
                            Ver información del Proyecto
                        </DialogTitle>
                    </DialogHeader>
                    {proyectoSeleccionado && (
                        <ProyectoFormVista
                            proyecto={proyectoSeleccionado}
                            onCancel={handleCancel}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Modal de confirmación para aprobar */}
            <Dialog open={isAprobarModalOpen} onOpenChange={setIsAprobarModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl text-muted-foreground font-bold text-center">
                            Confirmar Aprobación
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-1">
                        <p className="text-center text-gray-700 mb-2">
                            ¿Estás seguro que quieres aprobar este proyecto?
                        </p>
                        <p className="text-center text-gray-600 text-sm ">
                            <strong>{proyectoAprobar?.nombre}</strong>
                        </p>
                    </div>
                    <div className="flex justify-center space-x-4 pt-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsAprobarModalOpen(false)}
                            className="bg-[#B4D7DB] border-[#B4D7DB] text-white hover:bg-[#9BCDD3] hover:border-[#9BCDD3]"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={confirmarAprobar}
                        >
                            Aprobar
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Modal de confirmación para rechazar */}
            <Dialog open={isRechazarModalOpen} onOpenChange={setIsRechazarModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl text-muted-foreground font-bold text-center">
                            Confirmar Rechazo
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-1">
                        <p className="text-center text-gray-700 mb-2">
                            ¿Estás seguro que quieres rechazar y eliminar este proyecto?
                        </p>
                        <p className="text-center text-gray-600 text-sm">
                            <strong>{proyectoRechazar?.nombre}</strong>
                        </p>
                    </div>
                    <div className="flex justify-center space-x-4 pt-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsRechazarModalOpen(false)}
                            className="bg-[#B4D7DB] border-[#B4D7DB] text-white hover:bg-[#9BCDD3] hover:border-[#9BCDD3]"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={confirmarRechazar}
                        >
                            Rechazar
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}