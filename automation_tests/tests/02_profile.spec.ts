import { test, expect } from '@playwright/test';
import { generateTestUser, registerUserViaUI, loginUserViaUI } from './helpers/test-helpers';

/**
 * BỘ KIỂM THỬ HỒ SƠ NGƯỜI DÙNG (USER PROFILE)
 * Đề tài: Website Thương mại Điện tử Thời trang tích hợp Trợ lý ảo AI
 * Tác giả: Hà Văn Thế - MSV: 2221050098
 */

test.describe('Phân hệ Hồ sơ cá nhân: Cập nhật thông tin (Hà Văn Thế)', () => {

  test('[PROFILE-01] Xem thông tin hồ sơ cá nhân sau khi đăng nhập', async ({ page }) => {
    // 1. Tạo và đăng nhập tài khoản
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);
    await loginUserViaUI(page, testUser.email, testUser.password);

    // 2. Điều hướng vào trang hồ sơ cá nhân
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    // 3. Kiểm tra hiển thị thông tin hồ sơ
    await expect(page.locator('input[name="name"]')).toHaveValue(testUser.name);
    await expect(page.locator('input[name="phone"]')).toHaveValue(testUser.phone);
  });

  test('[PROFILE-02] Cập nhật họ tên mới thành công', async ({ page }) => {
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);
    await loginUserViaUI(page, testUser.email, testUser.password);

    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    // Bấm nút "Chỉnh sửa hồ sơ"
    const editBtn = page.getByRole('button', { name: /Chỉnh sửa hồ sơ/i });
    await expect(editBtn).toBeVisible();
    await editBtn.click();

    // Nhập họ tên mới
    const updatedName = `Hà Văn Thế (Updated ${Math.floor(100 + Math.random() * 900)})`;
    const nameInput = page.locator('input[name="name"]');
    await nameInput.fill(updatedName);

    // Bấm nút "Lưu thay đổi"
    const saveBtn = page.getByRole('button', { name: /Lưu thay đổi/i });
    await expect(saveBtn).toBeVisible();
    await saveBtn.click();

    // Kiểm tra thông báo thành công hiển thị qua Toast
    await expect(page.locator('text=Cập nhật thông tin cá nhân thành công')).toBeVisible({ timeout: 5000 });

    // Kiểm tra giá trị họ tên đã được cập nhật
    await expect(page.locator('input[name="name"]')).toHaveValue(updatedName);
  });

});
