import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { decodeAdminToken } from '../../admin/utils/adminTokenUtils';

export interface AdminUser {
    adminId: number;
    username: string;
    role: 'admin' | 'manager' | 'staff';
    avatar?: string;
    phone?: string;
    isActive?: boolean;
}

interface AdminAuthState {
    currentAdmin: AdminUser | null;
    adminToken: string | null;
    adminRefreshToken: string | null;
}

const getInitialAdmin = (): AdminUser | null => {
    if (typeof window === 'undefined') return null;

    const token = localStorage.getItem('adminAccessToken');
    if (!token) return null;

    const tokenPayload = decodeAdminToken(token);
    if (!tokenPayload) {
        return null;
    }

    const storedInfoStr = localStorage.getItem('adminInfo');
    let adminData: any = {};
    if (storedInfoStr) {
        try {
            adminData = JSON.parse(storedInfoStr);
            if (adminData.role) {
                delete adminData.role;
                localStorage.setItem('adminInfo', JSON.stringify(adminData));
            }
        } catch (e) {
            adminData = {};
        }
    }

    localStorage.removeItem('role');
    localStorage.removeItem('adminRole');

    return {
        ...adminData,
        adminId: tokenPayload.adminId,
        role: tokenPayload.role 
    };
};

const initialState: AdminAuthState = {
    currentAdmin: getInitialAdmin(),
    adminToken: (typeof window !== 'undefined') ? localStorage.getItem('adminAccessToken') : null,
    adminRefreshToken: (typeof window !== 'undefined') ? localStorage.getItem('adminRefreshToken') : null,
};

const adminAuthSlice = createSlice({
    name: 'adminAuth',
    initialState,
    reducers: {
        adminLoginSuccess: (state, action: PayloadAction<{ admin: any, token: string, refreshToken: string }>) => {
            const tokenPayload = decodeAdminToken(action.payload.token);
            const role = tokenPayload?.role || 'staff';

            const { role: _discardRole, ...adminWithoutRole } = action.payload.admin || {};

            state.currentAdmin = {
                ...adminWithoutRole,
                adminId: tokenPayload?.adminId || adminWithoutRole.adminId,
                role: role 
            };
            state.adminToken = action.payload.token;
            state.adminRefreshToken = action.payload.refreshToken;

            localStorage.setItem('adminInfo', JSON.stringify(adminWithoutRole));
            localStorage.setItem('adminAccessToken', action.payload.token);
            localStorage.setItem('adminRefreshToken', action.payload.refreshToken);

            localStorage.removeItem('role');
            localStorage.removeItem('adminRole');
        },

        updateAdminInfo: (state, action: PayloadAction<any>) => {
            const { role: _discardRole, ...adminWithoutRole } = action.payload || {};
            state.currentAdmin = {
                ...state.currentAdmin,
                ...adminWithoutRole,
                role: state.currentAdmin?.role || 'staff'
            };
            localStorage.setItem('adminInfo', JSON.stringify(adminWithoutRole));
        },

        updateAdminAccessToken: (state, action: PayloadAction<string>) => {
            state.adminToken = action.payload;
            localStorage.setItem('adminAccessToken', action.payload);

            const tokenPayload = decodeAdminToken(action.payload);
            if (tokenPayload?.role && state.currentAdmin) {
                state.currentAdmin.role = tokenPayload.role;
            }
        },

        adminLogout: (state) => {
            state.currentAdmin = null;
            state.adminToken = null;
            state.adminRefreshToken = null;

            localStorage.removeItem('adminInfo');
            localStorage.removeItem('adminAccessToken');
            localStorage.removeItem('adminRefreshToken');
            localStorage.removeItem('role');
            localStorage.removeItem('adminRole');
        },
    },
});

export const { adminLoginSuccess, adminLogout, updateAdminAccessToken, updateAdminInfo } = adminAuthSlice.actions;
export default adminAuthSlice.reducer;