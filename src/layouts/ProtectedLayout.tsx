// src/layouts/ProtectedLayout.tsx
import { Outlet } from '@tanstack/react-router'
import { useAuth } from '@/hooks/useAuth'
import { AppSidebar } from '@/components/layout/Sidebar'
import {
    SidebarProvider,
} from "@/components/ui/sidebar"

export const ProtectedLayout = () => {
    const { user } = useAuth()

    return (
        <SidebarProvider>
            <AppSidebar />

            <div className="flex flex-1 flex-col">
                <header className="bg-background px-6 flex items-center justify-between border-b">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Panel de Control</h1>
                    <p className="text-sm text-muted-foreground">
                        Bienvenido, {user?.username}
                    </p>
                </div>
            </header>

            <main className="flex-1 overflow-auto p-6 bg-background">
                <Outlet />
            </main>
            </div>
        </SidebarProvider>
    )
}