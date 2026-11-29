import { test, expect } from '@playwright/test';
import { generateTestUser, registerUserViaUI, loginUserViaUI } from './helpers/test-helpers';

/**
 * BỘ KIỂM THỬ XÁC THỰC NGƯỜI DÙNG (AUTHENTICATION)
 * Đề tài: Website Thương mại Điện tử Thời trang tích hợp Trợ lý ảo AI
 * Tác giả: Hà Văn Thế - MSV: 2221050098
 */

test.describe('Phân hệ Xác thực: Đăng ký & Đăng nhập (Hà Văn Thế)', () => {

  test('[AUTH-01] Đăng ký tài khoản thành công với dữ liệu hợp lệ', async ({ page }) => {
    const testUser = generateTestUser();

    await page.goto('/register');
    await page.locator('input[name="name"]').fill(testUser.name);
    await page.locator('input[name="phone"]').fill(testUser.phone);
    await page.locator('input[name="email"]').fill(testUser.email);
    await page.locator('input[name="password"]').fill(testUser.password);
    await page.locator('input[name="confirmPassword"]').fill(testUser.password);

    // Xử lý dialog thông báo đăng ký thành công
    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('thành công');
      await dialog.accept();
    });

    await page.getByRole('button', { name: 'Đăng ký ngay' }).click();

    // Xác nhận điều hướng sang trang đăng nhập sau khi tạo tài khoản
    await expect(page).toHaveURL(/.*login/, { timeout: 10000 });
  });

  test('[AUTH-02] Báo lỗi xác thực khi để trống các trường bắt buộc', async ({ page }) => {
    await page.goto('/register');
    await page.getByRole('button', { name: 'Đăng ký ngay' }).click();

    // Kiểm tra các thông báo lỗi validation hiển thị theo RegisterSchema
    await expect(page.locator('text=Họ tên không được để trống')).toBeVisible();
    await expect(page.locator('text=Số điện thoại không được để trống')).toBeVisible();
    await expect(page.locator('text=Email không được để trống')).toBeVisible();
    await expect(page.locator('text=Mật khẩu không được để trống')).toBeVisible();
  });

  test('[AUTH-03] Báo lỗi khi mật khẩu xác nhận không khớp', async ({ page }) => {
    const testUser = generateTestUser();

    await page.goto('/register');
    await page.locator('input[name="name"]').fill(testUser.name);
    await page.locator('input[name="phone"]').fill(testUser.phone);
    await page.locator('input[name="email"]').fill(testUser.email);
    await page.locator('input[name="password"]').fill('Password123#');
    await page.locator('input[name="confirmPassword"]').fill('PasswordKhongKhop#');

    await page.getByRole('button', { name: 'Đăng ký ngay' }).click();

    await expect(page.locator('text=Mật khẩu xác nhận không khớp')).toBeVisible();
  });

  test('[AUTH-04] Đăng nhập thành công với tài khoản người dùng hợp lệ', async ({ page }) => {
    // 1. Chuẩn bị tài khoản mới
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);

    // 2. Thực hiện đăng nhập
    await page.goto('/login');
    await page.locator('input[placeholder="example@gmail.com"]').fill(testUser.email);
    await page.locator('input[type="password"]').fill(testUser.password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    // 3. Kiểm tra đăng nhập thành công: header hiển thị lời chào hoặc tên người dùng
    await page.waitForURL('http://localhost:5173/', { timeout: 10000 });
    await expect(page.getByText('Xin chào')).toBeVisible();
  });

  test('[AUTH-05] Báo lỗi khi đăng nhập sai mật khẩu', async ({ page }) => {
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);

    await page.goto('/login');
    await page.locator('input[placeholder="example@gmail.com"]').fill(testUser.email);
    await page.locator('input[type="password"]').fill('SaiMatKhau123#');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    // Kiểm tra thông báo lỗi hiển thị
    await expect(page.locator('text=Email hoặc mật khẩu không chính xác')).toBeVisible({ timeout: 5000 });
  });

  test('[AUTH-06] Báo lỗi validate khi để trống trường đăng nhập', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    await expect(page.getByText('Vui lòng nhập email')).toBeVisible();
    await expect(page.getByText('Vui lòng nhập mật khẩu')).toBeVisible();
  });

  test('[AUTH-07] Báo lỗi khi đăng ký với email đã tồn tại trong hệ thống', async ({ page }) => {
    // 1. Tạo và đăng ký một tài khoản trước
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);

    // 2. Thử đăng ký lại với chính email vừa tạo
    await page.goto('/register');
    await page.locator('input[name="name"]').fill('Hà Văn Thế Clone');
    await page.locator('input[name="phone"]').fill(`09${Math.floor(10000000 + Math.random() * 90000000)}`);
    await page.locator('input[name="email"]').fill(testUser.email);
    await page.locator('input[name="password"]').fill('Password123#');
    await page.locator('input[name="confirmPassword"]').fill('Password123#');
    await page.getByRole('button', { name: 'Đăng ký ngay' }).click();

    // 3. Kiểm tra thông báo lỗi trùng email hiển thị
    await expect(page.locator('p.text-red-600')).toBeVisible({ timeout: 5000 });
  });

});
