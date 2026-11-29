import { test, expect, Page } from '@playwright/test';
import path from 'path';
import { adminLoginViaUI } from './helpers/test-helpers';

/**
 * BỘ KIỂM THỬ TỰ ĐỘNG PHÂN HỆ QUẢN TRỊ: TẠO SẢN PHẨM MỚI (E2E STEPPER)
 * ĐỒ ÁN TỐT NGHIỆP: XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ THỜI TRANG TÍCH HỢP AI
 * Sinh viên thực hiện: Hà Văn Thế - MSV: 2221050098
 */

// Helper điền hợp lệ Bước 1
async function fillStep1Valid(page: Page, productName: string) {
  await page.locator('input[placeholder="Tên sản phẩm *"]').fill(productName);
  await page.locator('input[placeholder="Slug "]').fill(`slug-${Date.now()}`);

  // Chờ danh mục & thương hiệu tải từ API
  await page.waitForFunction(() => {
    const selects = Array.from(document.querySelectorAll('select'));
    const cat = selects.find(s => s.textContent?.includes('danh mục'));
    return cat && cat.options.length > 1;
  }, { timeout: 10000 }).catch(() => { });

  // Chọn thương hiệu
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

  // Chọn danh mục
  const catSelect = page.locator('select').filter({ hasText: 'danh mục' }).first();
  const catOptions = await catSelect.locator('option').all();
  if (catOptions.length > 1) {
    await catSelect.selectOption({ index: 1 });
  }
}

// Helper chuyển đến Bước 2
async function navigateToStep2(page: Page, productName: string) {
  await fillStep1Valid(page, productName);
  await page.getByRole('button', { name: /TIẾP THEO/i }).click();
  await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });
}

// Helper chuyển đến Bước 3
async function navigateToStep3(page: Page, productName: string) {
  await navigateToStep2(page, productName);
  await page.locator('input[placeholder*="Tên màu"]').first().fill('Xanh Navy');
  const imagePath = path.join(__dirname, 'avatar.png');
  await page.locator('input[type="file"]').first().setInputFiles(imagePath);
  await expect(page.locator('img[src^="blob:"]').first()).toBeVisible({ timeout: 10000 });
  await page.getByRole('button', { name: /TIẾP THEO/i }).click();
  await expect(page.locator('h2', { hasText: 'Bước 3: Biến thể & Giá' })).toBeVisible({ timeout: 10000 });
}

test.describe('Phân hệ Quản trị: Luồng Tạo sản phẩm mới (Hà Văn Thế)', () => {

  test.beforeEach(async ({ page }) => {
    // Đăng nhập quyền Quản trị viên trước mỗi kịch bản
    await adminLoginViaUI(page, 'quantrivien', '@Admin123');
  });

  // ====================================================================
  // BƯỚC 1: THÔNG TIN SẢN PHẨM & CÁC TRƯỜNG BẮT BUỘC
  // ====================================================================

  test('[PRODUCT-01] Thực hiện trọn vẹn luồng tạo sản phẩm mới thành công qua 3 bước Stepper', async ({ page }) => {
    const timestamp = Date.now();
    const productName = `Áo Polo Nam Playwright ${timestamp}`;
    const productSlug = `ao-polo-playwright-${timestamp}`;

    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    // Bước 1
    await page.locator('input[placeholder="Tên sản phẩm *"]').fill(productName);
    await page.locator('input[placeholder="Slug "]').fill(productSlug);

    await page.waitForFunction(() => {
      const selects = Array.from(document.querySelectorAll('select'));
      const cat = selects.find(s => s.textContent?.includes('danh mục'));
      return cat && cat.options.length > 1;
    }, { timeout: 10000 }).catch(() => { });

    const brandSelect = page.locator('select').filter({ hasText: 'thương hiệu' }).first();
    if ((await brandSelect.locator('option').all()).length > 1) {
      await brandSelect.selectOption({ index: 1 });
    }

    await page.locator('input[placeholder*="Chất liệu"]').fill('100% Cotton Cao Cấp');

    const fitSelect = page.locator('select').filter({ hasText: 'form dáng' }).first();
    if ((await fitSelect.locator('option').all()).length > 1) {
      await fitSelect.selectOption({ index: 1 });
    }

    await page.locator('select').filter({ hasText: 'Unisex' }).first().selectOption('unisex');

    const categorySelect = page.locator('select').filter({ hasText: 'danh mục' }).first();
    if ((await categorySelect.locator('option').all()).length > 1) {
      await categorySelect.selectOption({ index: 1 });
    }

    await page.locator('textarea[placeholder="Mô tả sản phẩm"]').fill(
      'Sản phẩm áo polo thời trang cao cấp được kiểm thử tự động thành công bởi Playwright E2E (Hà Văn Thế - 2221050098).'
    );

    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    // Bước 2
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });
    await page.locator('input[placeholder*="Tên màu"]').first().fill('Xanh Navy');
    const imagePath = path.join(__dirname, 'avatar.png');
    await page.locator('input[type="file"]').first().setInputFiles(imagePath);
    await expect(page.locator('img[src^="blob:"]').first()).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    // Bước 3
    await expect(page.locator('h2', { hasText: 'Bước 3: Biến thể & Giá' })).toBeVisible({ timeout: 10000 });
    await page.locator('input[placeholder="S, M, L..."]').first().fill('XL');
    await page.locator('input[placeholder="VD: 100000"]').first().fill('150000');
    await page.locator('input[placeholder="VD: 200000"]').first().fill('299000');
    await page.locator('input[placeholder="0"]').first().fill('100');

    await page.getByRole('button', { name: /HOÀN TẤT/i }).click();

    const modalConfirmBtn = page.getByRole('button', { name: 'Lưu sản phẩm' });
    await expect(modalConfirmBtn).toBeVisible({ timeout: 5000 });
    await modalConfirmBtn.click();

    // Xác minh kết quả
    await page.waitForURL('**/admin/products', { timeout: 15000 });
    await expect(page.locator('text=Thêm sản phẩm thành công!').first()).toBeVisible({ timeout: 5000 });

    const searchInput = page.locator('input[placeholder*="Tìm kiếm"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill(productName);
      await page.waitForTimeout(600);
    }
    await expect(page.locator(`text=${productName}`).first()).toBeVisible({ timeout: 10000 });
  });

  test('[PRODUCT-02] Báo cảnh báo validate khi để trống tên sản phẩm ở Bước 1', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('text=Vui lòng nhập tên sản phẩm!').first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible();
  });

  test('[PRODUCT-03] Báo cảnh báo validate khi chưa chọn danh mục ở Bước 1', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await page.locator('input[placeholder="Tên sản phẩm *"]').fill('Áo Kiểm Thử Thiếu Danh Mục');
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('text=Vui lòng chọn danh mục!').first()).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-04] Báo cảnh báo validate khi chưa chọn thương hiệu ở Bước 1', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await page.locator('input[placeholder="Tên sản phẩm *"]').fill('Áo Kiểm Thử Thiếu Thương Hiệu');

    // Chọn danh mục nhưng không chọn thương hiệu
    await page.waitForFunction(() => {
      const selects = Array.from(document.querySelectorAll('select'));
      const cat = selects.find(s => s.textContent?.includes('danh mục'));
      return cat && cat.options.length > 1;
    }, { timeout: 10000 }).catch(() => { });

    const categorySelect = page.locator('select').filter({ hasText: 'danh mục' }).first();
    if ((await categorySelect.locator('option').all()).length > 1) {
      await categorySelect.selectOption({ index: 1 });
    }

    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('text=Vui lòng chọn thương hiệu!').first()).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-05] Báo cảnh báo validate khi chưa chọn form dáng ở Bước 1', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await page.locator('input[placeholder="Tên sản phẩm *"]').fill('Áo Kiểm Thử Thiếu Form Dáng');

    await page.waitForFunction(() => {
      const selects = Array.from(document.querySelectorAll('select'));
      const cat = selects.find(s => s.textContent?.includes('danh mục'));
      return cat && cat.options.length > 1;
    }, { timeout: 10000 }).catch(() => { });

    // Chọn danh mục và thương hiệu
    const categorySelect = page.locator('select').filter({ hasText: 'danh mục' }).first();
    if ((await categorySelect.locator('option').all()).length > 1) {
      await categorySelect.selectOption({ index: 1 });
    }
    const brandSelect = page.locator('select').filter({ hasText: 'thương hiệu' }).first();
    if ((await brandSelect.locator('option').all()).length > 1) {
      await brandSelect.selectOption({ index: 1 });
    }

    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('text=Vui lòng chọn form dáng!').first()).toBeVisible({ timeout: 5000 });
  });

  // ====================================================================
  // BƯỚC 2: MÀU SẮC, TẢI ẢNH & THAO TÁC NHÓM MÀU
  // ====================================================================

  test('[PRODUCT-06] Báo cảnh báo validate khi để trống tên màu sắc ở Bước 2', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await fillStep1Valid(page, `Áo Test Trống Tên Màu ${Date.now()}`);
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });

    // Bỏ trống tên màu và nhấn TIẾP THEO
    await page.locator('input[placeholder*="Tên màu"]').first().clear();
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    await expect(page.locator('text=Vui lòng nhập tên cho Màu số 1').first()).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-07] Báo cảnh báo validate khi màu sắc chưa có ảnh tải lên ở Bước 2', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await fillStep1Valid(page, `Áo Test Thiếu Ảnh ${Date.now()}`);
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });

    await page.locator('input[placeholder*="Tên màu"]').first().fill('Đỏ Đô');
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();

    await expect(page.locator('text=chưa có ảnh. Vui lòng tải lên ít nhất 1 ảnh!').first()).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-08] Cảnh báo khi người dùng cố gắng xóa màu duy nhất còn lại ở Bước 2', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await fillStep1Valid(page, `Áo Test Xóa Màu Duy Nhất ${Date.now()}`);
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });

    // Khi chỉ có 1 màu, nhấn nút xóa màu (thùng rác ở góc trên card màu)
    const removeColorBtn = page.locator('button.hover\\:text-rose-500').first();
    await removeColorBtn.click();

    await expect(page.locator('text=Sản phẩm phải có ít nhất một màu sắc!').first()).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-09] Cho phép thêm nhóm màu mới và xóa màu qua Modal xác nhận ở Bước 2', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await fillStep1Valid(page, `Áo Test Thêm Xóa Màu ${Date.now()}`);
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });

    // Nhấn "Thêm màu"
    await page.getByRole('button', { name: /Thêm màu/i }).click();
    await expect(page.locator('text=MÀU #2').first()).toBeVisible({ timeout: 5000 });

    // Đặt tên cho Màu 2 để kiểm tra hiển thị trên Modal
    const colorInputs = page.locator('input[placeholder*="Tên màu"]');
    await colorInputs.nth(1).fill('Trắng Sữa');

    // Nhấn nút xóa màu số 2
    const removeBtns = page.locator('button.hover\\:text-rose-500');
    await removeBtns.nth(1).click();

    // Modal xác nhận xuất hiện
    await expect(page.locator('h3', { hasText: 'Xác nhận xóa màu' })).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Bạn có chắc chắn muốn xóa "Trắng Sữa"').first()).toBeVisible();

    // Nhấn "Xóa màu" trên Modal
    await page.getByRole('button', { name: 'Xóa màu' }).click();

    // Đã xóa màu 2, card MÀU #2 biến mất
    await expect(page.locator('text=Đã xóa "Trắng Sữa"').first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=MÀU #2')).not.toBeVisible();
  });

  test('[PRODUCT-10] Nút Quay lại từ Bước 2 về Bước 1 bảo toàn thông tin đã nhập', async ({ page }) => {
    const uniqueName = `Áo Test Quay Lại Bước 1 ${Date.now()}`;
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await fillStep1Valid(page, uniqueName);
    await page.getByRole('button', { name: /TIẾP THEO/i }).click();
    await expect(page.locator('h2', { hasText: 'Bước 2: Màu sắc & Ảnh' })).toBeVisible({ timeout: 10000 });

    // Nhấn nút QUAY LẠI (chính xác nút QUAY LẠI của Stepper)
    await page.getByRole('button', { name: 'QUAY LẠI', exact: true }).click();
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 10000 });

    // Xác nhận dữ liệu tên sản phẩm vẫn còn nguyên
    await expect(page.locator('input[placeholder="Tên sản phẩm *"]')).toHaveValue(uniqueName);
  });

  // ====================================================================
  // BƯỚC 3: BIẾN THỂ, GIÁ BÁN, KHO HÀNG & MODAL XÁC NHẬN
  // ====================================================================

  test('[PRODUCT-11] Báo cảnh báo validate khi biến thể để trống Size hoặc Giá bán <= 0 ở Bước 3', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await navigateToStep3(page, `Áo Test Validate Biến Thể ${Date.now()}`);

    // Để nguyên Size trống và nhấn HOÀN TẤT
    await page.getByRole('button', { name: /HOÀN TẤT/i }).click();

    await expect(
      page.locator('text=không hợp lệ (Vui lòng điền Size, Giá vốn > 0 và Giá bán > 0)').first()
    ).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-12] Cảnh báo khi người dùng cố gắng xóa biến thể duy nhất của màu ở Bước 3', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await navigateToStep3(page, `Áo Test Xóa Biến Thể Duy Nhất ${Date.now()}`);

    // Thử xóa biến thể duy nhất bằng nút thùng rác ở dòng biến thể
    const removeVariantBtn = page.locator('button.hover\\:text-rose-500').first();
    await removeVariantBtn.click();

    await expect(page.locator('text=Mỗi màu phải có ít nhất một biến thể!').first()).toBeVisible({ timeout: 5000 });
  });

  test('[PRODUCT-13] Cho phép thêm biến thể kích thước mới và xóa qua Modal xác nhận ở Bước 3', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    await navigateToStep3(page, `Áo Test Thêm Xóa Biến Thể ${Date.now()}`);

    // Nhấn "Thêm kích thước/giá"
    await page.getByRole('button', { name: /Thêm kích thước\/giá/i }).click();

    const sizeInputs = page.locator('input[placeholder="S, M, L..."]');
    await expect(sizeInputs).toHaveCount(2);

    // Điền size cho biến thể số 2 để kiểm tra hiển thị trên Modal xác nhận xóa
    await sizeInputs.nth(1).fill('XXL');

    // Nhấn nút xóa biến thể số 2
    const removeVariantBtns = page.locator('button.hover\\:text-rose-500');
    await removeVariantBtns.nth(1).click();

    // Modal xác nhận xóa biến thể xuất hiện
    await expect(page.locator('h3', { hasText: 'Xác nhận xóa biến thể' })).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Bạn có chắc chắn muốn xóa biến thể size "XXL"').first()).toBeVisible();

    // Nhấn "Xóa biến thể"
    await page.getByRole('button', { name: 'Xóa biến thể' }).click();

    // Xác nhận đã xóa thành công và số dòng biến thể trở về 1
    await expect(page.locator('text=Đã xóa biến thể size "XXL"').first()).toBeVisible({ timeout: 5000 });
    await expect(sizeInputs).toHaveCount(1);
  });

  test('[PRODUCT-14] Nút Hủy bỏ trong Modal xác nhận lưu sản phẩm giữ nguyên trạng thái ở Bước 3', async ({ page }) => {
    await page.goto('/admin/products/add', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h2', { hasText: 'Bước 1: Thông tin sản phẩm' })).toBeVisible({ timeout: 15000 });

    const productName = `Áo Test Hủy Modal Lưu ${Date.now()}`;
    await navigateToStep3(page, productName);

    // Điền thông tin biến thể hợp lệ
    await page.locator('input[placeholder="S, M, L..."]').first().fill('M');
    await page.locator('input[placeholder="VD: 100000"]').first().fill('120000');
    await page.locator('input[placeholder="VD: 200000"]').first().fill('250000');
    await page.locator('input[placeholder="0"]').first().fill('50');

    // Nhấn HOÀN TẤT để mở Modal
    await page.getByRole('button', { name: /HOÀN TẤT/i }).click();

    // Modal xuất hiện
    await expect(page.locator('h3', { hasText: 'Xác nhận tạo sản phẩm' })).toBeVisible({ timeout: 5000 });

    // Nhấn nút "Hủy bỏ"
    await page.getByRole('button', { name: 'Hủy bỏ' }).click();

    // Xác nhận Modal đã đóng và vẫn ở trang Bước 3
    await expect(page.locator('h3', { hasText: 'Xác nhận tạo sản phẩm' })).not.toBeVisible();
    await expect(page.locator('h2', { hasText: 'Bước 3: Biến thể & Giá' })).toBeVisible();
    expect(page.url()).toContain('/admin/products/add');
  });

});
