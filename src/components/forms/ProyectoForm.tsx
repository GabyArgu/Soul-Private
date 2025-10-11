import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { proyectoSchema, type ProyectoFormData } from "./schemas/proyectoSchema"
import toast from "react-hot-toast"

interface Proyecto {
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

export function ProyectoForm({ 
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
        ? (modo === 'crear' ? "Creando..." : "Actualizando...") 
        : (modo === 'crear' ? "Crear Proyecto" : "Actualizar Proyecto")

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Nombre del Proyecto */}
                <FormField
                    control={form.control}
                    name="nombre"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nombre del Proyecto *</FormLabel>
                            <FormControl>
                                <Input 
                                    placeholder="Ingresa el nombre del proyecto" 
                                    {...field}
                                    readOnly={isVistaMode}
                                />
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
                        <FormItem>
                            <FormLabel>Descripción</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="Describe el proyecto..."
                                    className="resize-none"
                                    {...field}
                                    readOnly={isVistaMode}
                                />
                            </FormControl>
                            {!isVistaMode && (
                                <FormDescription>
                                    Opcional: Describe los objetivos y características del proyecto
                                </FormDescription>
                            )}
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Institución */}
                    <FormField
                        control={form.control}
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
                                        <SelectTrigger className="w-full overflow-hidden">
                                            <SelectValue placeholder={
                                                isLoadingCatalogos 
                                                    ? "Cargando..." 
                                                    : "Selecciona una institución"
                                            } />
                                        </SelectTrigger>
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

                    {/* Modalidad */}
                    <FormField
                        control={form.control}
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
                                        <SelectTrigger>
                                            <SelectValue placeholder={
                                                isLoadingCatalogos 
                                                    ? "Cargando..." 
                                                    : "Selecciona modalidad"
                                            } />
                                        </SelectTrigger>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Capacidad */}
                    <FormField
                        control={form.control}
                        name="capacidad"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Capacidad *</FormLabel>
                                <FormControl>
                                    <Input
                                        type="number"
                                        placeholder="Número de participantes"
                                        {...field}
                                        readOnly={isVistaMode}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Horas de Servicio */}
                    <FormField
                        control={form.control}
                        name="horasServicio"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Horas de Servicio *</FormLabel>
                                <FormControl>
                                    <Input
                                        type="number"
                                        placeholder="Total de horas"
                                        {...field}
                                        readOnly={isVistaMode}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Fecha de Inicio */}
                    <FormField
                        control={form.control}
                        name="fechaInicio"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fecha de Inicio</FormLabel>
                                <FormControl>
                                    <Input
                                        type="date"
                                        {...field}
                                        readOnly={isVistaMode}
                                    />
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
                            <FormItem>
                                <FormLabel>Fecha de Fin</FormLabel>
                                <FormControl>
                                    <Input
                                        type="date"
                                        {...field}
                                        readOnly={isVistaMode}
                                    />
                                </FormControl>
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
                                    readOnly={isVistaMode}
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
                        <Button type="submit" disabled={isSubmitting || isLoadingCatalogos}>
                            {textoBoton}
                        </Button>
                    )}
                </div>
            </form>
        </Form>
    )
}