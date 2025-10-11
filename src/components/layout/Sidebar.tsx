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
    HomeIcon,
    UserIcon,
    FolderOpenIcon,
    UsersIcon,
    BriefcaseIcon,
    BellAlertIcon,
    ArrowLeftStartOnRectangleIcon
} from '@heroicons/react/24/solid';
import { Link, useLocation } from '@tanstack/react-router'
import { Button } from "../ui/button";
import { useAuth } from "@/hooks/useAuth";

const navigationItems = [
    { icon: HomeIcon, label: 'Dashboard', href: '/dashboard' },
    { icon: UserIcon, label: 'Administradores', href: '/administradores' },
    { icon: FolderOpenIcon, label: 'Proyectos', href: '/proyectos' },
    { icon: UsersIcon, label: 'Proyectos Usuarios', href: '/proyectos-usuarios' },
    { icon: BriefcaseIcon, label: 'Instituciones', href: '/instituciones' },
    { icon: BellAlertIcon, label: 'Notificaciones', href: '/notificaciones' },
]

export function AppSidebar() {
    const { logout } = useAuth();
    const location = useLocation()

    return (
        <Sidebar className="border-r-0! text-primary-foreground w-[var(--sidebar-width-icon)]!">
            <SidebarHeader className="flex items-center justify-center h-16 border-b border-primary-foreground/20">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">L</span>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="pr-0! pt-4">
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
                                            className="relative justify-center rounded-2xl z-1 h-16"
                                            title={item.label}
                                            size="lg"
                                        >
                                            <Link to={item.href}>
                                                <Icon className="!size-8" />
                                                <span className="sr-only">{item.label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                        {isActive && (
                                            <>
                                                <div className="absolute -top-4 right-0 w-4 h-4 bg-background"></div>
                                                <div className="absolute -top-8 right-0 w-8 h-8 bg-primary rounded-full"></div>
                                                <div className="absolute -bottom-4 right-0 w-4 h-4 bg-background"></div>
                                                <div className="absolute -bottom-8 right-0 w-8 h-8 bg-primary rounded-full"></div>
                                            </>
                                        )}
                                    </SidebarMenuItem>
                                )
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="p-4 flex justify-center flex-row">
                <Button onClick={logout} size="icon" className="hover:bg-white hover:text-sidebar-accent-foreground"><ArrowLeftStartOnRectangleIcon className="!size-6" /></Button>
            </SidebarFooter>
        </Sidebar>
    )
}