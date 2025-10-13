// src/components/layout/Sidebar.tsx
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    HomeIcon,
    UserIcon,
    FolderOpenIcon,
    UsersIcon,
    BriefcaseIcon,
    DocumentArrowUpIcon,
    ArrowLeftStartOnRectangleIcon
} from '@heroicons/react/24/solid';
import { Link, useLocation } from '@tanstack/react-router'
import { Button } from "../ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

const navigationItems = [
    { icon: HomeIcon, label: 'Dashboard', href: '/dashboard' },
    { icon: UserIcon, label: 'Administradores', href: '/administradores' },
    { icon: FolderOpenIcon, label: 'Proyectos', href: '/proyectos' },
    { icon: UsersIcon, label: 'Proyectos Usuarios', href: '/proyectos-usuarios' },
    { icon: BriefcaseIcon, label: 'Instituciones', href: '/instituciones' },
    { icon: DocumentArrowUpIcon, label: 'Aplicaciones', href: '/aplicaciones' },
]

export function AppSidebar() {
    const { logout } = useAuth();
    const location = useLocation()

    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setIsModalOpen(false);
    };

    return (
        <>
            <Sidebar className="border-r-0! text-sidebar-primary-foreground w-[var(--sidebar-width-icon)]!">
                <SidebarContent>
                    <SidebarGroup className="pr-0! pt-10">
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {navigationItems.map((item) => {
                                    const Icon = item.icon
                                    const isActive = location.pathname === item.href

                                    return (
                                        <SidebarMenuItem key={item.label} className={`pr-4 ${isActive && "rounded-l-full bg-background "}`}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                                className="relative justify-center rounded-3xl z-1 h-16 hover:bg-primary hover:text-white active:bg-primary active:text-white"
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
                                                    <div className="absolute -top-5 right-0 w-5 h-5 bg-background"></div>
                                                    <div className="absolute -top-10 right-0 w-10 h-10 bg-primary rounded-full"></div>
                                                    <div className="absolute -bottom-5 right-0 w-5 h-5 bg-background"></div>
                                                    <div className="absolute -bottom-10 right-0 w-10 h-10 bg-primary rounded-full"></div>
                                                </>
                                            )}
                                        </SidebarMenuItem>
                                    )
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter className="flex justify-center flex-row p-4">
                    <Button onClick={() => setIsModalOpen(true)} className="hover:bg-white hover:text-sidebar-accent-foreground w-full h-16 rounded-3xl">
                        <ArrowLeftStartOnRectangleIcon className="!size-6" />
                    </Button>
                </SidebarFooter>
            </Sidebar>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl text-muted-foreground font-bold text-center">
                            Confirmación
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-1">
                        <p className="text-center text-gray-700 mb-2">
                            ¿Estás seguro que quieres cerrar sesión?
                        </p>
                    </div>
                    <div className="flex justify-center space-x-4 pt-3">
                        <Button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleLogout}
                        >
                            Aceptar
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}