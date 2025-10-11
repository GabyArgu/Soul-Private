// src/layouts/ProtectedLayout.tsx
import { Outlet } from '@tanstack/react-router'
import { useAuth } from '@/hooks/useAuth'
import { AppSidebar } from '@/components/layout/Sidebar'
import {
    SidebarProvider,
} from "@/components/ui/sidebar"
import { Button } from '@/components/ui/button'
import { BellIcon } from '@heroicons/react/24/solid'
import { Toaster } from 'react-hot-toast'

export const ProtectedLayout = () => {
    const { user } = useAuth()

    return (
        <SidebarProvider>
            <Toaster />
            <AppSidebar />

            <div className="flex flex-1 flex-col">
                <header className="bg-background px-6 py-4 flex items-center justify-between border-b">
                    <div>
                        <h1 className="text-lg font-bold text-foreground">Panel de Control</h1>
                        <p className="text-sm text-muted-foreground">
                            Bienvenido, {user?.nombreCompleto}
                        </p>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Notificaciones */}
                        <Button variant="ghost" size="icon" className="relative">
                            <BellIcon className="h-5 w-5" />
                            <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
                        </Button>

                        {/* Separador */}
                        <div className="h-6 w-px bg-border"></div>

                        {/* Perfil de usuario */}
                        <div className="flex items-center space-x-3">
                            <div className="flex flex-col items-end">
                                <p className="text-sm font-medium">{user?.nombreCompleto}</p>
                                <p className="text-xs text-muted-foreground capitalize">{user?.nombreRol}</p>
                            </div>
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                                <span className="text-primary-foreground text-sm font-medium">
                                    {user?.nombreCompleto?.charAt(0)}
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-auto p-6 bg-background">
                    <Outlet />
                </main>
            </div>
        </SidebarProvider>
    )
}