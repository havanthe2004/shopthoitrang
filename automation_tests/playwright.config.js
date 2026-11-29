// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * CẤU HÌNH KIỂM THỬ TỰ ĐỘNG PLAYWRIGHT
 * ĐỒ ÁN TỐT NGHIỆP: XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ THỜI TRANG TÍCH HỢP AI
 * Sinh viên thực hiện: Hà Văn Thế - MSV: 2221050098
 */
export default defineConfig({
  testDir: './tests',
  /* Chạy tuần tự các file test để tránh xung đột dữ liệu trên database */
  fullyParallel: false,
  workers: 1,
  retries: 0,
  
  /* Báo cáo kết quả: xuất danh sách trực quan trên Terminal và sinh file HTML */
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  
  /* Cấu hình dùng chung */
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000,
    viewport: { width: 1280, height: 720 },
  },

  /* Mặc định chạy trên trình duyệt Chromium (Chrome) để tối ưu hiệu năng và độ ổn định */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
