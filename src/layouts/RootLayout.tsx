import { Outlet } from '@tanstack/react-router';

export const RootLayout = () => {
    return (
        <div className="app">
            <Outlet />
        </div>
    );
};