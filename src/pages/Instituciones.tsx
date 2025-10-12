import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowsUpDownIcon, PencilIcon, TrashIcon, EyeIcon } from "@heroicons/react/24/solid"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import toast from "react-hot-toast"

type Institucion = {
    idInstitucion?: number
    nombre: string
    nombreContacto: string
    emailContacto: string
    telefonoContacto: string
    estado: boolean
    departamento?: string
    municipio?: string
    idDepartamento?: number
    idMunicipio?: number
}

export default function InstitucionesPage() {
    const [instituciones, setInstituciones] = useState<Institucion[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [institucionEditando, setInstitucionEditando] = useState<Institucion | null>(null);
    const [institucionEliminar, setInstitucionEliminar] = useState<Institucion | null>(null);
    const [modo, setModo] = useState<'crear' | 'editar' | 'vista'>('crear');

    const columnas: ColumnDef<Institucion>[] = [
        {
            accessorKey: "idInstitucion",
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
                return <div className="font-medium text-center">{row.getValue("idInstitucion")}</div>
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
            accessorKey: "nombreContacto",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Contacto
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
        },
        {
            accessorKey: "emailContacto",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Email
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
        },
        {
            accessorKey: "telefonoContacto",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Teléfono
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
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
                const institucion = row.original

                return (
                    <div className="flex items-center space-x-1 justify-center">
                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleVistaClick(institucion)}
                        >
                            <EyeIcon className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEditarClick(institucion)}
                        >
                            <PencilIcon className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEliminarClick(institucion)}
                        >
                            <TrashIcon className="h-4 w-4" />
                        </Button>
                    </div>
                )
            },
        },
    ]

    const fetchInstituciones = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('http://localhost:3000/api/instituciones', {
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
            setInstituciones(result.data || result)
        } catch (error) {
            console.error('Error obteniendo instituciones:', error)
            setInstituciones([])
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchInstituciones();
    }, [])

    // Abrir modal para crear
    const handleAgregarClick = () => {
        setInstitucionEditando(null);
        setModo('crear');
        setIsModalOpen(true);
    }

    // Abrir modal para editar
    const handleEditarClick = (institucion: Institucion) => {
        setInstitucionEditando(institucion);
        setModo('editar');
        setIsModalOpen(true);
    }

    const handleVistaClick = (institucion: Institucion) => {
        setInstitucionEditando(institucion);
        setModo('vista');
        setIsModalOpen(true);
    }

    // Cuando se guarda (crear o editar)
    const handleSuccess = () => {
        setIsModalOpen(false);
        setInstitucionEditando(null);
        fetchInstituciones();
    }

    // Cuando se cancela
    const handleCancel = () => {
        setIsModalOpen(false);
        setInstitucionEditando(null);
    }

    const handleEliminarClick = (institucion: Institucion) => {
        setInstitucionEliminar(institucion);
        setIsDeleteModalOpen(true);
    }

    const confirmarEliminar = async () => {
        if (!institucionEliminar) return;

        try {
            const response = await fetch(`http://localhost:3000/api/instituciones/${institucionEliminar.idInstitucion}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            })

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`)
            }

            toast.success('Institución eliminada correctamente');
            setIsDeleteModalOpen(false);
            setInstitucionEliminar(null);
            fetchInstituciones();
        } catch (error) {
            console.error('Error eliminando institución:', error);
            toast.error(error instanceof Error ? error.message : 'Error al eliminar la institución');
        }
    }

    const cancelarEliminar = () => {
        setIsDeleteModalOpen(false);
        setInstitucionEliminar(null);
    }

    return (
        <div className="container mx-auto py-6">
            <h1 className="text-5xl font-bold text-muted-foreground text-center mb-6">
                Instituciones
            </h1>

            {isLoading ? (
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Cargando instituciones...</p>
                </div>
            ) : (
                <DataTable
                    columns={columnas}
                    data={instituciones}
                    onAgregar={handleAgregarClick}
                    searchPlaceholder="Buscar instituciones..."
                />
            )}

            {/* Modal único para crear y editar */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="!max-w-4xl max-h-[90vh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle className="text-3xl text-muted-foreground font-bold">
                            {modo === 'crear' ? 'Crear' : modo === 'editar' ? 'Editar' : 'Ver información'} Institución
                        </DialogTitle>
                    </DialogHeader>
                    <InstitucionForm
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                        institucionEditar={institucionEditando}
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
                    <div className="py-1">
                        <p className="text-center text-gray-700 mb-0">
                            ¿Estás seguro que quieres eliminar la institución?
                        </p>
                        <p className="text-center text-gray-600 text-sm ">
                            <strong>{institucionEliminar?.nombre}</strong>
                        </p>
                    </div>
                    <div className="flex justify-center space-x-4 pt-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={cancelarEliminar}
                            className="bg-[#F1D057] text-white hover:bg-[#EACA54]"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmarEliminar}
                            className="bg-[#3382B8] hover:bg-[#4193CB] text-white"
                        >
                            Eliminar
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

/*----------------------Formulario de Instituciones--------------------------*/

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import InputBorder from "@/components/ui/input-border"
import { z } from 'zod'

const institucionSchema = z.object({
    nombre: z.string().min(1, 'El nombre es requerido').max(200, 'El nombre no puede tener más de 200 caracteres'),
    nombreContacto: z.string().max(100, 'El nombre de contacto no puede tener más de 100 caracteres').optional(),
    emailContacto: z.string().email('Email inválido').optional().or(z.literal('')),
    telefonoContacto: z.string().max(20, 'El teléfono no puede tener más de 20 caracteres').optional(),
    idDepartamento: z.string().optional(),
    idMunicipio: z.string().optional(),
    estado: z.boolean().default(true)
})

type InstitucionFormData = z.infer<typeof institucionSchema>

interface InstitucionFormProps {
    onSuccess?: (institucion: Institucion) => void
    onCancel: () => void
    institucionEditar?: Institucion | null
    modo: 'crear' | 'editar' | 'vista'
}

interface Departamento {
    idDepartamento: number
    nombre: string
}

interface Municipio {
    idMunicipio: number
    nombre: string
    idDepartamento: number
}

function InstitucionForm({
    onSuccess,
    onCancel,
    institucionEditar,
    modo
}: InstitucionFormProps) {
    const [departamentos, setDepartamentos] = useState<Departamento[]>([])
    const [municipios, setMunicipios] = useState<Municipio[]>([])
    const [isLoadingCatalogos, setIsLoadingCatalogos] = useState(true)

    const isVistaMode = modo === 'vista'

    const form = useForm<InstitucionFormData>({
        resolver: zodResolver(institucionSchema as any),
        defaultValues: {
            nombre: "",
            nombreContacto: "",
            emailContacto: "",
            telefonoContacto: "",
            idDepartamento: "",
            idMunicipio: "",
            estado: true
        }
    })

    const { isSubmitting } = form.formState
    const departamentoSeleccionado = form.watch('idDepartamento')

    // Cargar catálogos al montar el componente
    useEffect(() => {
        const cargarCatalogos = async () => {
            try {
                setIsLoadingCatalogos(true)

                // Cargar departamentos
                const departamentosRes = await fetch('http://localhost:3000/api/departamentos', {
                    credentials: 'include'
                })

                if (departamentosRes.ok) {
                    const departamentosData = await departamentosRes.json()
                    setDepartamentos(departamentosData.data || departamentosData)
                }
            } catch (error) {
                console.error('Error cargando catálogos:', error)
            } finally {
                setIsLoadingCatalogos(false)
            }
        }

        cargarCatalogos()
    }, [])

    // Cargar municipios cuando se selecciona un departamento
    useEffect(() => {
        const cargarMunicipios = async () => {
            if (!departamentoSeleccionado) {
                setMunicipios([])
                return
            }

            try {
                const municipiosRes = await fetch(`http://localhost:3000/api/municipios/departamento/${departamentoSeleccionado}`, {
                    credentials: 'include'
                })

                if (municipiosRes.ok) {
                    const municipiosData = await municipiosRes.json()
                    setMunicipios(municipiosData.data || municipiosData)
                }
            } catch (error) {
                console.error('Error cargando municipios:', error)
            }
        }

        cargarMunicipios()
    }, [departamentoSeleccionado])

    // Reset form cuando cambia la institución a editar
    // Reset form cuando cambia la institución a editar
    useEffect(() => {
        if (isLoadingCatalogos) return;

        if ((modo === 'editar' || modo === 'vista') && institucionEditar) {
            console.log('🔄 Cargando datos para edición/vista:', institucionEditar);

            // Primero cargar los datos básicos
            form.reset({
                nombre: institucionEditar.nombre || "",
                nombreContacto: institucionEditar.nombreContacto || "",
                emailContacto: institucionEditar.emailContacto || "",
                telefonoContacto: institucionEditar.telefonoContacto || "",
                idDepartamento: institucionEditar.idDepartamento?.toString() || "",
                idMunicipio: institucionEditar.idMunicipio?.toString() || "",
                estado: institucionEditar.estado ?? true
            });

            // Si hay departamento, cargar los municipios correspondientes
            if (institucionEditar.idDepartamento) {
                console.log('📍 Cargando municipios para departamento:', institucionEditar.idDepartamento);

                const cargarMunicipiosParaEdicion = async () => {
                    try {
                        const municipiosRes = await fetch(`http://localhost:3000/api/municipios/departamento/${institucionEditar.idDepartamento}`, {
                            credentials: 'include'
                        });

                        if (municipiosRes.ok) {
                            const municipiosData = await municipiosRes.json();
                            console.log('📍 Municipios cargados:', municipiosData.data);
                            setMunicipios(municipiosData.data || municipiosData);

                            // Forzar una actualización del formulario después de cargar los municipios
                            setTimeout(() => {
                                form.setValue('idMunicipio', institucionEditar.idMunicipio?.toString() || "");
                            }, 100);
                        }
                    } catch (error) {
                        console.error('Error cargando municipios para edición:', error);
                    }
                };

                cargarMunicipiosParaEdicion();
            } else {
                // Si no hay departamento, limpiar municipios
                setMunicipios([]);
            }
        } else {
            form.reset({
                nombre: "",
                nombreContacto: "",
                emailContacto: "",
                telefonoContacto: "",
                idDepartamento: "",
                idMunicipio: "",
                estado: true
            });
            setMunicipios([]);
        }
    }, [institucionEditar, modo, form, isLoadingCatalogos]);

    const onSubmit = async (data: InstitucionFormData) => {
        if (isVistaMode || !onSuccess) return;

        // DEBUG DETALLADO
        console.log('🔍 === DEBUG INFORMACIÓN DEL FORMULARIO ===');
        console.log('Modo:', modo);
        console.log('Institución editando:', institucionEditar);
        console.log('Datos del formulario COMPLETOS:', data);
        console.log('idDepartamento:', data.idDepartamento, 'Tipo:', typeof data.idDepartamento);
        console.log('idMunicipio:', data.idMunicipio, 'Tipo:', typeof data.idMunicipio);
        console.log('estado:', data.estado, 'Tipo:', typeof data.estado);
        console.log('=== FIN DEBUG ===');

        try {
            const url = modo === 'crear'
                ? 'http://localhost:3000/api/instituciones'
                : `http://localhost:3000/api/instituciones/${institucionEditar?.idInstitucion}`

            const method = modo === 'crear' ? 'POST' : 'PUT'

            console.log('📤 Enviando a:', url, 'Método:', method);

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(data)
            })

            console.log('📥 Respuesta del servidor - Status:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Error del servidor - Texto:', errorText);
                let errorData;
                try {
                    errorData = JSON.parse(errorText);
                } catch {
                    errorData = { message: errorText };
                }
                console.error('❌ Error del servidor - JSON:', errorData);
                throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`)
            }

            const resultado = await response.json();
            console.log('✅ Respuesta exitosa:', resultado);

            onSuccess(resultado.data || resultado)
            toast.success(`Institución ${modo === 'crear' ? 'creada' : 'actualizada'} correctamente`)
        } catch (error) {
            console.error('💥 Error completo:', error);
            toast.error(error instanceof Error ? error.message : 'Error al crear la institución');
        }
    }

    const textoBoton = isSubmitting
        ? (modo === 'crear' ? "Guardando..." : "Actualizando...")
        : (modo === 'crear' ? "Guardar" : "Actualizar Institución")

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* Nombre de la Institución */}
                    <FormField
                        control={form.control as any}
                        name="nombre"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre </FormLabel>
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

                    {/* Nombre de Contacto */}
                    <FormField
                        control={form.control as any}
                        name="nombreContacto"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre de Contacto</FormLabel>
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

                    {/* Email de Contacto */}
                    <FormField
                        control={form.control as any}
                        name="emailContacto"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email de Contacto</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            type="email"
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

                    {/* Teléfono de Contacto */}
                    <FormField
                        control={form.control as any}
                        name="telefonoContacto"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Teléfono de Contacto</FormLabel>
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

                    {/* Departamento */}
                    <FormField
                        control={form.control as any}
                        name="idDepartamento"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Departamento</FormLabel>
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
                                                        : "Selecciona un departamento"
                                                } />
                                            </SelectTrigger>
                                            <InputBorder />
                                        </span>
                                    </FormControl>
                                    <SelectContent>
                                        {departamentos.map((depto) => (
                                            <SelectItem
                                                key={depto.idDepartamento}
                                                value={depto.idDepartamento.toString()}
                                            >
                                                {depto.nombre}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Municipio */}
                    <FormField
                        control={form.control as any}
                        name="idMunicipio"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Municipio</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    disabled={!departamentoSeleccionado || isLoadingCatalogos || isVistaMode}
                                >
                                    <FormControl>
                                        <span className="relative">
                                            <SelectTrigger>
                                                <SelectValue placeholder={
                                                    !departamentoSeleccionado
                                                        ? "Primero selecciona un departamento"
                                                        : "Selecciona un municipio"
                                                } />
                                            </SelectTrigger>
                                            <InputBorder />
                                        </span>
                                    </FormControl>
                                    <SelectContent>
                                        {municipios.map((mun) => (
                                            <SelectItem
                                                key={mun.idMunicipio}
                                                value={mun.idMunicipio.toString()}
                                            >
                                                {mun.nombre}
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
                                        Estado de la Institución
                                    </FormLabel>
                                    <FormDescription>
                                        {isVistaMode
                                            ? `La institución está ${field.value ? 'activa' : 'inactiva'}`
                                            : 'Activa o desactiva la institución en el sistema'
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
        </Form>
    )
}