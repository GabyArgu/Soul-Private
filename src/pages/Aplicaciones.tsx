import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { ColumnDef } from "@tanstack/react-table"
import {
	ArrowsUpDownIcon,
	EyeIcon,
	CheckIcon,
	XMarkIcon,
	ClockIcon,
	UserIcon,
	EnvelopeIcon,
	PhoneIcon,
	ClipboardDocumentIcon,
	BuildingLibraryIcon,
	DocumentIcon,
	FolderArrowDownIcon,
	PencilSquareIcon,
	AcademicCapIcon,
} from "@heroicons/react/24/solid"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import toast from "react-hot-toast"
import { useForm } from "react-hook-form"

type Aplicacion = {
	idAplicacion: number
	idUsuario: number
	idProyecto: number
	idEstado: number
	enviadoEn: string
	revisadoEn?: string
	aceptadoEn?: string
	rechazadoEn?: string
	finalizadoEn?: string
	urlCartaAceptacion?: string
	// Información del usuario
	usuario: string
	carnet: string
	email: string
	telefono: string
	carrera: string
	// Información del proyecto
	proyecto: string
	horasServicio: number
	institucion: string
	// Información del estado
	estado: string
}

function FlujoAplicacion({ aplicacion }: { aplicacion: Aplicacion }) {
	const etapas = [
		{ id: 1, nombre: 'Enviado', fecha: aplicacion?.enviadoEn },
		{ id: 2, nombre: 'Revisado', fecha: aplicacion?.revisadoEn },
		{ id: 3, nombre: 'Aceptado', fecha: aplicacion?.aceptadoEn },
		{ id: 4, nombre: 'Rechazado', fecha: aplicacion?.rechazadoEn },
		{ id: 5, nombre: 'Finalizado', fecha: aplicacion?.finalizadoEn }
	]

	const fueEnviado = !!aplicacion?.enviadoEn
	const fueRevisado = !!aplicacion?.revisadoEn
	const fueAceptado = !!aplicacion?.aceptadoEn
	const fueRechazado = !!aplicacion?.rechazadoEn
	const fueFinalizado = !!aplicacion?.finalizadoEn

	// Reordenar etapas si fue rechazado
	let etapasOrdenadas = etapas;
	if (fueRechazado && !fueRevisado) {
		etapasOrdenadas = [etapas[0], etapas[3], etapas[1], etapas[2], etapas[4]];
	} else if (fueRechazado && fueRevisado) {
		etapasOrdenadas = [etapas[0], etapas[1], etapas[3], etapas[2], etapas[4]]
	} else if (fueAceptado || fueFinalizado) {
		etapasOrdenadas = [etapas[0], etapas[1], etapas[2], etapas[4]]
	}

	return (
		<div className="relative">
			{/* Línea de conexión */}
			<div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-300 z-0" />

			<div className="relative flex justify-between z-10">
				{etapasOrdenadas.map((etapa) => {
					const past = etapa.id == 1 && fueEnviado ||
						etapa.id == 2 && fueRevisado ||
						etapa.id == 3 && fueAceptado ||
						etapa.id == 5 && fueFinalizado;

					return (
						<div key={etapa.id} className="flex flex-col items-center">
							{/* Círculo del estado */}
							<div className={`
                                w-12 h-12 rounded-full flex items-center justify-center mb-2 text-white
                                ${past ? 'bg-primary' :
									aplicacion.idEstado === 4 && etapa.id === 4 ? 'bg-destructive'
										: 'bg-gray-500'}
                            `}>
								{past ? <CheckIcon className="w-6 h-6" /> :
									aplicacion.idEstado === 4 && etapa.id === 4 ? <XMarkIcon className="w-6 h-6" /> :
										<ClockIcon className="w-6 h-6" />}
							</div>

							{/* Etiqueta */}
							<span className="text-sm font-medium text-center">
								{etapa.nombre}
							</span>

							{/* Fecha */}
							{etapa.fecha && (
								<>
									<span className="text-xs text-gray-500 mt-1">
										{new Date(etapa.fecha).toLocaleDateString()}
									</span>
									<span className="text-xs text-gray-500 mt-1">
										{new Date(etapa.fecha).toLocaleTimeString()}
									</span>
								</>
							)}
						</div>
					)
				})}
			</div>
		</div>
	)
}

// Componente del formulario de vista
function AplicacionFormVista({ aplicacion, onCancel }: { aplicacion: Aplicacion, onCancel: () => void }) {
	const form = useForm<Aplicacion>({
		defaultValues: {
			// Información de la aplicación
			idEstado: aplicacion?.idEstado || 0,
			enviadoEn: aplicacion?.enviadoEn?.split('T')[0] || "",
			revisadoEn: aplicacion?.revisadoEn?.split('T')[0] || "",
			aceptadoEn: aplicacion?.aceptadoEn?.split('T')[0] || "",
			rechazadoEn: aplicacion?.rechazadoEn?.split('T')[0] || "",
			finalizadoEn: aplicacion?.finalizadoEn?.split('T')[0] || "",
			urlCartaAceptacion: aplicacion?.urlCartaAceptacion || "",

			// Información del usuario (solo lectura)
			usuario: aplicacion?.usuario || "",
			carnet: aplicacion?.carnet || "",
			email: aplicacion?.email || "",
			telefono: aplicacion?.telefono || "",
			carrera: aplicacion?.carrera || "",

			// Información del proyecto (solo lectura)
			proyecto: aplicacion?.proyecto || "",
			horasServicio: aplicacion?.horasServicio || 0,
			institucion: aplicacion?.institucion || "",

			// Estado actual
			estado: aplicacion?.estado || ""
		}
	})

	return (
		<Form {...form}>
			<form className="space-y-6">
				{/* Línea de tiempo del flujo */}
				<div className="mb-4">
					<h3 className="text-lg font-semibold mb-6 text-gray-800">Progreso</h3>
					<FlujoAplicacion aplicacion={aplicacion} />
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
					{/* Información del Usuario */}
					<div className="space-y-4 p-6 border border-gray-200 rounded-lg bg-white shadow-sm">
						<h4 className="text-lg font-semibold text-secondary border-b pb-2">Información del Estudiante</h4>

						<FormField
							control={form.control}
							name="usuario"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-sm font-medium">Nombre Completo</FormLabel>
									<FormControl>
										<div className="relative">
											<Input {...field} readOnly className="bg-gray-50 border-gray-200" />
											<UserIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
										</div>
									</FormControl>
								</FormItem>
							)}
						/>

						<div className="grid grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="carnet"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-sm font-medium">Carnet</FormLabel>
										<FormControl>
											<Input {...field} readOnly className="bg-gray-50 border-gray-200" />
										</FormControl>
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="telefono"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-sm font-medium">Teléfono</FormLabel>
										<FormControl>
											<div className="relative">
												<Input {...field} readOnly className="bg-gray-50 border-gray-200" />
												<PhoneIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
											</div>
										</FormControl>
									</FormItem>
								)}
							/>
						</div>

						<FormField
							control={form.control}
							name="email"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-sm font-medium">Email</FormLabel>
									<FormControl>
										<div className="relative">
											<Input {...field} readOnly className="bg-gray-50 border-gray-200" />
											<EnvelopeIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
										</div>
									</FormControl>
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="carrera"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-sm font-medium">Carrera</FormLabel>
									<FormControl>
										<div className="relative">
											<Input {...field} readOnly className="bg-gray-50 border-gray-200" />
											<AcademicCapIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
										</div>
									</FormControl>
								</FormItem>
							)}
						/>
					</div>

					{/* Información del Proyecto */}
					<div className="space-y-4 p-6 border border-gray-200 rounded-lg bg-white shadow-sm">
						<h4 className="text-lg font-semibold text-secondary border-b pb-2">Información del Proyecto</h4>

						<FormField
							control={form.control}
							name="proyecto"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-sm font-medium">Nombre del Proyecto</FormLabel>
									<FormControl>
										<div className="relative">
											<Input {...field} readOnly className="bg-gray-50 border-gray-200" />
											<ClipboardDocumentIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
										</div>
									</FormControl>
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="institucion"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-sm font-medium">Institución</FormLabel>
									<FormControl>
										<div className="relative">
											<Input {...field} readOnly className="bg-gray-50 border-gray-200" />
											<BuildingLibraryIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
										</div>
									</FormControl>
								</FormItem>
							)}
						/>

						<div className="grid grid-cols-3">
							<FormField
								control={form.control}
								name="horasServicio"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-sm font-medium">Horas de Servicio</FormLabel>
										<FormControl>
											<div className="relative">
												<Input {...field} readOnly className="bg-gray-50 border-gray-200 text-center" />
												<ClockIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
											</div>
										</FormControl>
									</FormItem>
								)}
							/>
						</div>
					</div>
				</div>

				{/* Carta de Aceptación */}
				{aplicacion?.urlCartaAceptacion && (
					<div className="p-6 border border-gray-200 rounded-lg bg-white shadow-sm">
						<FormField
							control={form.control}
							name="urlCartaAceptacion"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-lg font-semibold text-orange-600">Carta de Aceptación</FormLabel>
									<FormControl>
										<div className="flex items-center space-x-3 mt-2">
											<DocumentIcon className="h-6 w-6 text-orange-500" />
											<a
												href={field.value}
												target="_blank"
												rel="noopener noreferrer"
												className="text-blue-600 hover:text-blue-800 underline font-medium"
											>
												Ver carta de aceptación
											</a>
										</div>
									</FormControl>
								</FormItem>
							)}
						/>
					</div>
				)}

				<div className="flex justify-end space-x-2 pt-4">
					<Button
						type="button"
						onClick={onCancel}
					>
						Cerrar
					</Button>
				</div>
			</form>
		</Form>
	)
}

export default function AplicacionesPage() {
	const [aplicaciones, setAplicaciones] = useState<Aplicacion[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [proyectoSeleccionado, setProyectoSeleccionado] = useState<Aplicacion | null>(null);
	const [aplicacion, setAplicacion] = useState<Aplicacion | null>(null);
	const [idEstado, setIdEstado] = useState(0);
	const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

	const columnas: ColumnDef<Aplicacion>[] = [
		{
			accessorKey: "idAplicacion",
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
				return <div className="font-medium text-center">#{row.getValue("idAplicacion")}</div>
			},
		},
		{
			accessorKey: "usuario",
			header: ({ column }) => {
				return (
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						Estudiante
						<ArrowsUpDownIcon className="ml-2 h-4 w-4" />
					</Button>
				)
			},
			cell: ({ row }) => {
				const aplicacion = row.original
				return (
					<div className="space-y-1">
						<div className="font-medium">{aplicacion.usuario}</div>
						<div className="text-xs text-muted-foreground">{aplicacion.carnet}</div>
					</div>
				)
			},
		},
		{
			accessorKey: "proyecto",
			header: ({ column }) => {
				return (
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						Proyecto
						<ArrowsUpDownIcon className="ml-2 h-4 w-4" />
					</Button>
				)
			},
			cell: ({ row }) => {
				const aplicacion = row.original
				return (
					<div className="space-y-1">
						<div className="font-medium">{aplicacion.proyecto}</div>
						<div className="text-xs text-muted-foreground">{aplicacion.institucion}</div>
					</div>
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
			header: ({ column }) => {
				return (
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						Estado
						<ArrowsUpDownIcon className="ml-2 h-4 w-4" />
					</Button>
				)
			},
			cell: ({ row }) => {
				const aplicacion = row.original
				const estado = aplicacion.estado

				return (
					<div className="flex justify-center">
						<Badge variant={estado !== "Rechazado" ? "default" : "destructive"}>
							{estado}
						</Badge>
					</div>
				)
			},
		},
		{
			id: "acciones",
			header: "Acciones",
			cell: ({ row }) => {
				const aplicacion = row.original
				const idEstado = aplicacion.idEstado

				let nuevoIdEstado: number;

				if (idEstado === 1) {
					nuevoIdEstado = 2;
				} else if (idEstado === 2) {
					nuevoIdEstado = 3;
				} else if (idEstado === 3) {
					nuevoIdEstado = 5;
				}

				return (
					<div className="flex items-center space-x-1 justify-center">
						<Button
							variant="warning"
							size="icon"
							onClick={() => handleVistaClick(aplicacion)}
						>
							<EyeIcon className="h-4 w-4" />
						</Button>

						{(idEstado !== 4 && idEstado !== 5) && (
							<Button
								variant="warning"
								size="icon"
								onClick={() => handleCambiarEstadoClick(aplicacion, nuevoIdEstado)}
							>
								{idEstado === 1 ? (
									<PencilSquareIcon className="h-4 w-4" />
								) : idEstado === 2 ? (
									<CheckIcon className="h-4 w-4" />
								) : (
									<FolderArrowDownIcon className="h-4 w-4" />
								)}
							</Button>
						)}

						{(idEstado === 1 || idEstado === 2) && (
							<Button
								variant="warning"
								size="icon"
								onClick={() => handleRechazarClick(aplicacion)}
							>
								<XMarkIcon className="h-4 w-4" />
							</Button>
						)}
					</div>
				)
			},
		},
	]

	const fetchAplicaciones = async () => {
		try {
			setIsLoading(true);
			const response = await fetch('http://localhost:3000/api/aplicaciones', {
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
			setAplicaciones(result.data || result)
		} catch (error) {
			console.error('Error obteniendo proyectos de usuario:', error)
			setAplicaciones([])
		} finally {
			setIsLoading(false);
		}
	}

	useEffect(() => {
		fetchAplicaciones();
	}, [])

	const handleVistaClick = (proyecto: Aplicacion) => {
		setProyectoSeleccionado(proyecto);
		setIsModalOpen(true);
	}

	const handleCambiarEstadoClick = (aplicacion: Aplicacion, idEstado: number) => {
		setAplicacion(aplicacion);
		setIdEstado(idEstado);
		setIsConfirmDialogOpen(true);
	}

	const handleRechazarClick = (aplicacion: Aplicacion) => {
		setAplicacion(aplicacion);
		setIdEstado(4);
		setIsConfirmDialogOpen(true);
	}

	const handleCancel = () => {
		setIsModalOpen(false);
		setTimeout(() => setProyectoSeleccionado(null), 200);
	}

	const confirmarCambio = async () => {
		try {
			const response = await fetch(`http://localhost:3000/api/aplicaciones/${aplicacion?.idAplicacion}`, {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json',
				},
				credentials: 'include',
				body: JSON.stringify({ ...aplicacion, nuevoIdEstado: (aplicacion?.idEstado ?? 0) + 1 }),
			})

			const result = await response.json();

			if (!response.ok) {
				console.error('Error del servidor:', result);
				throw new Error(result.message || `Error ${response.status}: ${response.statusText}`);
			}

			toast.success('Se ha cambiado el estado');
			setIsConfirmDialogOpen(false);
			setAplicacion(null);
			setIdEstado(0);
			fetchAplicaciones();
		} catch (error) {
			console.error('Error cambiando de estado:', error);
			toast.error(error instanceof Error ? error.message : 'Error al cambiar de estado');
		}
	}

	return (
		<div className="container mx-auto py-6">
			<h1 className="text-5xl font-bold text-muted-foreground text-center mb-6">
				Aplicaciones
			</h1>

			{isLoading ? (
				<div className="text-center py-8">
					<p className="text-muted-foreground">Cargando aplicaciones...</p>
				</div>
			) : (
				<DataTable
					columns={columnas}
					data={aplicaciones}
					searchPlaceholder="Buscar aplicaciones"
					hideAgregar={true}
				/>
			)}

			{/* Modal de vista - Con el mismo diseño bonito */}
			<Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
				<DialogContent className="!max-w-6xl max-h-[90vh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
					<DialogHeader>
						<DialogTitle className="text-3xl text-muted-foreground font-bold">
							Ver información de la aplicación
						</DialogTitle>
					</DialogHeader>
					{proyectoSeleccionado && (
						<AplicacionFormVista
							aplicacion={proyectoSeleccionado}
							onCancel={handleCancel}
						/>
					)}
				</DialogContent>
			</Dialog>

			{/* Modal de confirmación para aprobar */}
			<Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle className="text-2xl text-muted-foreground font-bold text-center">
							Confirmar cambio de estado
						</DialogTitle>
					</DialogHeader>

					<div className="py-1">
						<p className="text-center text-gray-700 mb-2">
							¿Estás seguro que quieres cambiar el estado de esta aplicación a:
							<span className="font-bold">
								{idEstado === 2 ? " Revisado" :
									idEstado === 3 ? " Aceptado" :
										idEstado === 4 ? " Rechazado" :
											" Finalizado"}
							</span>
							?
						</p>
					</div>

					<div className="flex justify-center space-x-4 pt-3">
						<Button
							type="button"
							onClick={() => setIsConfirmDialogOpen(false)}
						>
							Cancelar
						</Button>
						<Button
							type="button"
							variant="secondary"
							onClick={confirmarCambio}
						>
							Confirmar
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	)
}