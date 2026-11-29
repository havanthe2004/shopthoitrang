import { test, expect } from '@playwright/test';
import path from 'path';
import { adminLoginViaUI } from './helpers/test-helpers';

/**
 * BỘ KIỂM THỬ TỰ ĐỘNG PHÂN HỆ QUẢN TRỊ: TẠO SẢN PHẨM MỚI (E2E STEPPER)
 * ĐỒ ÁN TỐT NGHIỆP: XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ THỜI TRANG TÍCH HỢP AI
 * Sinh viên thực hiện: Hà Văn Thế - MSV: 2221050098
 */

test.describe('Phân hệ Quản trị: Luồng Tạo sản phẩm mới (Hà Văn Thế)', () => {

  test.beforeEach(async ({ page }) => {
    // Đăng nhập quyền Quản trị viên trước mỗi kịch bản
    await adminLoginViaUI(page, 'quantrivien', '@Admin123');
  });

  test('[PRODUCT-01] Thực hiện trọn vẹn luồng tạo sản phẩm mới thành công qua 3 bước Stepper', async ({ page }) => {
    const timestamp = Date.now();
    const productName = `Áo Polo Nam Playwright ${timestamp}`;
    const productSlug = `ao-polo-playwright-${timestamp}`;

    // Điều hướng vào trang Tạo sản phẩm
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    // ==========================================
    // BƯỚC 1: THÔNG TIN CHUNG SẢN PHẨM
    // ==========================================
    await page.locator('input[placeholder="Tên sản phẩm *"]').fill(productName);
    await page.locator('input[placeholder="Slug "]').fill(productSlug);

    // Đợi danh mục & thương hiệu tải xong từ backend
    await page.waitForFunction(() => {
      const selects = Array.from(document.querySelectorAll('select'));
      const cat = selects.find(s => s.textContent?.includes('danh mục'));
      return cat && cat.options.length > 1;
    }, { timeout: 10000 }).catch(() => { });

    // Chọn thương hiệu (chọn option đầu tiên có dữ liệu)
    const brandSelect = page.locator('select').filter({ hasText: 'thương hiệu' }).first();
    const brandOptions = await brandSelect.locator('option').all();
    if (brandOptions.length > 1) {
      await brandSelect.selectOption({ index: 1 });
    }

    // Nhập chất liệu
    await page.locator('input[placeholder*="Chất liệu"]').fill('100% Cotton Cao Cấp');

    // Chọn form dáng
    const fitSelect = page.locator('select').filter({ hasText: 'form dáng' }).first();
    const fitOptions = await fitSelect.locator('option').all();
    if (fitOptions.length > 1) {
      await fitSelect.selectOption({ index: 1 });
    }

    // Chọn đối tượng (Unisex)
    await page.locator('select').filter({ hasText: 'Unisex' }).first().selectOption('unisex');

    // Chọn danh mục sản phẩm
    const categorySelect = page.locator('select').filter({ hasText: 'danh mục' }).first();
    const catOptions = await categorySelect.locator('option').all();
    if (catOptions.length > 1) {
      await categorySelect.selectOption({ index: 1 });
    }

    // Nhập mô tả sản phẩm
    await page.locator('textarea[placeholder="Mô tả sản phẩm"]').fill(
      'Sản phẩm áo polo thời trang cao cấp được kiểm thử tự động thành công bởi Playwright E2E (Hà Văn Thế - 2221050098).'
    );

    // Chuyển sang Bước 2
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    // ==========================================
    // BƯỚC 2: MÀU SẮC & TẢI ẢNH
    // ==========================================
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });

    // Nhập tên màu sắc
    await page.locator('input[placeholder*="Tên màu"]').first().fill('Xanh Navy');

    // Tải lên tệp hình ảnh sản phẩm
    const imagePath = path.join(__dirname, 'avatar.png');
    await page.locator('input[type="file"]').first().setInputFiles(imagePath);

    // Đợi ảnh xem trước hiển thị
    await expect(page.locator('img[src^="blob:"]').first()).toBeVisible({ timeout: 10000 });

    // Chuyển sang Bước 3
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    // ==========================================
    // BƯỚC 3: BIẾN THỂ KÍCH CỠ & GIÁ BÁN
    // ==========================================
    await expect(page.locator('h2', { hasText: 'Bước 3: Biến thể & Giá' })).toBeVisible({ timeout: 10000 });

    // Điền thông tin biến thể: Size, Giá vốn, Giá bán, Tồn kho
    await page.locator('input[placeholder="S, M, L..."]').first().fill('XL');
    await page.locator('input[placeholder="VD: 100000"]').first().fill('150000');
    await page.locator('input[placeholder="VD: 200000"]').first().fill('299000');
    await page.locator('input[placeholder="0"]').first().fill('100');

    // Nhấn nút HOÀN TẤT
    await page.getByRole('button', { name: /HOÀN TẤT/i }).click();

    // Xác nhận Modal tạo sản phẩm
    const modalConfirmBtn = page.getByRole('button', { name: 'Lưu sản phẩm' });
    await expect(modalConfirmBtn).toBeVisible({ timeout: 5000 });
    await modalConfirmBtn.click();

    // ==========================================
    // KIỂM TRA KẾT QUẢ ĐIỀU HƯỚNG & DANH SÁCH
    // ==========================================
    // Đợi chuyển hướng về trang danh sách sản phẩm
    await page.waitForURL('**/admin/products', { timeout: 15000 });
    await expect(page.locator('text=Thêm sản phẩm thành công!').first()).toBeVisible({ timeout: 5000 });

    // Tìm kiếm sản phẩm vừa tạo trong danh sách để xác minh
    const searchInput = page.locator('input[placeholder*="Tìm kiếm"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill(productName);
      await page.waitForTimeout(600); // Đợi debounce tìm kiếm
    }

    // Xác nhận tên sản phẩm hiển thị trên bảng
    await expect(page.locator(`text=${productName}`).first()).toBeVisible({ timeout: 10000 });
  });

  test('[PRODUCT-02] Báo cảnh báo validate khi để trống tên sản phẩm ở Bước 1', async ({ page }) => {
    // Điều hướng vào trang Tạo sản phẩm
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    // Không nhập tên, nhấn ngay TIẾP THEO
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    // Kiểm tra thông báo cảnh báo Toast
    await expect(page.locator('text=Vui lòng nhập tên sản phẩm!').first()).toBeVisible({ timeout: 5000 });

    // Xác nhận vẫn đang ở Bước 1
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible();
  });

  test('[PRODUCT-03] Báo cảnh báo validate khi chưa chọn danh mục ở Bước 1', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    // Chỉ nhập tên sản phẩm, bỏ trống danh mục
    await page.locator('input[placeholder="Tên sản phẩm *"]').fill('Áo Test Thiếu Danh Mục');
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    // Kiểm tra thông báo cảnh báo Toast
    await expect(page.locator('text=Vui lòng chọn danh mục!').first()).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-04] Báo cảnh báo validate khi màu sắc chưa có ảnh tải lên ở Bước 2', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    // Điền đầy đủ thông tin Bước 1
    await page.locator('input[placeholder="Tên sản phẩm *"]').fill(`Áo Test Bước 2 ${Date.now()}`);

    // Chọn danh mục, thương hiệu, form dáng
    const brandSelect = page.locator('select').filter({ hasText: 'thương hiệu' }).first();
    if ((await brandSelect.locator('option').all()).length > 1) {
      await brandSelect.selectOption({ index: 1 });
    }
    const fitSelect = page.locator('select').filter({ hasText: 'form dáng' }).first();
    if ((await fitSelect.locator('option').all()).length > 1) {
      await fitSelect.selectOption({ index: 1 });
    }
    const categorySelect = page.locator('select').filter({ hasText: 'danh mục' }).first();
    if ((await categorySelect.locator('option').all()).length > 1) {
      await categorySelect.selectOption({ index: 1 });
    }

    // Sang Bước 2
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });

    // Điền tên màu nhưng không tải ảnh
    await page.locator('input[placeholder*="Tên màu"]').first().fill('Đen');
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    // Kiểm tra thông báo cảnh báo yêu cầu tải ít nhất 1 ảnh
    await expect(page.locator('text=chưa có ảnh. Vui lòng tải lên ít nhất 1 ảnh!').first()).toBeVisible({ timeout: 5000 });
  });

});
