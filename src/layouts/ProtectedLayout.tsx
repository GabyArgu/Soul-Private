// src/layouts/ProtectedLayout.tsx
import { Outlet } from '@tanstack/react-router'
import { AppSidebar } from '@/components/layout/Sidebar'
import {
    SidebarProvider,
} from "@/components/ui/sidebar"
import { Toaster } from 'react-hot-toast'

export const ProtectedLayout = () => {
    return (
        <SidebarProvider>
            <Toaster />
            <AppSidebar />

            <div className="flex flex-1 flex-col">
                <main className="flex-1 overflow-auto p-6 px-12 bg-background">
                    <Outlet />
                </main>
            </div>
        </SidebarProvider>
    )
}