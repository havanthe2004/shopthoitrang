import * as z from 'zod';

export const addressSchema = z.object({
    receiverName: z.string().min(2, "Họ và tên người nhận phải có ít nhất 2 ký tự"),
    phone: z.string().regex(/^(03|05|07|08|09)[0-9]{8}$/, "Số điện thoại không hợp lệ (10 số, bắt đầu bằng 03, 05, 07, 08, 09)"),
    province: z.any().refine(val => val !== null && val !== undefined, "Vui lòng chọn Tỉnh / Thành phố"),
    district: z.any().refine(val => val !== null && val !== undefined, "Vui lòng chọn Quận / Huyện"),
    ward: z.any().refine(val => val !== null && val !== undefined, "Vui lòng chọn Phường / Xã"),
    detailAddress: z.string().min(5, "Vui lòng nhập địa chỉ cụ thể (tối thiểu 5 ký tự)"),
    isDefault: z.boolean().default(false)
});

export type AddressFormData = z.infer<typeof addressSchema>;
