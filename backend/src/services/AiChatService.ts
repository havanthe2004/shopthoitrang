import { GoogleGenerativeAI } from "@google/generative-ai";
import { AppDataSource } from "../config/data-source";
import { Message } from "../models/Message";
import { Product } from "../models/Product";

const apiKey = process.env.GEMINI_API_KEY as string;
const genAI = new GoogleGenerativeAI(apiKey);

export class AiChatService {
    static async generateResponse(conversationId: number, userMessage: string): Promise<string> {
        try {
            if (!apiKey) {
                return "Xin lỗi, hiện tại tính năng AI chưa được cấu hình API Key. Vui lòng liên hệ quản trị viên.";
            }

            const messageRepo = AppDataSource.getRepository(Message);
            const historyMessages = await messageRepo.find({
                where: { conversation: { id: conversationId } },
                order: { createdAt: "DESC" },
                take: 10
            });
            historyMessages.reverse();

            const productRepo = AppDataSource.getRepository(Product);
            const products = await productRepo.find({
                where: { isActive: true },
                relations: ["variants", "variants.color", "category"],
                take: 20
            });

            let productInfo = "Danh sách sản phẩm cửa hàng đang có:\n";
            products.forEach((p: any) => {
                const specs = [
                    p.brand ? `Thương hiệu: ${p.brand}` : '',
                    p.material ? `Chất liệu: ${p.material}` : '',
                    p.fit ? `Form: ${p.fit}` : ''
                ].filter(Boolean).join(', ');
                const specText = specs ? ` [${specs}]` : '';

                productInfo += `- ${p.name}${specText} (Danh mục: ${p.category?.name || 'Khác'}):\n`;
                if (p.variants && p.variants.length > 0) {
                    p.variants.forEach((v: any) => {
                        productInfo += `  + Màu ${v.color?.color || 'Mặc định'}, Size ${v.size}: Giá ${v.price} VNĐ (Tồn kho: ${v.stock > 0 ? v.stock : 'Hết hàng'})\n`;
                    });
                } else {
                    productInfo += `  + Hiện chưa có thông tin chi tiết.\n`;
                }
            });

            const shopKnowledge = `
            Thông tin cửa hàng:
            - Tên: Shop Thời Trang (Fashion Shop)
            - Chính sách: Đổi trả miễn phí trong 7 ngày nếu lỗi do nhà sản xuất. Miễn phí vận chuyển toàn quốc.
            - Phương thức thanh toán hỗ trợ: Thanh toán khi nhận hàng (COD) hoặc Thanh toán trực tuyến an toàn qua Cổng VNPay (quét mã VNPAY-QR, thẻ ATM nội địa, thẻ quốc tế).

            Quy trình hướng dẫn đặt hàng trên website:
            - Bước 1: Đăng nhập hoặc Đăng ký tài khoản (nếu là khách hàng mới).
            - Bước 2: Tìm và chọn sản phẩm ưng ý, chọn Màu sắc và Kích cỡ (Size) phù hợp, sau đó bấm "Thêm vào giỏ hàng".
            - Bước 3: Nhấp vào biểu tượng Giỏ hàng ở góc phải thanh menu, kiểm tra lại số lượng/mẫu mã và bấm "Tiến hành thanh toán".
            - Bước 4: Nhập hoặc chọn Địa chỉ nhận hàng (Họ tên người nhận, Số điện thoại, Địa chỉ chi tiết).
            - Bước 5: Chọn Phương thức thanh toán mong muốn (COD - tiền mặt khi nhận hàng, hoặc VNPAY - quét mã QR/thẻ ngân hàng) và bấm "Đặt hàng".
            - Bước 6: Sau khi đặt hàng thành công, khách hàng có thể theo dõi tiến độ xử lý và hành trình đơn hàng tại mục "Đơn hàng của tôi".
            
            ${productInfo}
            `;

            let context = `Bạn là nhân viên hỗ trợ khách hàng của một cửa hàng thời trang. Hãy trả lời tự nhiên, ngắn gọn, thân thiện và hữu ích bằng tiếng Việt.\nNhiệm vụ của bạn:\n1. Dựa vào danh sách sản phẩm để tư vấn kiểu dáng, màu sắc, size, giá và tình trạng tồn kho.\n2. Khi khách hàng hỏi về cách thức, các bước hoặc quy trình mua hàng/đặt hàng/thanh toán, hãy hướng dẫn rõ ràng, chi tiết theo quy trình đặt hàng của shop.\n3. Dựa vào thông tin cửa hàng, chính sách và sản phẩm sau để tư vấn:\n${shopKnowledge}\n\n`;
            context += "Lịch sử trò chuyện:\n";
            historyMessages.forEach(msg => {
                const sender = msg.senderType === 'user' ? 'Khách hàng' : 'Cửa hàng';
                context += `${sender}: ${msg.content}\n`;
            });
            context += `Khách hàng: ${userMessage}\nCửa hàng:`;

            // const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" });
            const result = await model.generateContent(context);
            const response = await result.response;
            const text = response.text();

            return text;
        } catch (error: any) {
            console.error("\n=== LỖI KHI GỌI AI ===");
            console.error(error?.message || error);
            console.error("======================\n");

            if (error?.message?.includes("API key not valid")) {
                return "Lỗi: API Key không hợp lệ. Vui lòng kiểm tra lại.";
            }
            return "Lỗi kết nối AI (Code đã update). Vui lòng check Terminal backend để xem chi tiết lỗi.";
        }
    }
}
