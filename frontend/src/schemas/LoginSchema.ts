import * as z from 'zod';

export const loginSchema = z.object({
    email: z.string()
        .min(1, "Vui lòng nhập email")
        .email("Email sai định dạng (ví dụ: abc@gmail.com)"),
    password: z.string()
        .min(1, "Vui lòng nhập mật khẩu")
        .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
});

export type LoginInput = z.infer<typeof loginSchema>;
