import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import { decodeAdminToken, isTokenExpired } from '../utils/adminTokenUtils';

interface AdminProtectedRouteProps {
    allowedRoles?: Array<'admin' | 'manager' | 'staff'>;
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ allowedRoles }) => {
    const { currentAdmin, adminToken } = useSelector((state: RootState) => state.adminAuth);
    const token = adminToken || (typeof window !== 'undefined' ? localStorage.getItem('adminAccessToken') : null);

    if (!token) {
        return <Navigate to="/admin/login" replace />;
    }

    const tokenPayload = decodeAdminToken(token);
    if (!tokenPayload || isTokenExpired(token)) {
        return <Navigate to="/admin/login" replace />;
    }

    const currentRole = currentAdmin?.role || tokenPayload.role;

    if (allowedRoles && allowedRoles.length > 0) {
        if (!allowedRoles.includes(currentRole)) {
            const fallbackPath = currentRole === 'staff' ? '/admin/products' : '/admin/dashboard';
            return <Navigate to={fallbackPath} replace />;
        }
    }

    return <Outlet />;
};

export default AdminProtectedRoute;