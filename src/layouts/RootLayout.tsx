import { AuthProvider } from '@/context/AuthProvider';
import { Outlet } from '@tanstack/react-router';

export const RootLayout = () => {
    return (
        <div className="app">
            <AuthProvider>
                <Outlet />
            </AuthProvider>
        </div>
    );
};