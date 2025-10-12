import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowsUpDownIcon, PencilIcon, TrashIcon, EyeIcon } from "@heroicons/react/24/solid"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import toast from "react-hot-toast"

type Administrador = {
    idAdmin?: number
    nombreCompleto: string
    email: string
    telefono: string
    carnet: string
    idRol: number
    nombreRol?: string
    estado: boolean
    fechaCreacion?: string
    fechaActualizacion?: string
    passwordHash?: string
}

export default function AdministradoresPage() {
    const [administradores, setAdministradores] = useState<Administrador[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [administradorEditando, setAdministradorEditando] = useState<Administrador | null>(null);
    const [administradorEliminar, setAdministradorEliminar] = useState<Administrador | null>(null);
    const [modo, setModo] = useState<'crear' | 'editar' | 'vista'>('crear');
    const [currentUser, setCurrentUser] = useState<any>(null);

    // Obtener información del usuario actual
    useEffect(() => {
        const getCurrentUser = async () => {
            try {
                const response = await fetch('http://localhost:3000/api/auth/profile', {
                    credentials: 'include'
                });
                if (response.ok) {
                    const userData = await response.json();
                    setCurrentUser(userData.data);
                }
            } catch (error) {
                console.error('Error obteniendo usuario actual:', error);
            }
        };
        getCurrentUser();
    }, []);

    const columnas: ColumnDef<Administrador>[] = [
        {
            accessorKey: "idAdmin",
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
                return <div className="font-medium text-center">{row.getValue("idAdmin")}</div>
            },
        },
        {
            accessorKey: "nombreCompleto",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Nombre Completo
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                const administrador = row.original;
                const esUsuarioActual = currentUser && administrador.idAdmin === currentUser.idAdmin;

                return (
                    <div className="font-medium">
                        {administrador.nombreCompleto}
                        {esUsuarioActual && (
                            <Badge variant="outline" className="ml-2 text-xs">
                                Tú
                            </Badge>
                        )}
                    </div>
                )
            },
        },
        {
            accessorKey: "email",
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
            accessorKey: "carnet",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Carnet
                        <ArrowsUpDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
        },
        {
            accessorKey: "nombreRol",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Rol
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
                const administrador = row.original
                const esUsuarioActual = currentUser && administrador.idAdmin === currentUser.idAdmin;

                return (
                    <div className="flex items-center space-x-1 justify-center">
                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleVistaClick(administrador)}
                        >
                            <EyeIcon className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEditarClick(administrador)}
                            disabled={esUsuarioActual} // Deshabilitar edición del usuario actual
                        >
                            <PencilIcon className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="warning"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEliminarClick(administrador)}
                            disabled={esUsuarioActual} // Deshabilitar eliminación del usuario actual
                        >
                            <TrashIcon className="h-4 w-4" />
                        </Button>
                    </div>
                )
            },
        },
    ]

    const fetchAdministradores = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('http://localhost:3000/api/admin', {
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
            setAdministradores(result.data || result)
        } catch (error) {
            console.error('Error obteniendo administradores:', error)
            setAdministradores([])
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchAdministradores();
    }, [])

    // Abrir modal para crear
    const handleAgregarClick = () => {
        setAdministradorEditando(null);
        setModo('crear');
        setIsModalOpen(true);
    }

    // Abrir modal para editar
    const handleEditarClick = (administrador: Administrador) => {
        setAdministradorEditando(administrador);
        setModo('editar');
        setIsModalOpen(true);
    }

    const handleVistaClick = (administrador: Administrador) => {
        setAdministradorEditando(administrador);
        setModo('vista');
        setIsModalOpen(true);
    }

    // Cuando se guarda (crear o editar)
    const handleSuccess = () => {
        setIsModalOpen(false);
        setAdministradorEditando(null);
        fetchAdministradores();
    }

    // Cuando se cancela
    const handleCancel = () => {
        setIsModalOpen(false);
        setAdministradorEditando(null);
    }

    const handleEliminarClick = (administrador: Administrador) => {
        setAdministradorEliminar(administrador);
        setIsDeleteModalOpen(true);
    }

    const confirmarEliminar = async () => {
        if (!administradorEliminar) return;

        try {
            const response = await fetch(`http://localhost:3000/api/admin/${administradorEliminar.idAdmin}`, {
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

            toast.success('Administrador eliminado');
            setIsDeleteModalOpen(false);
            setAdministradorEliminar(null);
            fetchAdministradores();
        } catch (error) {
            console.error('Error eliminando administrador:', error);
            toast.error(error instanceof Error ? error.message : 'Error al eliminar el administrador');
        }
    }

    const cancelarEliminar = () => {
        setIsDeleteModalOpen(false);
        setAdministradorEliminar(null);
    }

    return (
        <div className="container mx-auto py-6">
            <h1 className="text-5xl font-bold text-muted-foreground text-center mb-6">
                Administradores
            </h1>

            {isLoading ? (
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Cargando administradores...</p>
                </div>
            ) : (
                <DataTable
                    columns={columnas}
                    data={administradores}
                    onAgregar={handleAgregarClick}
                    searchPlaceholder="Buscar administradores..."
                />
            )}

            {/* Modal único para crear y editar */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="!max-w-4xl max-h-[90vh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle className="text-3xl text-muted-foreground font-bold">
                            {modo === 'crear' ? 'Crear' : modo === 'editar' ? 'Editar' : 'Ver información'}
                        </DialogTitle>
                    </DialogHeader>
                    <AdministradorForm
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                        administradorEditar={administradorEditando}
                        modo={modo}
                        currentUser={currentUser}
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
                            ¿Estás seguro que quieres eliminar al administrador?
                        </p>
                        <p className="text-center text-gray-600 text-sm mb-2">
                            <strong>{administradorEliminar?.nombreCompleto}</strong>
                        </p>
                    </div>
                    <div className="flex justify-center space-x-4 pt-2">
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

/*----------------------Formulario de Administradores--------------------------*/

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import InputBorder from "@/components/ui/input-border"
import { z } from 'zod'

// Validaciones personalizadas
const telefonoRegex = /^\d{4}-\d{4}$/;
const carnetRegex = /^[A-Z]{2}\d{6}$/;

// Schema para creación (con contraseña)
const administradorCreateSchema = z.object({
    nombreCompleto: z.string().min(1, 'El nombre completo es requerido').max(200, 'El nombre no puede tener más de 200 caracteres'),
    email: z.string().email('Email inválido'),
    telefono: z.string()
        .regex(telefonoRegex, 'El teléfono debe tener el formato 0000-0000')
        .optional()
        .or(z.literal('')),
    carnet: z.string()
        .regex(carnetRegex, 'El carnet debe tener el formato AB123456 (2 letras + 6 números)')
        .optional()
        .or(z.literal('')),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    idRol: z.string().min(1, 'El rol es requerido'),
    estado: z.boolean().default(true)
})

// Schema para edición (sin contraseña requerida)
const administradorUpdateSchema = z.object({
    nombreCompleto: z.string().min(1, 'El nombre completo es requerido').max(200, 'El nombre no puede tener más de 200 caracteres'),
    email: z.string().email('Email inválido'),
    telefono: z.string()
        .regex(telefonoRegex, 'El teléfono debe tener el formato 0000-0000')
        .optional()
        .or(z.literal('')),
    carnet: z.string()
        .regex(carnetRegex, 'El carnet debe tener el formato AB123456 (2 letras + 6 números)')
        .optional()
        .or(z.literal('')),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').optional().or(z.literal('')),
    idRol: z.string().min(1, 'El rol es requerido'),
    estado: z.boolean().default(true)
})

type AdministradorFormData = z.infer<typeof administradorCreateSchema>

interface AdministradorFormProps {
    onSuccess?: (administrador: Administrador) => void
    onCancel: () => void
    administradorEditar?: Administrador | null
    modo: 'crear' | 'editar' | 'vista'
    currentUser?: any
}

interface Rol {
    idRol: number
    nombreRol: string
}

function AdministradorForm({
    onSuccess,
    onCancel,
    administradorEditar,
    modo,
    currentUser
}: AdministradorFormProps) {
    const [roles, setRoles] = useState<Rol[]>([])
    const [isLoadingCatalogos, setIsLoadingCatalogos] = useState(true)

    const isVistaMode = modo === 'vista'
    const isCrearMode = modo === 'crear'
    const esUsuarioActual = currentUser && administradorEditar && administradorEditar.idAdmin === currentUser.idAdmin;

    // Usar schema diferente según el modo
    const schema = isCrearMode ? administradorCreateSchema : administradorUpdateSchema

    const form = useForm<AdministradorFormData>({
        resolver: zodResolver(schema as any),
        defaultValues: {
            nombreCompleto: "",
            email: "",
            telefono: "",
            carnet: "",
            password: "",
            idRol: "",
            estado: true
        }
    })

    const { isSubmitting } = form.formState

    // Cargar roles desde la base de datos
    useEffect(() => {
        const cargarRoles = async () => {
            try {
                setIsLoadingCatalogos(true)
                console.log('🔄 Cargando roles desde la base de datos...');

                const rolesRes = await fetch('http://localhost:3000/api/admin/roles', {
                    credentials: 'include'
                })

                if (rolesRes.ok) {
                    const rolesData = await rolesRes.json()
                    console.log('✅ Roles cargados:', rolesData.data);
                    setRoles(rolesData.data || rolesData)
                } else {
                    // En caso de error, intentar cargar roles por defecto
                    setRoles([
                        { idRol: 1, nombreRol: 'Admin' },
                        { idRol: 2, nombreRol: 'Soporte' }
                    ])
                }
            } catch (error) {
                console.error('💥 Error cargando roles:', error);
                setRoles([
                    { idRol: 1, nombreRol: 'Super Admin' },
                    { idRol: 2, nombreRol: 'Admin' }
                ])
            } finally {
                setIsLoadingCatalogos(false)
            }
        }

        cargarRoles()
    }, [])

    // Reset form cuando cambia el administrador a editar
    useEffect(() => {
        if (isLoadingCatalogos) return;

        if ((modo === 'editar' || modo === 'vista') && administradorEditar) {
            console.log('🔄 Cargando datos del administrador:', administradorEditar);
            form.reset({
                nombreCompleto: administradorEditar.nombreCompleto || "",
                email: administradorEditar.email || "",
                telefono: administradorEditar.telefono || "",
                carnet: administradorEditar.carnet || "",
                password: "", // No cargar contraseña por seguridad
                idRol: administradorEditar.idRol?.toString() || "",
                estado: administradorEditar.estado ?? true
            })
        } else {
            form.reset({
                nombreCompleto: "",
                email: "",
                telefono: "",
                carnet: "",
                password: "",
                idRol: "",
                estado: true
            })
        }
    }, [administradorEditar, modo, form, isLoadingCatalogos])

    // Función para formatear teléfono mientras se escribe
    const formatTelefono = (value: string) => {
        // Remover todo excepto números
        const numbers = value.replace(/\D/g, '');

        // Aplicar formato 0000-0000
        if (numbers.length <= 4) {
            return numbers;
        } else {
            return numbers.slice(0, 4) + '-' + numbers.slice(4, 8);
        }
    }

    // Función para formatear carnet mientras se escribe
    const formatCarnet = (value: string) => {
        // Convertir a mayúsculas y remover caracteres no permitidos
        const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');

        // Separar letras y números
        const letras = cleaned.match(/[A-Z]/g)?.join('') || '';
        const numeros = cleaned.match(/\d/g)?.join('') || '';

        // Combinar (máximo 2 letras y 6 números)
        const letrasFormateadas = letras.slice(0, 2);
        const numerosFormateados = numeros.slice(0, 6);

        return letrasFormateadas + numerosFormateados;
    }

    const onSubmit = async (data: AdministradorFormData) => {
        if (isVistaMode || !onSuccess) return;

        try {
            let url, method, bodyData;

            if (modo === 'crear') {
                url = 'http://localhost:3000/api/auth/register';
                method = 'POST';
                bodyData = {
                    nombreCompleto: data.nombreCompleto,
                    email: data.email,
                    telefono: data.telefono || null,
                    carnet: data.carnet || null,
                    password: data.password,
                    idRol: parseInt(data.idRol),
                    estado: data.estado
                };
            } else {
                url = `http://localhost:3000/api/admin/${administradorEditar?.idAdmin}`;
                method = 'PUT';
                bodyData = {
                    nombreCompleto: data.nombreCompleto,
                    email: data.email,
                    telefono: data.telefono || null,
                    carnet: data.carnet || null,
                    idRol: parseInt(data.idRol),
                    estado: data.estado
                };
                // Solo incluir password si se proporcionó uno nuevo
                if (data.password && data.password.trim() !== '') {
                    bodyData.password  = data.password;
                }
            }

            console.log('🔍 === FRONTEND ENVIANDO DATOS ===');
            console.log('URL:', url);
            console.log('Método:', method);
            console.log('Datos completos:', bodyData);
            console.log('Estado enviado:', bodyData.estado, 'Tipo:', typeof bodyData.estado);

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(bodyData)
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
            toast.success(`Administrador ${modo === 'crear' ? 'creado' : 'actualizado'}`)
        } catch (error) {
            console.error('💥 Error completo:', error);
            toast.error(error instanceof Error ? error.message : 'Error al crear o actualizar administrador')
        }
    }

    const textoBoton = isSubmitting
        ? (modo === 'crear' ? "Guardando..." : "Actualizando...")
        : (modo === 'crear' ? "Guardar" : "Actualizar Administrador")

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* Nombre Completo */}
                    <FormField
                        control={form.control as any}
                        name="nombreCompleto"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre Completo </FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            {...field}
                                            readOnly={isVistaMode}
                                            placeholder="Juan Pérez García"
                                            disabled={esUsuarioActual && modo === 'editar'}
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Email */}
                    <FormField
                        control={form.control as any}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email </FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            type="email"
                                            {...field}
                                            readOnly={isVistaMode}
                                            placeholder="ejemplo@correo.com"
                                            disabled={esUsuarioActual && modo === 'editar'}
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Teléfono */}
                    <FormField
                        control={form.control as any}
                        name="telefono"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Teléfono</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            {...field}
                                            readOnly={isVistaMode}
                                            placeholder="0000-0000"
                                            onChange={(e) => {
                                                const formatted = formatTelefono(e.target.value);
                                                field.onChange(formatted);
                                            }}
                                            value={field.value}
                                            maxLength={9}
                                            disabled={esUsuarioActual && modo === 'editar'}
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Carnet */}
                    <FormField
                        control={form.control as any}
                        name="carnet"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Carnet</FormLabel>
                                <FormControl>
                                    <span className="relative">
                                        <Input
                                            {...field}
                                            readOnly={isVistaMode}
                                            placeholder="AB123456"
                                            onChange={(e) => {
                                                const formatted = formatCarnet(e.target.value);
                                                field.onChange(formatted);
                                            }}
                                            value={field.value}
                                            maxLength={8}
                                            style={{ textTransform: 'uppercase' }}
                                            disabled={esUsuarioActual && modo === 'editar'}
                                        />
                                        <InputBorder />
                                    </span>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Contraseña - OCULTAR en modo vista */}
                    {!isVistaMode && (
                        <FormField
                            control={form.control as any}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Contraseña {isCrearMode ? '*' : ''}
                                        {!isCrearMode && <span className="text-sm text-gray-500 ml-1"></span>}
                                    </FormLabel>
                                    <FormControl>
                                        <span className="relative">
                                            <Input
                                                type="password"
                                                {...field}
                                                placeholder={isCrearMode ? "Mínimo 8 caracteres" : "Nueva contraseña (opcional)"}
                                                disabled={esUsuarioActual && modo === 'editar'}
                                            />
                                            <InputBorder />
                                        </span>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}

                    {/* Rol */}
                    <FormField
                        control={form.control as any}
                        name="idRol"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Rol </FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    disabled={isLoadingCatalogos || isVistaMode || (esUsuarioActual && modo === 'editar')}
                                >
                                    <FormControl>
                                        <span className="relative">
                                            <SelectTrigger className="w-full overflow-hidden">
                                                <SelectValue placeholder={
                                                    isLoadingCatalogos
                                                        ? "Cargando..."
                                                        : "Selecciona un rol"
                                                } />
                                            </SelectTrigger>
                                            <InputBorder />
                                        </span>
                                    </FormControl>
                                    <SelectContent>
                                        {roles.map((rol) => (
                                            <SelectItem
                                                key={rol.idRol}
                                                value={rol.idRol.toString()}
                                            >
                                                {rol.nombreRol}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                {/* Estado - OCULTAR para el usuario actual en edición */}
                {(modo === 'editar' || modo === 'vista') && !esUsuarioActual && (
                    <FormField
                        control={form.control as any}
                        name="estado"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                    <FormLabel className="text-base">
                                        Estado del Administrador
                                    </FormLabel>
                                    <FormDescription>
                                        {isVistaMode
                                            ? `El administrador está ${field.value ? 'activo' : 'inactivo'}`
                                            : 'Activa o desactiva el administrador en el sistema'
                                        }
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    {isVistaMode ? (
                                        <Badge
                                            variant={field.value ? "default" : "secondary"}
                                            className={field.value ? "bg-secondary text-white" : "bg-[#9BCDD3] text-white"}
                                        >
                                            {field.value ? "Activo" : "Inactivo"}
                                        </Badge>
                                    ) : (
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                </FormControl>
                            </FormItem>
                        )}
                    />
                )}

                {/* Mensaje para usuario actual */}
                {esUsuarioActual && modo === 'editar' && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-blue-800 text-sm">
                            <strong>Nota:</strong> No puedes editar tu propia información desde aquí.
                            Utiliza la opción de perfil para modificar tus datos personales.
                        </p>
                    </div>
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
                    {!isVistaMode && !esUsuarioActual && (
                        <Button type="submit" variant="secondary" disabled={isSubmitting || isLoadingCatalogos}>
                            {textoBoton}
                        </Button>
                    )}
                </div>
            </form>
        </Form>
    )
}