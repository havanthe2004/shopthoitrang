import * as z from 'zod';

export const resetPasswordSchema = z.object({
    email: z.string().min(1),
    otpCode: z.string().length(6, "Mã OTP phải gồm 6 chữ số"),
    newPassword: z.string()
        .min(1, "Vui lòng nhập mật khẩu mới")
        .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
        .regex(/[a-z]/, "Phải chứa ít nhất 1 chữ cái thường")
        .regex(/[A-Z]/, "Phải chứa ít nhất 1 chữ cái hoa")
        .regex(/[0-9]/, "Phải chứa ít nhất 1 chữ số")
        .regex(/[^a-zA-Z0-9]/, "Phải chứa ít nhất 1 ký tự đặc biệt"),
    confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu"),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
