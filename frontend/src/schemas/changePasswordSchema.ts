import * as z from 'zod';

export const changePasswordSchema = z.object({
    oldPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: z.string()
        .min(8, "Mật khẩu mới phải có ít nhất 8 ký tự")
        .regex(/[A-Z]/, "Phải chứa ít nhất 1 chữ cái in hoa")
        .regex(/[a-z]/, "Phải chứa ít nhất 1 chữ cái in thường")
        .regex(/[0-9]/, "Phải chứa ít nhất 1 chữ số")
        .regex(/[^a-zA-Z0-9]/, "Phải chứa ít nhất 1 ký tự đặc biệt (@, #, $, ...)"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu mới"),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "Xác nhận mật khẩu mới không khớp",
    path: ["confirmPassword"]
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
