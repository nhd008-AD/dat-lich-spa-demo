/* ============================================
   Sen Spa & Nails — JavaScript
   Xử lý toàn bộ logic phía client:
   - Danh sách dịch vụ
   - Giỏ hàng (thêm, xóa, số lượng)
   - Form đặt lịch nhiều bước
   - Gửi đơn qua WhatsApp
   ============================================ */

// =============================================
// PHẦN 1: DỮ LIỆU DỊCH VỤ
// Danh sách 6 dịch vụ mẫu của spa
// Mỗi dịch vụ có: id, tên, mô tả, giá (VNĐ), ảnh từ Unsplash
// =============================================
const SERVICES = [
  {
    id: 'nail-gel',
    name: 'Nail Gel Cao Cấp',
    desc: 'Sơn gel bền màu 3 tuần, thiết kế theo yêu cầu với hơn 200 màu sắc.',
    price: 250000,
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=300&fit=crop'
  },
  {
    id: 'nail-art',
    name: 'Nail Art Thiết Kế',
    desc: 'Vẽ nail art độc đáo, đính đá Swarovski và họa tiết thủ công tinh xảo.',
    price: 350000,
    image: 'https://images.unsplash.com/photo-1519014816548-bf779f9663f2?w=400&h=300&fit=crop'
  },
  {
    id: 'massage-body',
    name: 'Massage Body Thư Giãn',
    desc: 'Massage toàn thân 60 phút với tinh dầu thiên nhiên, giảm căng thẳng.',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop'
  },
  {
    id: 'facial-care',
    name: 'Chăm Sóc Da Mặt',
    desc: 'Liệu trình làm sạch sâu, dưỡng ẩm và massage mặt chuyên sâu 45 phút.',
    price: 380000,
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop'
  },
  {
    id: 'pedicure',
    name: 'Pedicure Spa Chân',
    desc: 'Chăm sóc chân toàn diện: ngâm chân, tẩy da chết, massage và sơn móng.',
    price: 200000,
    image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=400&h=300&fit=crop'
  },
  {
    id: 'combo-relax',
    name: 'Combo Thư Giãn Sen',
    desc: 'Gói combo: massage body + chăm sóc da mặt + nail gel — tiết kiệm 20%.',
    price: 890000,
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop'
  }
];

// Số điện thoại WhatsApp giả định của spa (định dạng quốc tế: 84 + số bỏ số 0 đầu)
const SPA_WHATSAPP = '84901234567';

// =============================================
// PHẦN 2: TRẠNG THÁI ỨNG DỤNG (STATE)
// Lưu giỏ hàng và thông tin đặt lịch trong bộ nhớ trình duyệt
// =============================================

// Giỏ hàng: mảng các object { id, name, price, image, quantity }
let cart = [];

// Bước hiện tại của form đặt lịch (1 đến 4)
let currentStep = 1;

// Thông tin đặt lịch do khách điền
const bookingData = {
  date: '',
  time: '',
  name: '',
  phone: '',
  note: ''
};

// =============================================
// PHẦN 3: THAM CHIẾU ĐẾN CÁC PHẦN TỬ HTML
// Gom tất cả phần tử DOM cần dùng vào một object để dễ quản lý
// =============================================
const DOM = {
  servicesGrid: document.getElementById('servicesGrid'),
  cartBadge: document.getElementById('cartBadge'),
  cartBtn: document.getElementById('cartBtn'),
  cartPanel: document.getElementById('cartPanel'),
  cartBody: document.getElementById('cartBody'),
  cartFooter: document.getElementById('cartFooter'),
  cartTotal: document.getElementById('cartTotal'),
  cartClose: document.getElementById('cartClose'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  overlay: document.getElementById('overlay'),
  bookingModal: document.getElementById('bookingModal'),
  bookingForm: document.getElementById('bookingForm'),
  bookingSuccess: document.getElementById('bookingSuccess'),
  bookingClose: document.getElementById('bookingClose'),
  progressFill: document.getElementById('progressFill'),
  progressSteps: document.querySelectorAll('.progress__step'),
  bookingSteps: document.querySelectorAll('.booking-step'),
  step1Content: document.getElementById('step1Content'),
  step1Error: document.getElementById('step1Error'),
  bookingDate: document.getElementById('bookingDate'),
  bookingTime: document.getElementById('bookingTime'),
  dateError: document.getElementById('dateError'),
  timeError: document.getElementById('timeError'),
  customerName: document.getElementById('customerName'),
  customerPhone: document.getElementById('customerPhone'),
  customerNote: document.getElementById('customerNote'),
  nameError: document.getElementById('nameError'),
  phoneError: document.getElementById('phoneError'),
  orderSummary: document.getElementById('orderSummary'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  confirmBtn: document.getElementById('confirmBtn'),
  newBookingBtn: document.getElementById('newBookingBtn'),
  menuBtn: document.getElementById('menuBtn'),
  mainNav: document.getElementById('mainNav')
};

// =============================================
// PHẦN 4: HÀM TIỆN ÍCH (UTILITIES)
// =============================================

/**
 * Định dạng số tiền VNĐ theo kiểu Việt Nam
 * Ví dụ: 250000 → "250.000đ"
 */
function formatPrice(amount) {
  return amount.toLocaleString('vi-VN') + 'đ';
}

/**
 * Tính tổng số lượng tất cả món trong giỏ hàng
 */
function getCartItemCount() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Tính tổng tiền của giỏ hàng
 */
function getCartTotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

/**
 * Lấy ngày hôm nay theo định dạng YYYY-MM-DD (dùng cho input date min)
 */
function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Kiểm tra số điện thoại Việt Nam hợp lệ (đúng 10 chữ số, bắt đầu bằng 0)
 */
function isValidVietnamesePhone(phone) {
  return /^0[3-9]\d{8}$/.test(phone);
}

/**
 * Hiện/ẩn thông báo lỗi dưới ô nhập
 * @param {HTMLElement} errorEl - phần tử hiển thị lỗi
 * @param {HTMLElement} inputEl - ô nhập liệu (để thêm class error)
 * @param {string} message - nội dung lỗi (chuỗi rỗng = ẩn lỗi)
 */
function showError(errorEl, inputEl, message) {
  if (message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    if (inputEl) inputEl.classList.add('error');
  } else {
    errorEl.hidden = true;
    if (inputEl) inputEl.classList.remove('error');
  }
}

// =============================================
// PHẦN 5: HIỂN THỊ DANH SÁCH DỊCH VỤ
// Tạo thẻ HTML cho từng dịch vụ và gắn sự kiện "Thêm vào giỏ"
// =============================================
function renderServices() {
  DOM.servicesGrid.innerHTML = SERVICES.map(service => `
    <article class="service-card" data-id="${service.id}">
      <img
        src="${service.image}"
        alt="${service.name}"
        class="service-card__image"
        loading="lazy"
        width="400"
        height="300"
      >
      <div class="service-card__body">
        <h3 class="service-card__name">${service.name}</h3>
        <p class="service-card__desc">${service.desc}</p>
        <div class="service-card__footer">
          <span class="service-card__price">${formatPrice(service.price)}</span>
          <button class="btn btn--primary btn--sm add-to-cart-btn" data-id="${service.id}">
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </article>
  `).join('');

  // Gắn sự kiện click cho tất cả nút "Thêm vào giỏ"
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const serviceId = btn.dataset.id;
      addToCart(serviceId);
    });
  });
}

// =============================================
// PHẦN 6: LOGIC GIỎ HÀNG
// Thêm, cập nhật số lượng, xóa món và render lại giao diện
// =============================================

/**
 * Thêm một dịch vụ vào giỏ hàng
 * Nếu đã có trong giỏ → tăng số lượng lên 1
 * Nếu chưa có → thêm mới với quantity = 1
 */
function addToCart(serviceId) {
  const service = SERVICES.find(s => s.id === serviceId);
  if (!service) return;

  const existingItem = cart.find(item => item.id === serviceId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: service.id,
      name: service.name,
      price: service.price,
      image: service.image,
      quantity: 1
    });
  }

  updateCartUI();

  // Hiệu ứng nhảy số trên badge giỏ hàng
  DOM.cartBadge.classList.add('bump');
  setTimeout(() => DOM.cartBadge.classList.remove('bump'), 300);
}

/**
 * Thay đổi số lượng một món trong giỏ (delta = +1 hoặc -1)
 * Nếu số lượng về 0 → tự động xóa món đó
 */
function updateQuantity(serviceId, delta) {
  const item = cart.find(i => i.id === serviceId);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    removeFromCart(serviceId);
  } else {
    updateCartUI();
  }
}

/**
 * Xóa hoàn toàn một món khỏi giỏ hàng
 */
function removeFromCart(serviceId) {
  cart = cart.filter(item => item.id !== serviceId);
  updateCartUI();
}

/**
 * Cập nhật toàn bộ giao diện giỏ hàng: badge, danh sách, tổng tiền
 */
function updateCartUI() {
  const count = getCartItemCount();
  DOM.cartBadge.textContent = count;
  DOM.cartTotal.textContent = formatPrice(getCartTotal());

  // Nếu giỏ trống → hiện thông báo dễ thương
  if (cart.length === 0) {
    DOM.cartBody.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty__icon">🛍️</div>
        <p class="cart-empty__text">Giỏ hàng của bạn đang trống,<br>hãy chọn dịch vụ yêu thích nhé!</p>
      </div>
    `;
    DOM.cartFooter.style.display = 'none';
    return;
  }

  DOM.cartFooter.style.display = 'block';

  // Render danh sách món trong giỏ
  DOM.cartBody.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}" class="cart-item__image" loading="lazy">
      <div class="cart-item__info">
        <p class="cart-item__name">${item.name}</p>
        <p class="cart-item__price">${formatPrice(item.price)}</p>
        <div class="cart-item__controls">
          <button class="qty-btn qty-minus" data-id="${item.id}" aria-label="Giảm số lượng">−</button>
          <span class="cart-item__qty">${item.quantity}</span>
          <button class="qty-btn qty-plus" data-id="${item.id}" aria-label="Tăng số lượng">+</button>
          <button class="cart-item__remove" data-id="${item.id}">Xóa</button>
        </div>
      </div>
    </div>
  `).join('');

  // Gắn sự kiện cho nút +/- và nút Xóa
  DOM.cartBody.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => updateQuantity(btn.dataset.id, -1));
  });
  DOM.cartBody.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => updateQuantity(btn.dataset.id, 1));
  });
  DOM.cartBody.querySelectorAll('.cart-item__remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
  });
}

// =============================================
// PHẦN 7: MỞ / ĐÓNG PANEL & MODAL
// =============================================

/** Mở panel giỏ hàng bên phải */
function openCart() {
  DOM.cartPanel.hidden = false;
  DOM.overlay.hidden = false;
  requestAnimationFrame(() => {
    DOM.cartPanel.classList.add('open');
    DOM.overlay.classList.add('visible');
  });
  document.body.style.overflow = 'hidden';
}

/** Đóng panel giỏ hàng */
function closeCart() {
  DOM.cartPanel.classList.remove('open');
  DOM.overlay.classList.remove('visible');
  setTimeout(() => {
    DOM.cartPanel.hidden = true;
    if (!DOM.bookingModal.classList.contains('open')) {
      DOM.overlay.hidden = true;
      document.body.style.overflow = '';
    }
  }, 300);
}

/** Mở modal form đặt lịch */
function openBookingModal() {
  closeCart();
  resetBookingForm();
  DOM.bookingModal.hidden = false;
  DOM.overlay.hidden = false;
  requestAnimationFrame(() => {
    DOM.bookingModal.classList.add('open');
    DOM.overlay.classList.add('visible');
  });
  document.body.style.overflow = 'hidden';
}

/** Đóng modal đặt lịch */
function closeBookingModal() {
  DOM.bookingModal.classList.remove('open');
  DOM.overlay.classList.remove('visible');
  setTimeout(() => {
    DOM.bookingModal.hidden = true;
    DOM.overlay.hidden = true;
    document.body.style.overflow = '';
  }, 300);
}

// =============================================
// PHẦN 8: FORM ĐẶT LỊCH NHIỀU BƯỚC
// Quản lý 4 bước: Dịch vụ → Ngày giờ → Liên hệ → Xác nhận
// =============================================

/**
 * Đặt lại form về bước 1, xóa dữ liệu đã nhập
 */
function resetBookingForm() {
  currentStep = 1;
  bookingData.date = '';
  bookingData.time = '';
  bookingData.name = '';
  bookingData.phone = '';
  bookingData.note = '';

  DOM.bookingForm.hidden = false;
  DOM.bookingSuccess.hidden = true;

  DOM.bookingDate.value = '';
  DOM.bookingTime.value = '';
  DOM.customerName.value = '';
  DOM.customerPhone.value = '';
  DOM.customerNote.value = '';

  // Đặt ngày tối thiểu = hôm nay (không cho chọn ngày quá khứ)
  DOM.bookingDate.min = getTodayString();

  clearAllErrors();
  updateStepUI();
}

/** Xóa tất cả thông báo lỗi trên form */
function clearAllErrors() {
  showError(DOM.step1Error, null, '');
  showError(DOM.dateError, DOM.bookingDate, '');
  showError(DOM.timeError, DOM.bookingTime, '');
  showError(DOM.nameError, DOM.customerName, '');
  showError(DOM.phoneError, DOM.customerPhone, '');
}

/**
 * Cập nhật giao diện theo bước hiện tại:
 * - Thanh tiến trình
 * - Hiện/ẩn từng bước
 * - Hiện/ẩn nút Quay lại, Tiếp theo, Xác nhận
 */
function updateStepUI() {
  // Cập nhật thanh tiến trình (25% mỗi bước)
  const progressPercent = (currentStep / 4) * 100;
  DOM.progressFill.style.width = progressPercent + '%';

  DOM.progressSteps.forEach(step => {
    const stepNum = parseInt(step.dataset.step);
    step.classList.toggle('active', stepNum <= currentStep);
  });

  // Hiện đúng bước, ẩn các bước khác
  DOM.bookingSteps.forEach(step => {
    const stepNum = parseInt(step.dataset.step);
    step.classList.toggle('active', stepNum === currentStep);
  });

  // Điều khiển nút điều hướng
  DOM.prevBtn.hidden = currentStep === 1;
  DOM.nextBtn.hidden = currentStep === 4;
  DOM.confirmBtn.hidden = currentStep !== 4;

  // Render nội dung riêng cho từng bước
  if (currentStep === 1) renderStep1();
  if (currentStep === 4) renderStep4();
}

/** Bước 1: Hiển thị danh sách dịch vụ đã chọn từ giỏ hàng */
function renderStep1() {
  if (cart.length === 0) {
    DOM.step1Content.innerHTML = '<p style="color: var(--color-text-light);">Chưa có dịch vụ nào trong giỏ hàng.</p>';
    return;
  }

  DOM.step1Content.innerHTML = `
    <div class="summary-list">
      ${cart.map(item => `
        <div class="summary-item">
          <div>
            <p class="summary-item__name">${item.name}</p>
            <p class="summary-item__detail">Số lượng: ${item.quantity}</p>
          </div>
          <span class="summary-item__price">${formatPrice(item.price * item.quantity)}</span>
        </div>
      `).join('')}
    </div>
    <div class="order-summary__total" style="margin-top: 1rem;">
      <span>Tổng cộng</span>
      <span>${formatPrice(getCartTotal())}</span>
    </div>
  `;
}

/** Bước 4: Hiển thị tóm tắt toàn bộ đơn hàng trước khi xác nhận */
function renderStep4() {
  const servicesList = cart.map(item =>
    `• ${item.name} x${item.quantity} — ${formatPrice(item.price * item.quantity)}`
  ).join('<br>');

  const formattedDate = formatDisplayDate(bookingData.date);

  DOM.orderSummary.innerHTML = `
    <div class="order-summary__section">
      <p class="order-summary__label">Dịch vụ đã chọn</p>
      <p class="order-summary__value">${servicesList}</p>
    </div>
    <div class="order-summary__section">
      <p class="order-summary__label">Ngày & giờ hẹn</p>
      <p class="order-summary__value">${formattedDate} — ${bookingData.time}</p>
    </div>
    <div class="order-summary__section">
      <p class="order-summary__label">Thông tin khách hàng</p>
      <p class="order-summary__value">
        ${bookingData.name}<br>
        ${bookingData.phone}
        ${bookingData.note ? '<br>Ghi chú: ' + bookingData.note : ''}
      </p>
    </div>
    <div class="order-summary__total">
      <span>Tổng thanh toán</span>
      <span>${formatPrice(getCartTotal())}</span>
    </div>
  `;
}

/** Chuyển ngày YYYY-MM-DD sang định dạng dd/mm/yyyy để hiển thị */
function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

// =============================================
// PHẦN 9: VALIDATE TỪNG BƯỚC
// Kiểm tra dữ liệu trước khi cho phép chuyển bước
// =============================================

/**
 * Validate bước hiện tại, trả về true nếu hợp lệ
 * Hiển thị thông báo lỗi ngay dưới ô nhập bị sai
 */
function validateCurrentStep() {
  clearAllErrors();

  switch (currentStep) {
    case 1:
      // Bước 1: Phải có ít nhất 1 dịch vụ trong giỏ
      if (cart.length === 0) {
        showError(DOM.step1Error, null, 'Vui lòng thêm ít nhất một dịch vụ vào giỏ hàng.');
        return false;
      }
      return true;

    case 2: {
      // Bước 2: Ngày và giờ bắt buộc, ngày không được trong quá khứ
      let valid = true;
      const dateVal = DOM.bookingDate.value;
      const timeVal = DOM.bookingTime.value;
      const today = getTodayString();

      if (!dateVal) {
        showError(DOM.dateError, DOM.bookingDate, 'Vui lòng chọn ngày hẹn.');
        valid = false;
      } else if (dateVal < today) {
        showError(DOM.dateError, DOM.bookingDate, 'Không thể chọn ngày trong quá khứ.');
        valid = false;
      }

      if (!timeVal) {
        showError(DOM.timeError, DOM.bookingTime, 'Vui lòng chọn giờ hẹn.');
        valid = false;
      }

      if (valid) {
        bookingData.date = dateVal;
        bookingData.time = timeVal;
      }
      return valid;
    }

    case 3: {
      // Bước 3: Họ tên bắt buộc, SĐT bắt buộc và đúng 10 số VN
      let valid = true;
      const nameVal = DOM.customerName.value.trim();
      const phoneVal = DOM.customerPhone.value.trim();

      if (!nameVal) {
        showError(DOM.nameError, DOM.customerName, 'Vui lòng nhập họ và tên.');
        valid = false;
      } else if (nameVal.length < 2) {
        showError(DOM.nameError, DOM.customerName, 'Họ tên phải có ít nhất 2 ký tự.');
        valid = false;
      }

      if (!phoneVal) {
        showError(DOM.phoneError, DOM.customerPhone, 'Vui lòng nhập số điện thoại.');
        valid = false;
      } else if (!isValidVietnamesePhone(phoneVal)) {
        showError(DOM.phoneError, DOM.customerPhone, 'Số điện thoại không hợp lệ. Vui lòng nhập đúng 10 số (bắt đầu bằng 0).');
        valid = false;
      }

      if (valid) {
        bookingData.name = nameVal;
        bookingData.phone = phoneVal;
        bookingData.note = DOM.customerNote.value.trim();
      }
      return valid;
    }

    case 4:
      return true;

    default:
      return false;
  }
}

/** Chuyển sang bước tiếp theo (sau khi validate thành công) */
function goToNextStep() {
  if (!validateCurrentStep()) return;
  if (currentStep < 4) {
    currentStep++;
    updateStepUI();
  }
}

/** Quay lại bước trước */
function goToPrevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateStepUI();
  }
}

// =============================================
// PHẦN 10: XÁC NHẬN ĐẶT LỊCH & GỬI QUA WHATSAPP
// Tạo tin nhắn tiếng Việt, mã hóa URL, mở tab mới
// =============================================

/**
 * Tạo nội dung tin nhắn WhatsApp bằng tiếng Việt có dấu
 */
function buildWhatsAppMessage() {
  const servicesText = cart.map(item =>
    `- ${item.name} x${item.quantity}: ${formatPrice(item.price * item.quantity)}`
  ).join('\n');

  const message = [
    '🌸 *ĐẶT LỊCH MỚI — Sen Spa & Nails*',
    '',
    '📋 *Dịch vụ:*',
    servicesText,
    '',
    `💰 *Tổng tiền:* ${formatPrice(getCartTotal())}`,
    '',
    `📅 *Ngày hẹn:* ${formatDisplayDate(bookingData.date)}`,
    `⏰ *Giờ hẹn:* ${bookingData.time}`,
    '',
    `👤 *Khách hàng:* ${bookingData.name}`,
    `📞 *SĐT:* ${bookingData.phone}`,
    bookingData.note ? `📝 *Ghi chú:* ${bookingData.note}` : '',
    '',
    'Vui lòng xác nhận lịch hẹn giúp em ạ!'
  ].filter(line => line !== '').join('\n');

  return message;
}

/**
 * Xử lý khi khách bấm "Xác nhận đặt lịch":
 * 1. Tạo link WhatsApp với tin nhắn đã mã hóa
 * 2. Mở tab mới (mô phỏng gửi đơn)
 * 3. Hiện màn hình thành công trên trang
 */
function confirmBooking() {
  const message = buildWhatsAppMessage();
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${SPA_WHATSAPP}?text=${encodedMessage}`;

  // Mở WhatsApp trong tab mới
  window.open(whatsappUrl, '_blank');

  // Hiện màn hình thành công, ẩn form
  DOM.bookingForm.hidden = true;
  DOM.bookingSuccess.hidden = false;
}

/**
 * Đặt lịch mới: xóa giỏ hàng, reset form, quay về bước 1
 */
function startNewBooking() {
  cart = [];
  updateCartUI();
  resetBookingForm();
}

// =============================================
// PHẦN 11: GẮN SỰ KIỆN (EVENT LISTENERS)
// Kết nối các nút bấm với hàm xử lý tương ứng
// =============================================
function initEventListeners() {
  // --- Giỏ hàng ---
  DOM.cartBtn.addEventListener('click', openCart);
  DOM.cartClose.addEventListener('click', closeCart);
  DOM.checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      openCart();
      return;
    }
    openBookingModal();
  });

  // Đóng panel/modal khi bấm overlay
  DOM.overlay.addEventListener('click', () => {
    closeCart();
    closeBookingModal();
  });

  // --- Modal đặt lịch ---
  DOM.bookingClose.addEventListener('click', closeBookingModal);
  DOM.nextBtn.addEventListener('click', goToNextStep);
  DOM.prevBtn.addEventListener('click', goToPrevStep);
  DOM.confirmBtn.addEventListener('click', confirmBooking);
  DOM.newBookingBtn.addEventListener('click', startNewBooking);

  // Xóa lỗi khi người dùng bắt đầu nhập lại
  DOM.bookingDate.addEventListener('input', () => showError(DOM.dateError, DOM.bookingDate, ''));
  DOM.bookingTime.addEventListener('input', () => showError(DOM.timeError, DOM.bookingTime, ''));
  DOM.customerName.addEventListener('input', () => showError(DOM.nameError, DOM.customerName, ''));
  DOM.customerPhone.addEventListener('input', () => {
    // Chỉ cho nhập số, tối đa 10 ký tự
    DOM.customerPhone.value = DOM.customerPhone.value.replace(/\D/g, '').slice(0, 10);
    showError(DOM.phoneError, DOM.customerPhone, '');
  });

  // --- Menu mobile ---
  DOM.menuBtn.addEventListener('click', () => {
    const isOpen = DOM.mainNav.classList.toggle('open');
    DOM.menuBtn.classList.toggle('active');
    DOM.menuBtn.setAttribute('aria-expanded', isOpen);
  });

  // Đóng menu khi bấm link điều hướng
  DOM.mainNav.querySelectorAll('.header__nav-link').forEach(link => {
    link.addEventListener('click', () => {
      DOM.mainNav.classList.remove('open');
      DOM.menuBtn.classList.remove('active');
      DOM.menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// =============================================
// PHẦN 12: KHỞI CHẠY ỨNG DỤNG
// Chạy khi trang tải xong
// =============================================
function init() {
  renderServices();
  updateCartUI();
  initEventListeners();
}

// Bắt đầu khi DOM sẵn sàng
document.addEventListener('DOMContentLoaded', init);
