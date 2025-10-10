// src/components/layout/Sidebar.tsx
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
    Home,
    Users,
    ShoppingCart,
    Package,
    BarChart3,
    Settings,
    CreditCard,
    Bell,
} from 'lucide-react'
import { Link, useLocation } from '@tanstack/react-router'

const navigationItems = [
    { icon: Home, label: 'Dashboard', href: '/dashboard' },
    { icon: Users, label: 'Usuarios', href: '/users' },
    { icon: ShoppingCart, label: 'Ventas', href: '/sales' },
    { icon: Package, label: 'Productos', href: '/products' },
    { icon: BarChart3, label: 'Reportes', href: '/reports' },
    { icon: CreditCard, label: 'Pagos', href: '/payments' },
    { icon: Bell, label: 'Notificaciones', href: '/notifications' },
    { icon: Settings, label: 'Configuración', href: '/settings' },
]

export function AppSidebar() {
    const location = useLocation()

    return (
        <Sidebar className="border-r-0! text-primary-foreground w-[var(--sidebar-width-icon)]!">
            <SidebarHeader className="flex items-center justify-center h-16 border-b border-primary-foreground/20">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">L</span>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="pr-0!">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navigationItems.map((item) => {
                                const Icon = item.icon
                                const isActive = location.pathname === item.href

                                return (
                                    <SidebarMenuItem key={item.label} className={`pr-2 ${isActive && "rounded-l-full bg-background"}`}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            className="justify-center rounded-2xl"
                                            title={item.label}
                                            size="lg"
                                        >
                                            <Link to={item.href}>
                                                <Icon className="h-5 w-5" />
                                                <span className="sr-only">{item.label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                        {isActive && (
                                            <>
                                                <div className="absolute -top-2 right-0 w-2 h-2 bg-background"></div>
                                                <div className="absolute -top-4 right-0 w-4 h-4 bg-primary rounded-full"></div>
                                                <div className="absolute -bottom-2 right-0 w-2 h-2 bg-background"></div>
                                                <div className="absolute -bottom-4 right-0 w-4 h-4 bg-primary rounded-full"></div>
                                            </>
                                        )}
                                    </SidebarMenuItem>
                                )
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="p-4 border-t border-primary-foreground/20 flex justify-center">
                <div className="w-8 h-8 bg-primary-foreground rounded-full flex items-center justify-center">
                    <span className="text-primary text-xs font-medium">U</span>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}