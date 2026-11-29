import { Page, expect } from '@playwright/test';

/**
 * Tiện ích hỗ trợ kiểm thử tự động (Test Helpers)
 * Tác giả: Hà Văn Thế - 2221050098
 */

export interface TestUser {
  name: string;
  phone: string;
  email: string;
  password: string;
}

/**
 * Sinh ngẫu nhiên dữ liệu người dùng mới để đảm bảo test chạy độc lập,
 * không bao giờ bị lỗi trùng email/SĐT khi chạy nhiều lần liên tiếp.
 */
export const generateTestUser = (): TestUser => {
  const timestamp = Date.now();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return {
    name: `Hà Văn Thế Test ${randomSuffix}`,
    phone: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
    email: `hathe_test_${timestamp}_${randomSuffix}@gmail.com`,
    password: 'Password123#',
  };
};

/**
 * Thực hiện đăng ký tài khoản qua giao diện người dùng
 */
export const registerUserViaUI = async (page: Page, user: TestUser) => {
  await page.goto('/register', { waitUntil: 'domcontentloaded' });

  // Điền form đăng ký
  await page.locator('input[name="name"]').fill(user.name);
  await page.locator('input[name="phone"]').fill(user.phone);
  await page.locator('input[name="email"]').fill(user.email);
  await page.locator('input[name="password"]').fill(user.password);
  await page.locator('input[name="confirmPassword"]').fill(user.password);

  // Lắng nghe hộp thoại alert ('Đăng ký thành công!')
  const dialogPromise = page.waitForEvent('dialog', { timeout: 7000 }).then(async (dialog) => {
    await dialog.accept();
  }).catch(() => {
    // Nếu không có alert dạng native dialog thì bỏ qua
  });

  await page.getByRole('button', { name: 'Đăng ký ngay' }).click();
  await dialogPromise;

  // Đợi chuyển hướng sang trang login
  await page.waitForURL('**/login', { timeout: 10000 });
};

/**
 * Thực hiện đăng nhập vào hệ thống
 */
export const loginUserViaUI = async (page: Page, email: string, password: string) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });

  await page.locator('input[placeholder="example@gmail.com"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();

  // Đợi đăng nhập thành công và chuyển về trang chủ
  await page.waitForURL('http://localhost:5173/', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
};

/**
 * Thực hiện đăng nhập vào cổng Quản trị (Admin Portal)
 */
export const adminLoginViaUI = async (page: Page, username = 'admin', password = '@Admin123') => {
  await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });

  // Nhập thông tin đăng nhập quản trị
  await page.locator('input[type="text"]').fill(username);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]').click();

  // Đợi đăng nhập thành công và chuyển ra khỏi trang /admin/login
  await page.waitForURL(url => url.pathname !== '/admin/login' && url.pathname.startsWith('/admin'), { timeout: 15000 });
  await page.waitForLoadState('networkidle');
};
