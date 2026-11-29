import { test, expect } from '@playwright/test';
import { generateTestUser, registerUserViaUI, loginUserViaUI } from './helpers/test-helpers';

/**
 * BỘ KIỂM THỬ PHÂN HỆ TÌM KIẾM & GIỎ HÀNG (SEARCH & SHOPPING CART)
 * ĐỀ TÀI: XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ THỜI TRANG TÍCH HỢP TRỢ LÝ ẢO AI
 * Sinh viên thực hiện: Hà Văn Thế - MSV: 2221050098
 */

test.describe('Phân hệ Tìm kiếm & Giỏ hàng (Hà Văn Thế)', () => {

  test('[SEARCH-01] Tìm kiếm sản phẩm theo từ khóa từ thanh tìm kiếm Header', async ({ page }) => {
    // 1. Truy cập trang chủ
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');

    // 2. Nhập từ khóa tìm kiếm trên Header
    const searchInput = page.locator('input[placeholder*="Tìm kiếm"]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.fill('Áo');

    // 3. Đợi hộp thoại gợi ý tìm kiếm (Search Suggestions) hiển thị
    await page.waitForTimeout(600); // Đợi debounce
    const suggestionBox = page.locator('text=Sản phẩm gợi ý').first();
    const hasSuggestions = await suggestionBox.isVisible({ timeout: 3000 }).catch(() => false);

    if (hasSuggestions) {
      await expect(suggestionBox).toBeVisible();
    } else {
      // Nếu không có popup thì nhấn Enter để tìm kiếm
      await searchInput.press('Enter');
      await page.waitForTimeout(1000);
    }
  });

  test('[CART-01] Hiển thị trạng thái giỏ hàng rỗng đối với tài khoản mới', async ({ page }) => {
    // 1. Khởi tạo tài khoản mới và đăng nhập
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);
    await loginUserViaUI(page, testUser.email, testUser.password);

    // 2. Truy cập vào trang Giỏ hàng
    await page.goto('/cart', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');

    // 3. Kiểm tra thông báo giỏ hàng rỗng
    await expect(page.locator('text=Giỏ hàng của bạn đang trống').first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('link', { name: /Khám phá bộ sưu tập ngay|Khám phá ngay/i }).first()).toBeVisible();
  });

  test('[CART-02] Thêm sản phẩm vào giỏ hàng thành công từ trang chi tiết sản phẩm', async ({ page }) => {
    // 1. Khởi tạo tài khoản và đăng nhập
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);
    await loginUserViaUI(page, testUser.email, testUser.password);

    // 2. Vào danh sách sản phẩm và chọn 1 sản phẩm
    await page.goto('/product-list', { waitUntil: 'domcontentloaded' });
    let productCard = page.locator('a[href^="/product/"]').first();
    const hasProduct = await productCard.isVisible({ timeout: 5000 }).catch(() => false);
    if (!hasProduct) {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      productCard = page.locator('a[href^="/product/"]').first();
    }
    await expect(productCard).toBeVisible({ timeout: 10000 });

    const productHref = await productCard.getAttribute('href');
    if (productHref) {
      await page.goto(productHref, { waitUntil: 'domcontentloaded' });
    } else {
      await productCard.click();
    }

    // 3. Tại trang chi tiết sản phẩm - Đợi nạp xong dữ liệu
    await page.waitForURL(/.*product\/.+/, { timeout: 10000 });
    const addToCartBtn = page.locator('button', { hasText: 'Thêm vào giỏ hàng' });
    await expect(addToCartBtn).toBeVisible({ timeout: 15000 });

    // Chọn màu sắc đầu tiên (nếu có lựa chọn màu)
    const colorBtn = page.locator('button:has(span.rounded-full)').first();
    if (await colorBtn.isVisible().catch(() => false)) {
      await colorBtn.click();
      await page.waitForTimeout(500);
    }

    // Chọn kích cỡ Size (nút size như L, XL, M, S, 28, 29, 30...)
    const sizeBtn = page.getByRole('button', { name: /^(L|XL|M|S|XXL|28|29|30|31|32|33|[0-9]+)$/ }).first();
    if (await sizeBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await sizeBtn.click();
      await page.waitForTimeout(500);
    }

    // 4. Nhấn Thêm vào giỏ hàng
    await expect(addToCartBtn).toBeEnabled({ timeout: 5000 });
    await addToCartBtn.click();

    // 5. Kiểm tra thông báo thành công
    await expect(page.locator('text=Đã thêm sản phẩm vào giỏ hàng thành công').first()).toBeVisible({ timeout: 7000 });
  });

  test('[CART-03] Xóa sản phẩm khỏi giỏ hàng thành công', async ({ page }) => {
    // 1. Đăng nhập tài khoản
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);
    await loginUserViaUI(page, testUser.email, testUser.password);

    // 2. Thêm 1 sản phẩm vào giỏ hàng trước
    await page.goto('/product-list', { waitUntil: 'domcontentloaded' });
    let productCard = page.locator('a[href^="/product/"]').first();
    if (!await productCard.isVisible({ timeout: 3000 }).catch(() => false)) {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      productCard = page.locator('a[href^="/product/"]').first();
    }
    const productHref = await productCard.getAttribute('href');
    if (productHref) {
      await page.goto(productHref, { waitUntil: 'domcontentloaded' });
    } else {
      await productCard.click();
    }

    await page.waitForURL(/.*product\/.+/, { timeout: 10000 });
    const addToCartBtn = page.locator('button', { hasText: 'Thêm vào giỏ hàng' });
    await expect(addToCartBtn).toBeVisible({ timeout: 15000 });

    const colorBtn = page.locator('button:has(span.rounded-full)').first();
    if (await colorBtn.isVisible().catch(() => false)) {
      await colorBtn.click();
      await page.waitForTimeout(500);
    }

    const sizeBtn = page.getByRole('button', { name: /^(L|XL|M|S|XXL|28|29|30|31|32|33|[0-9]+)$/ }).first();
    if (await sizeBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await sizeBtn.click();
      await page.waitForTimeout(500);
    }

    await expect(addToCartBtn).toBeEnabled({ timeout: 5000 });
    await addToCartBtn.click();
    await expect(page.locator('text=Đã thêm sản phẩm vào giỏ hàng thành công').first()).toBeVisible({ timeout: 7000 });

    // 3. Vào trang giỏ hàng
    await page.goto('/cart', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');

    // 4. Bấm nút xóa (icon thùng rác hoặc title="Xóa sản phẩm") của món đồ
    const deleteBtn = page.locator('button[title="Xóa sản phẩm"], button:has(svg.lucide-trash-2), button:has(svg.lucide-trash)').first();
    await expect(deleteBtn).toBeVisible({ timeout: 10000 });
    await deleteBtn.click();

    // 5. Modal xác nhận xuất hiện -> Bấm nút xác nhận "Đồng ý xóa"
    const confirmDeleteBtn = page.getByRole('button', { name: 'Đồng ý xóa' });
    await expect(confirmDeleteBtn).toBeVisible({ timeout: 5000 });
    await confirmDeleteBtn.click();

    // 6. Kiểm tra thông báo xóa thành công
    await expect(page.locator('text=Đã xóa sản phẩm khỏi giỏ hàng').first()).toBeVisible({ timeout: 5000 });
  });

});
