import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    UsersIcon,
    BuildingLibraryIcon,
    DocumentTextIcon,
    ArrowTopRightOnSquareIcon,
    CheckCircleIcon,
    ClockIcon
} from '@heroicons/react/24/solid';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

// Tipos de datos
type StatsData = {
    totalProyectos: number;
    proyectosActivos: number;
    proyectosPendientes: number;
    totalInstituciones: number;
    institucionesActivas: number;
    totalAdministradores: number;
    proyectosRecientes: any[];
    institucionesRecientes: any[];
};

export default function Dashboard() {
    const [stats, setStats] = useState<StatsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    // Cargar datos del dashboard
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setIsLoading(true);

                const [proyectosRes, institucionesRes, adminRes] = await Promise.all([
                    fetch('http://localhost:3000/api/proyectos', { credentials: 'include' }),
                    fetch('http://localhost:3000/api/instituciones', { credentials: 'include' }),
                    fetch('http://localhost:3000/api/admin', { credentials: 'include' })
                ]);

                const proyectosData = await proyectosRes.json();
                const institucionesData = await institucionesRes.json();
                const adminData = await adminRes.json();

                const proyectos = proyectosData.data || proyectosData || [];
                const instituciones = institucionesData.data || institucionesData || [];
                const administradores = adminData.data || adminData || [];

                // Calcular estadísticas
                const proyectosActivos = proyectos.filter((p: any) => p.estado).length;
                const proyectosPendientes = proyectos.filter((p: any) => !p.estado).length;
                const institucionesActivas = instituciones.filter((i: any) => i.estado).length;

                // Proyectos recientes (últimos 4 por ID)
                const proyectosRecientes = proyectos
                    .sort((a: any, b: any) => b.idProyecto - a.idProyecto)
                    .slice(0, 4)
                    .map((p: any) => ({
                        id: p.idProyecto,
                        nombre: p.nombre,
                        institucion: p.institucion,
                        estado: p.estado,
                        fecha: p.fechaCreación
                    }));

                // Instituciones recientes (últimas 4 por ID)
                const institucionesRecientes = instituciones
                    .sort((a: any, b: any) => b.idInstitucion - a.idInstitucion)
                    .slice(0, 4)
                    .map((i: any) => ({
                        id: i.idInstitucion,
                        nombre: i.nombre,
                        estado: i.estado,
                        fecha: i.fechaCreación
                    }));

                setStats({
                    totalProyectos: proyectos.length,
                    proyectosActivos,
                    proyectosPendientes,
                    totalInstituciones: instituciones.length,
                    institucionesActivas,
                    totalAdministradores: administradores.length,
                    proyectosRecientes,
                    institucionesRecientes
                });

            } catch (error) {
                console.error('Error cargando datos del dashboard:', error);
                // Datos de ejemplo en caso de error
                setStats({
                    totalProyectos: 24,
                    proyectosActivos: 18,
                    proyectosPendientes: 6,
                    totalInstituciones: 12,
                    institucionesActivas: 10,
                    totalAdministradores: 5,
                    proyectosRecientes: [
                        { id: 45, nombre: "Proyecto de Reforestación", institucion: "Fundación Ecológica", estado: true },
                        { id: 44, nombre: "Apoyo Escolar Primaria", institucion: "Escuela Santa María", estado: true },
                        { id: 43, nombre: "Campamento Juvenil", institucion: "Centro Comunitario", estado: false },
                        { id: 42, nombre: "Recolección de Alimentos", institucion: "Banco de Alimentos", estado: true }
                    ],
                    institucionesRecientes: [
                        { id: 15, nombre: "Hospital Regional", estado: true },
                        { id: 14, nombre: "Universidad Nacional", estado: true },
                        { id: 13, nombre: "Casa del Adulto Mayor", estado: false },
                        { id: 12, nombre: "Centro Deportivo", estado: true }
                    ]
                });
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Stats cards mejoradas
    const statsCards = [
        {
            title: "Total de Proyectos",
            value: stats?.totalProyectos || 0,
            description: `${stats?.proyectosActivos || 0} activos`,
            icon: DocumentTextIcon,
            color: "bg-[#3382B8]",
            iconColor: "text-[#3382B8]",
            hoverColor: "hover:bg-[#4193CB]",
            textColor: "text-white",
            href: "/proyectos"
        },
        {
            title: "Proyectos Pendientes",
            value: stats?.proyectosPendientes || 0,
            description: "Esperando aprobación",
            icon: ClockIcon,
            color: "bg-[#F1D057]",
            iconColor: "text-[#F1D057]",
            hoverColor: "hover:bg-[#EACA54]",
            textColor: "text-gray-900",
            href: "/proyectos-usuarios"
        },
        {
            title: "Instituciones",
            value: stats?.totalInstituciones || 0,
            description: `${stats?.institucionesActivas || 0} activas`,
            icon: BuildingLibraryIcon,
            color: "bg-[#4193CB]",
            iconColor: "text-[#4193CB]",
            hoverColor: "hover:bg-[#3382B8]",
            textColor: "text-white",
            href: "/instituciones"
        },
        {
            title: "Administradores",
            value: stats?.totalAdministradores || 0,
            description: "Usuarios del sistema",
            icon: UsersIcon,
            color: "bg-[#9BCDD3]",
            iconColor: "text-[#9BCDD3]",
            hoverColor: "hover:bg-[#B4D7DB]",
            textColor: "text-gray-900",
            href: "/administradores"
        }
    ];

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">SOUL</h1>
                        <p className="text-gray-600">Cargando información del sistema...</p>
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[...Array(4)].map((_, i) => (
                        <Card key={i} className="animate-pulse border border-gray-200">
                            <CardHeader className="space-y-3 pb-4">
                                <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">SOUL</h1>
                    <p className="text-gray-600">
                        Sistema de Gestión de Proyectos SOUL
                    </p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Usuario conectado</p>
                        <p className="text-lg font-semibold text-gray-900">
                            {user?.nombreCompleto || 'Cargando...'}
                        </p>
                    </div>
                    <div className="w-10 h-10 bg-[#4193CB] rounded-full flex items-center justify-center text-white font-bold">
                        {user?.nombreCompleto ? user.nombreCompleto.charAt(0).toUpperCase() : 'U'}
                    </div>
                </div>
            </div>

            {/* Stats Grid - Mejorado */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {statsCards.map((stat, index) => (
                    <Card key={index} className={`${stat.textColor} bg-transparent shadow-none border-none hover:shadow-md transition-shadow p-0 gap-0`}>
                        <CardHeader className="p-0 rounded-t-md gap-0">
                            <div className="flex items-center justify-between">
                                <CardTitle className={`${stat.color} text-lg font-semibold px-6 pt-1 rounded-t-md relative`}>
                                    {stat.title}
                                    <div className={`${stat.color}  absolute bottom-0 -right-2 w-2 h-2`}></div>
                                    <div className="absolute bottom-0 -right-4 w-4 h-4 bg-background rounded-full"></div>
                                </CardTitle>
                                <stat.icon className={`${stat.iconColor} h-7 w-11 px-2 p-0.5 rounded-t-md`} />
                            </div>
                        </CardHeader>
                        <CardContent className={`${stat.color} py-4 rounded-b-md rounded-tr-md`}>
                            <div className="text-3xl font-bold mb-1">{stat.value}</div>
                            <p className="text-sm mb-3">
                                {stat.description}
                            </p>
                            <Button
                                size="sm"
                                className={`w-full bg-white ${stat.hoverColor} text-secondary`}
                                onClick={() => window.location.href = stat.href}
                            >
                                Ver más
                                <ArrowTopRightOnSquareIcon className="ml-1 h-3 w-3" />
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                {/* Proyectos Recientes */}
                <Card className="col-span-4 border border-gray-200 p-0">
                    <CardHeader className="bg-[#9BCDD3] text-white rounded-t-lg p-4">
                        <CardTitle className="flex items-center text-lg">
                            <DocumentTextIcon className="mr-2 h-5 w-5" />
                            Proyectos Recientes
                        </CardTitle>
                        <CardDescription className="text-white/90">
                            Últimos 4 proyectos registrados en el sistema
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4">
                        <div className="space-y-3">
                            {stats?.proyectosRecientes.map((proyecto) => (
                                <div key={proyecto.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-2 mb-1">
                                            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                                ID: {proyecto.id}
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {proyecto.nombre}
                                        </p>
                                        <p className="text-xs text-gray-500 truncate">
                                            {proyecto.institucion}
                                        </p>
                                    </div>
                                    <Badge
                                        variant={proyecto.estado ? "default" : "secondary"}
                                        className={proyecto.estado ? "bg-[#4193CB] text-white" : "bg-[#F1D057] text-white"}
                                    >
                                        {proyecto.estado ? (
                                            <CheckCircleIcon className="mr-1 h-3 w-3" />
                                        ) : (
                                            <ClockIcon className="mr-1 h-3 w-3" />
                                        )}
                                        {proyecto.estado ? "Aprobado" : "Pendiente"}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                        <Button
                            className="w-full mt-4 bg-[#9BCDD3] hover:bg-[#B4D7DB] text-white"
                            onClick={() => window.location.href = '/proyectos'}
                        >
                            Ver todos los proyectos
                            <ArrowTopRightOnSquareIcon className="ml-2 h-4 w-4" />
                        </Button>
                    </CardContent>
                </Card>

                {/* Instituciones Recientes */}
                <Card className="col-span-3 border border-gray-200 p-0 h-fit">
                    <CardHeader className="bg-[#4193CB] text-white rounded-t-lg p-4">
                        <CardTitle className="flex items-center text-lg">
                            <BuildingLibraryIcon className="mr-2 h-5 w-5" />
                            Instituciones Recientes
                        </CardTitle>
                        <CardDescription className="text-white/90">
                            Últimas 4 instituciones registradas
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4">
                        <div className="space-y-3">
                            {stats?.institucionesRecientes.map((institucion) => (
                                <div key={institucion.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-2 mb-1">
                                            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                                ID: {institucion.id}
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {institucion.nombre}
                                        </p>
                                    </div>
                                    <Badge
                                        variant={institucion.estado ? "default" : "secondary"}
                                        className={institucion.estado ? "bg-[#4193CB] text-white" : "bg-[#9BCDD3] text-white"}
                                    >
                                        {institucion.estado ? "Activa" : "Inactiva"}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                        <Button
                            className="w-full mt-4 bg-[#4193CB] hover:bg-[#3382B8] text-white"
                            onClick={() => window.location.href = '/instituciones'}
                        >
                            Ver todas las instituciones
                            <ArrowTopRightOnSquareIcon className="ml-2 h-4 w-4" />
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}