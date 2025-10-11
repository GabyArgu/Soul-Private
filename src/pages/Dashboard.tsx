import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ChartBarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  CalendarIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/solid';

export default function Dashboard() {
    // Datos de ejemplo - en una app real vendrían de tu API
    const stats = [
        {
            title: "Ventas Totales",
            value: "$45,231.89",
            description: "+20.1% desde el mes pasado",
            icon: CurrencyDollarIcon,
            trend: "up"
        },
        {
            title: "Usuarios Activos",
            value: "+2,350",
            description: "+180.1% desde el mes pasado",
            icon: UsersIcon,
            trend: "up"
        },
        {
            title: "Pedidos",
            value: "+12,234",
            description: "+19% desde el mes pasado",
            icon: ShoppingCartIcon,
            trend: "up"
        },
        {
            title: "Rendimiento",
            value: "99.8%",
            description: "+2% desde el mes pasado",
            icon: ChartBarIcon,
            trend: "up"
        }
    ];

    const recentActivities = [
        { id: 1, user: "Juan Pérez", action: "creó un nuevo pedido", time: "hace 2 min" },
        { id: 2, user: "María García", action: "actualizó el inventario", time: "hace 15 min" },
        { id: 3, user: "Carlos López", action: "completó una venta", time: "hace 1 hora" },
        { id: 4, user: "Ana Martínez", action: "agregó nuevo producto", time: "hace 2 horas" }
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Bienvenido de vuelta! Aquí está el resumen de hoy.
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        Hoy
                    </Button>
                    <Button size="sm">
                        <ChartBarIcon className="mr-2 h-4 w-4" />
                        Generar Reporte
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => (
                    <Card key={index}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground">
                                {stat.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                {/* Gráfico principal (ocuparía más espacio) */}
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Resumen de Ventas</CardTitle>
                        <CardDescription>
                            Rendimiento de ventas de los últimos 6 meses
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[300px] flex items-center justify-center border rounded-lg bg-muted/50">
                            <div className="text-center text-muted-foreground">
                                <ChartBarIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                <p>Gráfico de ventas</p>
                                <p className="text-sm">(Aquí iría tu gráfico con Recharts o Chart.js)</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Actividad Reciente */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Actividad Reciente</CardTitle>
                        <CardDescription>
                            Las últimas acciones en el sistema
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentActivities.map((activity) => (
                                <div key={activity.id} className="flex items-center space-x-4">
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm font-medium leading-none">
                                            {activity.user}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {activity.action}
                                        </p>
                                    </div>
                                    <Badge variant="secondary" className="text-xs">
                                        {activity.time}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                        <Button variant="ghost" className="w-full mt-4">
                            Ver toda la actividad
                            <ArrowTopRightOnSquareIcon className="ml-2 h-4 w-4" />
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Tabla de productos más vendidos */}
            <Card>
                <CardHeader>
                    <CardTitle>Productos Más Vendidos</CardTitle>
                    <CardDescription>
                        Los productos con mejor desempeño este mes
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[
                            { name: "Laptop Gaming", sales: 234, revenue: "$12,345" },
                            { name: "Smartphone Pro", sales: 189, revenue: "$9,876" },
                            { name: "Tablet Elite", sales: 156, revenue: "$7,890" },
                            { name: "Auriculares Wireless", sales: 143, revenue: "$3,210" }
                        ].map((product, index) => (
                            <div key={index} className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                        <ShoppingCartIcon className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">{product.name}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {product.sales} ventas
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-medium">{product.revenue}</p>
                                    <Badge variant="outline" className="text-xs">
                                        +12%
                                    </Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}