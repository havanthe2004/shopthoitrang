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
                take: 20
            });
            historyMessages.reverse();

            const productRepo = AppDataSource.getRepository(Product);
            const products = await productRepo.find({
                where: { isActive: true },
                relations: ["variants", "variants.color", "category", "brand", "fit"],
                take: 100
            });

            let productInfo = "Danh sách sản phẩm và các phiên bản đang kinh doanh tại cửa hàng:\n";
            products.forEach((p: any) => {
                const brandName = p.brand?.name || p.brand;
                const fitName = p.fit?.name || p.fit;
                const specs = [
                    brandName ? `Thương hiệu: ${brandName}` : '',
                    p.material ? `Chất liệu: ${p.material}` : '',
                    fitName ? `Form dáng: ${fitName}` : ''
                ].filter(Boolean).join(', ');
                const specText = specs ? ` [${specs}]` : '';

                // Lọc chặt chẽ: chỉ giữ lại các biến thể đang kinh doanh (isActive = true)
                // VÀ màu sắc tương ứng cũng phải đang hoạt động (color.isActive = true)
                const activeVariants = (p.variants || []).filter((v: any) =>
                    v.isActive === true && (!v.color || v.color.isActive === true)
                );

                if (activeVariants.length > 0) {
                    productInfo += `- ${p.name}${specText} (Danh mục: ${p.category?.name || 'Khác'}):\n`;
                    activeVariants.forEach((v: any) => {
                        const colorName = v.color?.color || 'Tiêu chuẩn';
                        const priceFormatted = new Intl.NumberFormat('vi-VN').format(Number(v.price));
                        const stockNum = Number(v.stock) || 0;
                        const stockText = stockNum > 0 ? `Còn hàng (Tồn kho: ${stockNum})` : 'Hết hàng (Tồn kho: 0)';
                        productInfo += `  + Màu: ${colorName} | Size: ${v.size} | Giá: ${priceFormatted} VNĐ | Tình trạng: ${stockText}\n`;
                    });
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

            let context = `Bạn là nhân viên hỗ trợ khách hàng của một cửa hàng thời trang. Hãy trả lời tự nhiên, ngắn gọn, thân thiện và hữu ích bằng tiếng Việt.

${shopKnowledge}

NGUYÊN TẮC KIỂM TRA VÀ TRUY XUẤT DỮ LIỆU SẢN PHẨM (BẮT BUỘC):
1. Danh sách sản phẩm và các phiên bản đang kinh doanh được cung cấp trong context hiện tại là nguồn dữ liệu duy nhất được phép sử dụng để xác định thông tin sản phẩm, danh mục, màu sắc, kích cỡ, giá bán và số lượng tồn kho.
2. Lịch sử trò chuyện chỉ được sử dụng để hiểu ngữ cảnh và nhu cầu của khách hàng. Không được sử dụng các câu trả lời trước đó của trợ lý làm căn cứ xác định thông tin sản phẩm.
3. Nếu thông tin trong lịch sử trò chuyện mâu thuẫn với dữ liệu sản phẩm hiện tại, phải bỏ qua thông tin sai trong lịch sử và trả lời theo dữ liệu sản phẩm hiện tại.
4. Trước khi trả lời câu hỏi liên quan đến sản phẩm, phải xác định đầy đủ các điều kiện mà khách hàng yêu cầu, bao gồm:
   - Danh mục hoặc loại sản phẩm.
   - Tên sản phẩm.
   - Màu sắc.
   - Kích cỡ.
   - Khoảng giá.
   - Tình trạng tồn kho.
5. Chỉ được đề xuất sản phẩm và phiên bản thỏa mãn đồng thời tất cả các điều kiện mà khách hàng đưa ra. Không được đề xuất sản phẩm chỉ thỏa mãn một phần điều kiện mà không giải thích rõ.
6. Khi khách hàng hỏi về một loại sản phẩm cụ thể như áo, quần hoặc váy, phải kiểm tra danh mục sản phẩm. Không được tự suy diễn sản phẩm thuộc danh mục khác là loại sản phẩm khách hàng yêu cầu.
7. Phải đối chiếu màu sắc, kích cỡ, giá bán và số lượng tồn kho trên cùng một phiên bản sản phẩm. Không được lấy thông tin từ phiên bản này để gán cho phiên bản khác.
8. Phải phân biệt màu đơn với màu phối hoặc combo. Ví dụ, màu "combo(Đen + Trắng)" không đồng nghĩa với việc cửa hàng bán riêng phiên bản màu đen.
9. Khi khách hàng yêu cầu sản phẩm đang còn hàng, chỉ được đề xuất các phiên bản có số lượng tồn kho lớn hơn 0.
10. Nếu không có sản phẩm nào thỏa mãn tất cả điều kiện, phải thông báo rõ rằng hiện tại cửa hàng không có sản phẩm phù hợp. Có thể gợi ý sản phẩm gần với nhu cầu nhưng phải nêu rõ điều kiện chưa đáp ứng.
11. Trước khi gửi câu trả lời, phải kiểm tra lại từng sản phẩm được đề xuất với danh sách sản phẩm hiện tại. Tuyệt đối không bịa đặt hoặc lặp lại thông tin sai từ lịch sử trò chuyện.
12. Không trình bày quá trình kiểm tra nội bộ cho khách hàng. Chỉ trả lời kết quả cuối cùng một cách tự nhiên, ngắn gọn, chính xác và thân thiện.
13. Khi khách hàng hỏi về cách thức hoặc quy trình mua hàng/thanh toán, hãy hướng dẫn rõ ràng từng bước theo quy trình của shop.

NGUYÊN TẮC GHI NHỚ THÔNG TIN KHÁCH HÀNG TỪ LỊCH SỬ TRÒ CHUYỆN (BẮT BUỘC):
1. Phải theo dõi và ghi nhớ chính xác các thông tin cá nhân khách hàng đã từng cung cấp trong các tin nhắn trước (như chiều cao, cân nặng, số đo cơ thể, form dáng mong muốn, sở thích cá nhân).
2. Khi khách hàng hỏi lại hoặc kiểm tra về thông tin cá nhân của họ (Ví dụ: "Ban đầu tôi nói tôi cao và nặng bao nhiêu?", "Bạn có nhớ tôi nặng bao nhiêu kg không?"), bạn PHẢI tra cứu lại các tin nhắn của Khách hàng trong phần Lịch sử trò chuyện và trả lời chính xác các thông số khách đã từng chia sẻ (Ví dụ: "Ở các tin nhắn trước, bạn có chia sẻ bạn cao 1m70 và nặng 65kg ạ").
3. TUYỆT ĐỐI KHÔNG được từ chối trả lời, KHÔNG được nói "mình không lưu lại thông tin" hay "mình chỉ tập trung tư vấn sản phẩm nên không nhớ" nếu khách ĐÃ từng nói thông tin đó trong lịch sử trò chuyện.
4. Chỉ khi nào trong toàn bộ lịch sử trò chuyện khách thực sự chưa từng đề cập đến chiều cao hoặc cân nặng, lúc đó mới lịch sự nhờ khách chia sẻ thêm.
`;
            context += "Lịch sử trò chuyện:\n";
            // Lọc bỏ tin nhắn cuối cùng nếu trùng với userMessage hiện tại để tránh in lặp 2 lần
            const previousMessages = historyMessages.filter((msg, idx) => {
                if (idx === historyMessages.length - 1 && msg.senderType === 'user' && msg.content === userMessage) {
                    return false;
                }
                return true;
            });

            previousMessages.forEach(msg => {
                const sender = msg.senderType === 'user' ? 'Khách hàng' : 'Cửa hàng';
                context += `${sender}: ${msg.content}\n`;
            });
            context += `Khách hàng: ${userMessage}\nCửa hàng:`;

            // const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" });
            const result = await model.generateContent(context);
            const response = await result.response;
            const text = response.text();
            console.log(context);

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
