import api from './adminApi'; 

export const adminProfileService = {

    getAdminProfile: async () => {
        const response = await api.get('/admin/profile/me');
        return response.data;
    },


    updateAdminProfile: async (data: any) => {
        const formData = new FormData();

        if (data.username) formData.append('username', data.username);
        if (data.phone) formData.append('phone', data.phone);

        if (data.avatarFile) {
            formData.append('avatar', data.avatarFile);
        }

        if (data.oldPassword) formData.append('oldPassword', data.oldPassword);
        if (data.newPassword) formData.append('newPassword', data.newPassword);

        const response = await api.put('/admin/profile/update', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }
};