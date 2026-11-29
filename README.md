# 🎓 ĐỒ ÁN TỐT NGHIỆP CÔNG NGHỆ PHẦN MỀM

> **ĐỀ TÀI:** XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ NGÀNH THỜI TRANG TÍCH HỢP TRỢ LÝ ẢO AI  
> **Sinh viên thực hiện:** HÀ VĂN THẾ  
> **Mã sinh viên:** 2221050098  
> **Chuyên ngành:** Công nghệ Phần mềm – Khoa Công nghệ Thông tin  
> **Hướng đề tài:** Lập trình Full-stack Web Application & Ứng dụng Trí tuệ nhân tạo (AI)  

---

## 📌 1. Giới thiệu đề tài

Hệ thống **Website Thương mại Điện tử Ngành Thời trang tích hợp Trợ lý ảo AI** là giải pháp toàn diện cho bài toán kinh doanh thời trang trực tuyến (B2C), tập trung giải quyết các đặc thù nghiệp vụ phức tạp của ngành may mặc:
* **Quản lý sản phẩm đa biến thể (Multi-variant SKU):** Phân cấp theo Màu sắc, Kích cỡ (Size), Quản lý số lượng tồn kho và giá bán độc lập theo từng biến thể.
* **Tích hợp Trợ lý ảo AI (Google Gemini):** Tư vấn sản phẩm, kiểm tra tồn kho trực tiếp theo thời gian thực và hỗ trợ chính sách mua hàng tự động qua kỹ thuật Context Injection.
* **Tương tác Realtime:** Hỗ trợ phòng chat trực tiếp với nhân viên chăm sóc khách hàng qua giao thức WebSocket (Socket.IO).
* **Thanh toán trực tuyến bảo mật:** Tích hợp Cổng thanh toán quốc gia VNPay (mã hóa kiểm tra chữ ký số SHA512).
* **Đảm bảo chất lượng phần mềm:** Xây dựng bộ kiểm thử tự động toàn diện (End-to-End Automation Testing) với Microsoft Playwright Test.

> 📝 **Lưu ý về phạm vi đóng góp cá nhân:**  
> Đề tài có xuất phát điểm kế thừa từ ý tưởng đề tài môn học của nhóm trước đây. Trong đồ án tốt nghiệp này, sinh viên **Hà Văn Thế** đã **độc lập nghiên cứu, thiết kế lại kiến trúc, chuẩn hóa 24 bảng CSDL, lập trình toàn bộ Backend, tái cấu trúc Frontend và xây dựng bộ kiểm thử tự động**.

---

## 🛠️ 2. Kiến trúc & Ngăn xếp Công nghệ (Technology Stack)

### 🎨 Frontend (Client & Admin Portal)
* **Framework:** React 19, TypeScript, Vite.
* **Quản lý trạng thái (State Management):** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) với các slice riêng biệt: `authSlice`, `adminAuthSlice`, `cartSlice`, `orderSlice`, `adminNotificationSlice`.
* **Giao diện & Trải nghiệm (UI/UX):** Tailwind CSS, Lucide React, React Icons, Slick Carousel, Swiper, Framer Motion (hiệu ứng chuyển động).
* **Biểu đồ thống kê:** Recharts (trực quan hóa doanh thu và đơn hàng trong Admin Dashboard).
* **Xử lý Form & Kiểm thực dữ liệu:** React Hook Form kết hợp Zod schema validation.
* **Kết nối API & Realtime:** Axios (HTTP Client với cơ chế Interceptor tự động refresh token), Socket.io-client.
* **Dữ liệu hành chính:** Thư viện `sub-vn` (danh mục chuẩn Tỉnh/Thành, Quận/Huyện, Phường/Xã Việt Nam).

### ⚙️ Backend (RESTful API & Realtime Service)
* **Nền tảng:** Node.js, Express.js 5, TypeScript (`ts-node-dev`).
* **Cơ sở dữ liệu & ORM:** MySQL 8.0, TypeORM (Data Source, Repository Pattern, Quan hệ 1-N, N-N, Transaction).
* **Xác thực & Bảo mật (Auth & Security):**
  * Cơ chế JWT kép: **Access Token** (ngắn hạn) và **Refresh Token** (lưu trữ DB để cấp mới).
  * Mã hóa mật khẩu an toàn với thư viện `bcrypt`.
  * Phân quyền Role-based Access Control (RBAC): Phân tách tài khoản Người dùng (`User`) và Quản trị viên (`Admin`).
* **Xử lý File Upload:** Multer (lưu trữ ảnh sản phẩm, banner và avatar vào thư mục tĩnh an toàn).
* **Thanh toán trực tuyến:** Cổng thanh toán VNPay SDK (tạo URL, xác thực mã băm IPN/Return checksum SHA512).
* **Gửi Email tự động:** Nodemailer (SMTP gửi mã OTP xác thực và cấp lại mật khẩu).
* **Giao tiếp thời gian thực:** Socket.IO Server (kết nối phòng chat và push thông báo đơn hàng).
* **Trí tuệ nhân tạo (AI Engine):** Google Generative AI SDK (`@google/generative-ai` - Gemini Pro/Flash).

### 🧪 Kiểm thử phần mềm (Testing & QA)
* **E2E Automation Testing:** Microsoft Playwright Test (Bộ kiểm thử tự động toàn diện các phân hệ: Xác thực tài khoản, Quản lý hồ sơ cá nhân, Luồng mua hàng & Thanh toán).

---

## 🗄️ 3. Thiết kế Cơ sở Dữ liệu (24 Bảng Thực Thể)

Hệ thống được thiết kế chuẩn hóa quan hệ nhằm đáp ứng mô hình thương mại điện tử thực tế:

| Nhóm chức năng | Các bảng thực thể chính |
| :--- | :--- |
| **Xác thực & Người dùng** | `User`, `Admin`, `RefreshToken`, `AdminRefreshToken`, `Otp`, `Address` |
| **Quản lý Sản phẩm & Biến thể** | `Product`, `ProductVariant`, `ProductColor`, `ProductImage`, `Category`, `Brand`, `Fit` |
| **Bán hàng & Giỏ hàng** | `Cart`, `CartItem`, `Order`, `OrderItem`, `PaymentTransaction` |
| **Tương tác & Chăm sóc khách hàng** | `Conversation`, `Message` (Hỗ trợ lưu trữ hội thoại với AI và Nhân viên CSKH) |
| **Nội dung & Hệ thống** | `Post` (Tin tức), `Banner`, `WebsiteConfig`, `AdminLog` |

*(Chi tiết sơ đồ lớp quan hệ xem tại tệp: `SoDoLop_Chuan_UML.svg`)*

---

## 🚀 4. Hướng dẫn Cài đặt & Chạy Dự án

### Yêu cầu tiên quyết
* Node.js $\ge$ 18.x
* MySQL Server $\ge$ 8.0
* Trình duyệt Google Chrome / Microsoft Edge

---

### Bước 1: Thiết lập Cơ sở dữ liệu (MySQL)
1. Mở MySQL Workbench hoặc phpMyAdmin, tạo một database mới:
   ```sql
   CREATE DATABASE fashion_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

---

### Bước 2: Cài đặt và Khởi chạy Backend
1. Di chuyển vào thư mục backend:
   ```bash
   cd backend
   ```
2. Cài đặt các gói thư viện:
   ```bash
   npm install
   ```
3. Tạo file cấu hình môi trường:
   * Sao chép file `.env.example` thành `.env`:
     ```bash
     cp .env.example .env
     ```
   * Cập nhật thông tin kết nối MySQL (`DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`) và các khóa cấu hình cần thiết.
4. Chạy server ở chế độ phát triển (Development):
   ```bash
   npm run dev
   ```
   * *Backend sẽ khởi chạy tại: `http://localhost:3000`*
   * *TypeORM sẽ tự động đồng bộ cấu trúc bảng và seed tài khoản Admin mặc định.*

---

### Bước 3: Cài đặt và Khởi chạy Frontend
1. Di chuyển vào thư mục frontend:
   ```bash
   cd ../frontend
   ```
2. Cài đặt các gói thư viện:
   ```bash
   npm install
   ```
3. Tạo file cấu hình môi trường:
   * Sao chép file `.env.example` thành `.env`:
     ```bash
     cp .env.example .env
     ```
   * Đảm bảo biến địa chỉ server trỏ đúng cổng Backend:
     ```env
     VITE_API_BASE_URL=http://localhost:3000
     ```
4. Khởi chạy ứng dụng Frontend:
   ```bash
   npm run dev
   ```
   * *Truy cập giao diện tại: `http://localhost:5173`*

---

### Bước 4: Chạy Kiểm thử Tự động (Automation Testing với Playwright)
1. Di chuyển vào thư mục kiểm thử:
   ```bash
   cd ../automation_tests
   ```
2. Cài đặt thư viện kiểm thử:
   ```bash
   npm install
   ```
3. Cài đặt trình duyệt Playwright (nếu chạy lần đầu):
   ```bash
   npx playwright install
   ```
4. Thực thi kiểm thử:
   * Chạy toàn bộ các kịch bản test:
     ```bash
     npm test
     ```
   * Chạy với giao diện trực quan (UI Mode):
     ```bash
     npx playwright test --ui
     ```
   * Xem báo cáo kết quả kiểm thử (HTML Report):
     ```bash
     npx playwright show-report
     ```

---

## 🤖 5. Báo cáo Công bố Sử dụng AI (AI Disclosure)

Nhằm đảm bảo tính minh bạch và liêm chính học thuật trong nghiên cứu đồ án:
* **Mức độ hỗ trợ của công cụ AI sinh mã:**
  * **Frontend (khoảng 60% khởi tạo):** AI hỗ trợ tạo khung component giao diện bằng Tailwind CSS, các mẫu Form Zod schema và định nghĩa Type TypeScript. Sinh viên trực tiếp thiết kế luồng Redux Toolkit, Interceptor xử lý Refresh Token và tích hợp Socket.IO.
  * **Backend (khoảng 30% khởi tạo):** AI hỗ trợ gợi ý cấu trúc boilerplate Controller/Route; sinh viên độc lập thiết kế 24 bảng dữ liệu TypeORM, xử lý bảo mật JWT, checksum VNPay, logic kiểm tra tồn kho và thuật toán Context Injection cho Gemini.
* **Tích hợp AI trong sản phẩm:**
  * Trợ lý ảo ứng dụng Google Gemini API để tư vấn bán hàng tự động dựa trên danh mục dữ liệu thực tế trích xuất từ database.

---

## 👨‍💻 Thông tin tác giả
* **Sinh viên:** Hà Văn Thế
* **Mã sinh viên:** 2221050098
* **Email:** hathe242424@gmail.com
* **Khoa:** Công nghệ Thông tin – Bộ môn Công nghệ Phần mềm
