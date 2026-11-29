import { test, expect } from '@playwright/test';
import { generateTestUser, registerUserViaUI, loginUserViaUI } from './helpers/test-helpers';

/**
 * BỘ KIỂM THỬ LUỒNG ĐẶT HÀNG TOÀN TRÌNH (END-TO-END ORDER FLOW)
 * Đề tài: Website Thương mại Điện tử Thời trang tích hợp Trợ lý ảo AI
 * Tác giả: Hà Văn Thế - MSV: 2221050098
 * 
 * Kịch bản kiểm thử:
 * 1. Đăng ký & Đăng nhập tài khoản khách hàng mới.
 * 2. Thiết lập địa chỉ nhận hàng hợp lệ.
 * 3. Duyệt danh mục và chọn 1 sản phẩm thời trang.
 * 4. Chọn biến thể Màu sắc và Kích cỡ (Size).
 * 5. Thêm sản phẩm vào giỏ hàng.
 * 6. Vào giỏ hàng và chuyển sang trang Thanh toán (Checkout).
 * 7. Chọn phương thức thanh toán COD và xác nhận đặt hàng.
 * 8. Kiểm tra tạo đơn thành công và nhận Mã đơn hàng (#ID).
 */

test.describe('Phân hệ Bán hàng: Luồng đặt hàng E2E (Hà Văn Thế)', () => {

  test('[ORDER-01] Thực hiện trọn vẹn quy trình mua hàng và thanh toán COD thành công', async ({ page }) => {
    // Bước 1: Khởi tạo tài khoản khách hàng mới và đăng nhập
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);
    await loginUserViaUI(page, testUser.email, testUser.password);

    // Bước 2: Thiết lập sẵn địa chỉ nhận hàng mặc định cho tài khoản
    await page.evaluate(async (user) => {
      const token = localStorage.getItem('token');
      if (!token) return;
      await fetch('http://localhost:3000/api/users/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverName: user.name,
          phone: user.phone,
          province: 'Thành phố Hà Nội',
          district: 'Quận Cầu Giấy',
          ward: 'Phường Dịch Vọng Hậu',
          detailAddress: 'Số 88 Đường Cầu Giấy',
          isDefault: true
        })
      });
    }, testUser);

    // Bước 3: Truy cập trang danh sách sản phẩm hoặc trang chủ
    await page.goto('/product-list', { waitUntil: 'domcontentloaded' });

    // Chờ thẻ sản phẩm xuất hiện; nếu chưa thấy thì lấy ở trang chủ
    let productCard = page.locator('a[href^="/product/"]').first();
    const hasProduct = await productCard.isVisible({ timeout: 5000 }).catch(() => false);
    if (!hasProduct) {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      productCard = page.locator('a[href^="/product/"]').first();
    }

    await expect(productCard).toBeVisible({ timeout: 10000 });
    
    // Lấy link sản phẩm và truy cập trực tiếp để tránh sự kiện kéo trượt của Swiper Carousel
    const productHref = await productCard.getAttribute('href');
    if (productHref) {
      await page.goto(productHref, { waitUntil: 'domcontentloaded' });
    } else {
      await productCard.click();
    }

    // Bước 4: Trang chi tiết sản phẩm - Đợi nạp xong dữ liệu sản phẩm
    await page.waitForURL(/.*product\/.+/, { timeout: 10000 });
    
    // Đợi nút "Thêm vào giỏ hàng" xuất hiện (đồng nghĩa với việc trang chi tiết đã tải xong dữ liệu từ API)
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

    // Bước 5: Nhấn Thêm vào giỏ hàng
    await expect(addToCartBtn).toBeEnabled({ timeout: 5000 });
    await addToCartBtn.click();

    // Xác nhận hiển thị thông báo thêm giỏ hàng thành công
    await expect(page.locator('text=Đã thêm sản phẩm vào giỏ hàng thành công')).toBeVisible({ timeout: 7000 });

    // Bước 6: Điều hướng vào trang Giỏ hàng
    await page.goto('/cart', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');

    // Đợi sản phẩm trong giỏ hàng hiển thị
    const selectAllCheckbox = page.locator('input[type="checkbox"]').first();
    await expect(selectAllCheckbox).toBeVisible({ timeout: 10000 });
    if (!(await selectAllCheckbox.isChecked())) {
      await selectAllCheckbox.check();
    }

    // Nhấp "Tiến hành đặt hàng"
    const checkoutBtn = page.getByRole('button', { name: /Tiến hành đặt hàng/i });
    await expect(checkoutBtn).toBeEnabled();
    await checkoutBtn.click();

    // Bước 7: Trang Thanh toán (Checkout)
    await page.waitForURL(/.*checkout/, { timeout: 10000 });
    await page.waitForLoadState('networkidle');

    // Nhấn nút "Xác nhận đặt hàng" để mở popup xác nhận (nút này chỉ enable khi địa chỉ nhận hàng đã hợp lệ)
    const placeOrderBtn = page.getByRole('button', { name: /Xác nhận đặt hàng/i });
    await expect(placeOrderBtn).toBeEnabled({ timeout: 10000 });
    await placeOrderBtn.click();

    // Hộp thoại xác nhận đặt hàng xuất hiện -> Bấm "Đồng ý đặt"
    const confirmOrderBtn = page.getByRole('button', { name: /Đồng ý đặt/i });
    await expect(confirmOrderBtn).toBeVisible({ timeout: 5000 });
    await confirmOrderBtn.click();

    // Bước 8: Kiểm tra màn hình đặt hàng thành công
    await page.waitForURL(/.*order-success/, { timeout: 15000 });
    await expect(page.getByText('Đặt hàng thành công!')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Mã đơn hàng:')).toBeVisible();
  });

  test('[ORDER-02] Xem danh sách đơn hàng trong trang Lịch sử đơn hàng', async ({ page }) => {
    // 1. Đăng nhập tài khoản khách hàng
    const testUser = generateTestUser();
    await registerUserViaUI(page, testUser);
    await loginUserViaUI(page, testUser.email, testUser.password);

    // 2. Truy cập trang Lịch sử đơn hàng
    await page.goto('/my-order');
    await page.waitForLoadState('networkidle');

    // 3. Kiểm tra các tab trạng thái đơn hàng hiển thị đầy đủ
    await expect(page.locator('text=Tất cả').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Chờ xác nhận').first()).toBeVisible();
    await expect(page.locator('text=Đang giao').first()).toBeVisible();
    await expect(page.locator('text=Hoàn tất').first()).toBeVisible();
  });

});
