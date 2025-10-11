import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { PlusIcon } from "@heroicons/react/24/outline"
import { ProyectoForm } from "@/components/forms/ProyectoForm"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getProyectosColumns } from "./columns/Proyectos"
import type { Proyecto } from "./columns/Proyectos"

export default function ProyectosPage() {
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [proyectoEditando, setProyectoEditando] = useState<Proyecto | null>(null);
    const [modo, setModo] = useState<'crear' | 'editar' | 'vista'>('crear');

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
    const handleCrearClick = () => {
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


    // Obtener las columnas pasando la función de editar
    const columnas = getProyectosColumns(handleEditarClick, handleVistaClick, handleEliminarClick);

    return (
        <div className="container mx-auto py-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Gestión de Proyectos</h1>
                    <p className="text-muted-foreground mt-2">
                        Administra y revisa todos los proyectos del sistema
                    </p>
                </div>

                <Button onClick={handleCrearClick}>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Crear Proyecto
                </Button>
            </div>

            {isLoading ? (
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Cargando proyectos...</p>
                </div>
            ) : proyectos.length > 0 ? (
                <DataTable columns={columnas} data={proyectos} />
            ) : (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground mb-4">No se encontraron proyectos.</p>
                </div>
            )}

            {/* Modal único para crear y editar */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="!max-w-3xl max-h-[90vh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle>
                            {proyectoEditando ? 'Editar Proyecto' : 'Crear Nuevo Proyecto'}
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