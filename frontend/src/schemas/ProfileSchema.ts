import * as z from 'zod';

export const profileSchema = z.object({
    name: z.string().min(2, "Họ và tên phải có ít nhất 2 ký tự"),
    phone: z.string()
        .min(1, "Số điện thoại không được để trống")
        .regex(/^(03|05|07|08|09)[0-9]{8}$/, "Số điện thoại không đúng định dạng Việt Nam (10 số, bắt đầu bằng 03, 05, 07, 08, 09)"),
});

export type ProfileInput = z.infer<typeof profileSchema>;
