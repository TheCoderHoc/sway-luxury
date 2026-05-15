

    // ── State ──
    let currentStep = 1;
    let shippingData = {};
    let paymentMethod = 'card';

    // ── Init ──
    document.addEventListener('DOMContentLoaded', () => {
      updateCartCount();
      renderCheckout();

      const nav = document.getElementById('mainNav');
      window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
      });
    });

    // ── Toast ──
    function showToast(icon, title, message, isSuccess) {
      document.getElementById('toastIcon').textContent = icon;
      document.getElementById('toastTitle').textContent = title;
      document.getElementById('toastMessage').textContent = message;

      const box = document.getElementById('toastBox');
      box.className = 'toast-box' + (isSuccess ? ' success' : '');

      document.getElementById('toastOverlay').classList.add('show');
    }

    function closeToast() {
      document.getElementById('toastOverlay').classList.remove('show');
    }

    document.getElementById('toastOverlay').addEventListener('click', e => {
      if (e.target === e.currentTarget) closeToast();
    });

    // ── Render Checkout ──
    function renderCheckout() {
      const content = document.getElementById('checkoutContent');
      const cart = getCart();
      const items = cart.map(i => {
        const p = products.find(x => x.id === i.productId);
        return p ? { ...i, product: p } : null;
      }).filter(Boolean);

      if (items.length === 0 && currentStep < 3) {
        content.innerHTML = '<div class="checkout-empty"><h2>Nothing to check out</h2><p>Add some items to your cart first.</p><a href="index.html" class="btn-primary">Browse Shop</a></div>';
        return;
      }

      const promo = getPromoApplied();
      const sub = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
      const ship = sub >= 5000 ? 0 : 350;
      const disc = promo ? Math.round(sub * 0.1) : 0;
      const tot = sub - disc + ship;

      const summaryHTML = '<div class="order-sidebar"><div class="order-card"><h3>Your Order</h3><div class="order-items">' + items.map(i => '<div class="order-item"><div class="order-item-img"><img src="' + i.product.image + '" alt="' + i.product.name + '"/></div><div class="order-item-info"><div class="order-item-name">' + i.product.name + '</div><div class="order-item-qty">Qty: ' + i.quantity + '</div></div><div class="order-item-price">$' + (i.product.price * i.quantity).toLocaleString() + '</div></div>').join('') + '</div><div class="summary-rows"><div class="summary-row"><span>Subtotal</span><span>$' + sub.toLocaleString() + '</span></div>' + (promo ? '<div class="summary-row discount"><span>Discount (10%)</span><span>-$' + disc.toLocaleString() + '</span></div>' : '') + '<div class="summary-row ' + (ship === 0 ? 'free' : '') + '"><span>Shipping</span><span>' + (ship === 0 ? 'Free' : '$' + ship) + '</span></div></div><div class="summary-total"><span>Total</span><span>$' + tot.toLocaleString() + '</span></div><div class="secure-badge">🔒 Secure 256-bit SSL encrypted checkout</div></div></div>';

      if (currentStep === 1) {
        content.innerHTML = '<div class="checkout-layout"><div><div class="form-panel"><h2 class="form-section-title">Shipping Details</h2><p class="form-section-sub">Where should we send your order?</p><div class="form-row"><div class="form-group"><label class="form-label">First Name *</label><input class="form-input" id="firstName" placeholder="Firstname" value="' + (shippingData.firstName || '') + '"/></div><div class="form-group"><label class="form-label">Last Name *</label><input class="form-input" id="lastName" placeholder="Lastname" value="' + (shippingData.lastName || '') + '"/></div></div><div class="form-row full"><div class="form-group"><label class="form-label">Email Address *</label><input class="form-input" id="email" type="email" placeholder="youremail@gmail.com" value="' + (shippingData.email || '') + '"/></div></div><div class="form-row full"><div class="form-group"><label class="form-label">Phone Number</label><input class="form-input" id="phone" type="tel" placeholder="+234 800 000 0000" value="' + (shippingData.phone || '') + '"/></div></div><div class="form-row full"><div class="form-group"><label class="form-label">Street Address *</label><input class="form-input" id="address" placeholder="12 Banana Island Road" value="' + (shippingData.address || '') + '"/></div></div><div class="form-row"><div class="form-group"><label class="form-label">City *</label><input class="form-input" id="city" placeholder="Lagos" value="' + (shippingData.city || '') + '"/></div><div class="form-group"><label class="form-label">State / Region</label><input class="form-input" id="state" placeholder="Lagos" value="' + (shippingData.state || '') + '"/></div></div><div class="form-row full"><div class="form-group"><label class="form-label">Country *</label><select class="form-select" id="country"><option value="" ' + (!shippingData.country ? 'selected' : '') + ' disabled>Select your country</option><option value="NG" ' + (shippingData.country === 'NG' ? 'selected' : '') + '>Nigeria</option><option value="GH" ' + (shippingData.country === 'GH' ? 'selected' : '') + '>Ghana</option><option value="KE" ' + (shippingData.country === 'KE' ? 'selected' : '') + '>Kenya</option><option value="ZA" ' + (shippingData.country === 'ZA' ? 'selected' : '') + '>South Africa</option><option value="ET" ' + (shippingData.country === 'ET' ? 'selected' : '') + '>Ethiopia</option><option value="TZ" ' + (shippingData.country === 'TZ' ? 'selected' : '') + '>Tanzania</option><option value="CM" ' + (shippingData.country === 'CM' ? 'selected' : '') + '>Cameroon</option><option value="SN" ' + (shippingData.country === 'SN' ? 'selected' : '') + '>Senegal</option><option value="UK" ' + (shippingData.country === 'UK' ? 'selected' : '') + '>United Kingdom</option><option value="US" ' + (shippingData.country === 'US' ? 'selected' : '') + '>United States</option><option value="other" ' + (shippingData.country === 'other' ? 'selected' : '') + '>Other</option></select></div></div><div class="form-row full"><div class="form-group"><label class="form-label">Order Notes (Optional)</label><textarea class="form-input" id="notes" placeholder="Special delivery instructions...">' + (shippingData.notes || '') + '</textarea></div></div><div class="form-actions"><a href="cart.html" class="btn-back">← Back to Cart</a><button class="btn-primary" onclick="goToPayment()">Continue to Payment</button></div></div></div>' + summaryHTML + '</div>';

      } else if (currentStep === 2) {
        content.innerHTML = '<div class="checkout-layout"><div><div class="form-panel"><h2 class="form-section-title">Payment Method</h2><p class="form-section-sub">Choose how you\'d like to pay</p><div class="payment-methods"><div class="payment-option ' + (paymentMethod === 'card' ? 'selected' : '') + '" onclick="selectPayment(\'card\')"><div class="payment-radio"><div class="payment-radio-inner"></div></div><div class="payment-label">Credit / Debit Card</div><div class="payment-icons"><span>💳</span></div></div><div class="payment-option ' + (paymentMethod === 'transfer' ? 'selected' : '') + '" onclick="selectPayment(\'transfer\')"><div class="payment-radio"><div class="payment-radio-inner"></div></div><div class="payment-label">Bank Transfer</div><div class="payment-icons"><span>🏦</span></div></div><div class="payment-option ' + (paymentMethod === 'mobile' ? 'selected' : '') + '" onclick="selectPayment(\'mobile\')"><div class="payment-radio"><div class="payment-radio-inner"></div></div><div class="payment-label">Mobile Money</div><div class="payment-icons"><span>📱</span></div></div><div class="payment-option ' + (paymentMethod === 'cod' ? 'selected' : '') + '" onclick="selectPayment(\'cod\')"><div class="payment-radio"><div class="payment-radio-inner"></div></div><div class="payment-label">Cash on Delivery</div><div class="payment-icons"><span>💵</span></div></div></div><div id="cardFields" class="card-fields" style="display:' + (paymentMethod === 'card' ? 'block' : 'none') + ';"><div class="form-row full"><div class="form-group"><label class="form-label">Card Number *</label><input class="form-input" id="cardNumber" placeholder="0000 0000 0000 0000" maxlength="19"/></div></div><div class="form-row"><div class="form-group"><label class="form-label">Expiry Date *</label><input class="form-input" id="cardExpiry" placeholder="MM / YY" maxlength="7"/></div><div class="form-group"><label class="form-label">CVV *</label><input class="form-input" id="cardCvv" placeholder="123" maxlength="4" type="password"/></div></div><div class="form-row full"><div class="form-group"><label class="form-label">Cardholder Name *</label><input class="form-input" id="cardName" placeholder="Name on card"/></div></div></div><div id="transferInfo" style="display:' + (paymentMethod === 'transfer' ? 'block' : 'none') + ';padding:22px;background:var(--cream);border:1px solid var(--gray-pale);margin-top:18px;"><p style="font-size:1.05rem;color:var(--navy);margin-bottom:14px;font-weight:300;">Transfer to the following account:</p><p style="font-size:1rem;color:var(--gray);line-height:2.2;font-weight:300;"><strong style="color:var(--navy);">Bank:</strong> First Bank of Nigeria<br><strong style="color:var(--navy);">Account:</strong> 2034567890<br><strong style="color:var(--navy);">Name:</strong> Sway Luxury Ltd<br><strong style="color:var(--navy);">Reference:</strong> Your order ID</p></div><div id="mobileInfo" style="display:' + (paymentMethod === 'mobile' ? 'block' : 'none') + ';margin-top:18px;"><div class="form-row full"><div class="form-group"><label class="form-label">Mobile Money Number *</label><input class="form-input" id="mobileNumber" placeholder="+234 800 000 0000"/></div></div><div class="form-row full"><div class="form-group"><label class="form-label">Provider *</label><select class="form-select" id="mobileProvider"><option>MTN Mobile Money</option><option>Airtel Money</option><option>M-Pesa</option><option>Orange Money</option></select></div></div></div><div class="form-actions"><button class="btn-back" onclick="goToShipping()">← Back to Shipping</button><button class="btn-primary" id="placeOrderBtn" onclick="placeOrder()">Place Order — $' + tot.toLocaleString() + '</button></div></div></div>' + summaryHTML + '</div>';

      } else if (currentStep === 3) {
        var orderId = 'SWY-' + Date.now().toString(36).toUpperCase().slice(-6);
        content.innerHTML = '<div class="confirmation"><div class="confirm-icon"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></div><h2 class="confirm-title">Thank You for Your Order!</h2><p class="confirm-sub">Your order has been placed successfully.<br>We\'ll send a confirmation email to <strong>' + shippingData.email + '</strong> shortly.</p><div class="confirm-order-id">Order ID: ' + orderId + '</div><p class="confirm-sub" style="max-width:520px;margin:0 auto 36px;">Estimated delivery: 5–10 business days within Africa, 10–18 days international.</p><div class="confirm-actions"><a href="index.html" class="btn-primary">Continue Shopping</a><a href="shop.html" class="btn-outline">Back to Home</a></div></div>';
      }

      updateProgressSteps();
    }

    // ── Progress Steps ──
    function updateProgressSteps() {
      [1, 2, 3].forEach(function (i) {
        var step = document.getElementById('step' + i);
        step.className = 'step' + (i === currentStep ? ' active' : '') + (i < currentStep ? ' done' : '');
      });

      document.getElementById('line1').className = 'step-line' + (currentStep > 1 ? ' done' : '');
      document.getElementById('line2').className = 'step-line' + (currentStep > 2 ? ' done' : '');
    }

    // ── Shipping Validation ──
    function goToPayment() {
      var required = [
        { id: 'firstName', label: 'First Name' },
        { id: 'lastName', label: 'Last Name' },
        { id: 'email', label: 'Email Address' },
        { id: 'address', label: 'Street Address' },
        { id: 'city', label: 'City' }
      ];

      var missing = [];

      required.forEach(function (f) {
        var el = document.getElementById(f.id);
        if (!el.value.trim()) {
          el.classList.add('error');
          missing.push(f.label);
        } else {
          el.classList.remove('error');
        }
      });

      var emailEl = document.getElementById('email');
      if (emailEl.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
        emailEl.classList.add('error');
        showToast('✉️', 'Invalid Email', 'Please enter a valid email address.', false);
        return;
      }

      var countryEl = document.getElementById('country');
      if (!countryEl.value) missing.push('Country');

      if (missing.length > 0) {
        showToast('⚠️', 'Missing Information', 'Please fill in: ' + missing.join(', ') + '.', false);
        return;
      }

      shippingData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        country: document.getElementById('country').value,
        notes: document.getElementById('notes').value
      };

      currentStep = 2;
      renderCheckout();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function goToShipping() {
      currentStep = 1;
      renderCheckout();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function selectPayment(method) {
      paymentMethod = method;
      renderCheckout();
    }

    // 
    // EMAILJS CONFIGURATION (UPDATED)
    // 

    var EMAILJS_PUBLIC_KEY = '7ivOx68DOXXa8lvMH';
    var EMAILJS_SERVICE_ID = 'service_7179pcq';
    var EMAILJS_OTP_TEMPLATE = 'template_y3tusek';
    var EMAILJS_RECEIPT_TEMPLATE = 'template_we6x31n';

    // Initialize EmailJS
    if (window.emailjs) {
      emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }

    // OTP state
    var generatedOTP = '';
    var otpAttempts = 0;
    var otpTimerInterval = null;

    // 
    // PAYMENT & OTP FUNCTIONS (unchanged)
    // 

    function placeOrder() {
      if (paymentMethod === 'card') {
        var fields = [
          { id: 'cardNumber', label: 'Card Number' },
          { id: 'cardExpiry', label: 'Expiry Date' },
          { id: 'cardCvv', label: 'CVV' },
          { id: 'cardName', label: 'Cardholder Name' }
        ];

        var missing = [];
        fields.forEach(function (f) {
          var el = document.getElementById(f.id);
          if (!el.value.trim()) {
            el.classList.add('error');
            missing.push(f.label);
          } else {
            el.classList.remove('error');
          }
        });

        if (missing.length > 0) {
          showToast('💳', 'Card Details Required', 'Please fill in: ' + missing.join(', ') + '.', false);
          return;
        }

        sendOTP();
        return;
      } 
      else if (paymentMethod === 'mobile') {
        var mobileEl = document.getElementById('mobileNumber');
        if (!mobileEl.value.trim()) {
          mobileEl.classList.add('error');
          showToast('📱', 'Mobile Number Required', 'Please enter your Mobile Money number.', false);
          return;
        } else {
          mobileEl.classList.remove('error');
        }
      }

      finalizeOrder();
    }

    function generateOTP() {
      var code = '';
      for (var i = 0; i < 6; i++) {
        code += Math.floor(Math.random() * 10);
      }
      return code;
    }

    function sendOTP() {
      generatedOTP = generateOTP();
      otpAttempts = 0;

      var btn = document.getElementById('placeOrderBtn');
      btn.disabled = true;
      btn.textContent = 'Sending Code...';

      document.getElementById('otpEmail').textContent = shippingData.email;

      var digits = document.querySelectorAll('.otp-digit');
      digits.forEach(d => {
        d.value = '';
        d.classList.remove('error');
      });
      document.getElementById('otpError').classList.remove('show');

      if (window.emailjs) {
        emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_OTP_TEMPLATE, {
          to_name: shippingData.firstName,
          to_email: shippingData.email,
          otp_code: generatedOTP
        }).then(
          () => {
            console.log('OTP sent successfully');
            showOTPModal();
          },
          (error) => {
            console.log('EmailJS failed, using demo mode:', error);
            console.log('DEMO OTP CODE:', generatedOTP);
            showOTPModal();
          }
        );
      } else {
        console.log('DEMO OTP CODE:', generatedOTP);
        alert('Demo Mode — Your OTP code is: ' + generatedOTP);
        showOTPModal();
      }
    }

    function showOTPModal() {
      var btn = document.getElementById('placeOrderBtn');
      btn.disabled = false;
      btn.textContent = 'Place Order';

      document.getElementById('otpOverlay').classList.add('show');
      document.querySelector('.otp-digit').focus();
      startOTPTimer(120);
    }

    function startOTPTimer(seconds) {
      clearInterval(otpTimerInterval);
      var remaining = seconds;
      var timerEl = document.getElementById('otpTimer');

      otpTimerInterval = setInterval(() => {
        var mins = Math.floor(remaining / 60);
        var secs = remaining % 60;
        timerEl.textContent = 'Code expires in ' + mins + ':' + (secs < 10 ? '0' : '') + secs;
        remaining--;

        if (remaining < 0) {
          clearInterval(otpTimerInterval);
          timerEl.textContent = 'Code expired. Please resend.';
          generatedOTP = '';
        }
      }, 1000);
    }

    function verifyOTP() {
      var digits = document.querySelectorAll('.otp-digit');
      var entered = Array.from(digits).map(d => d.value).join('');

      if (entered.length !== 6) {
        document.getElementById('otpError').textContent = 'Please enter all 6 digits.';
        document.getElementById('otpError').classList.add('show');
        return;
      }

      if (entered === generatedOTP) {
        const verifyBtn = document.getElementById('otpVerifyBtn');
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';

        clearInterval(otpTimerInterval);

        setTimeout(() => {
          verifyBtn.textContent = '✓ Verified!';
          verifyBtn.style.background = '#2ecc71';

          setTimeout(() => {
            document.getElementById('otpOverlay').classList.remove('show');
            finalizeOrder();
          }, 800);
        }, 1000);
      } else {
        otpAttempts++;
        document.getElementById('otpError').textContent = 'Invalid code. ' + (3 - otpAttempts) + ' attempts remaining.';
        document.getElementById('otpError').classList.add('show');

        digits.forEach(d => d.classList.add('error'));

        if (otpAttempts >= 3) {
          document.getElementById('otpError').textContent = 'Too many failed attempts. Please resend.';
          document.getElementById('otpVerifyBtn').disabled = true;
          generatedOTP = '';
        }
      }
    }

    function resendOTP() {
      document.getElementById('otpOverlay').classList.remove('show');
      sendOTP();
    }

    // OTP Auto-advance (kept as is)
    document.addEventListener('DOMContentLoaded', function () {
      var digits = document.querySelectorAll('.otp-digit');
      digits.forEach((digit, index) => {
        digit.addEventListener('input', function () {
          digit.classList.remove('error');
          document.getElementById('otpError').classList.remove('show');
          if (digit.value.length === 1 && index < digits.length - 1) {
            digits[index + 1].focus();
          }
        });

        digit.addEventListener('keydown', function (e) {
          if (e.key === 'Backspace' && digit.value === '' && index > 0) {
            digits[index - 1].focus();
          }
          if (e.key === 'Enter') verifyOTP();
        });

        digit.addEventListener('keypress', function (e) {
          if (!/[0-9]/.test(e.key)) e.preventDefault();
        });
      });
    });

    // ── Finalize Order ──
  // ── Finalize Order & Send Receipt ──
// ── Finalize Order & Send Receipt ──
function finalizeOrder() {
  var btn = document.getElementById('placeOrderBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Processing...';
  }

  var cart = getCart();
  var promo = getPromoApplied();
  var items = cart.map(i => {
    var p = products.find(x => x.id === i.productId);
    return p ? { name: p.name, price: p.price, qty: i.quantity } : null;
  }).filter(Boolean);

  var sub = items.reduce((s, i) => s + i.price * i.qty, 0);
  var ship = sub >= 5000 ? 0 : 350;
  var disc = promo ? Math.round(sub * 0.1) : 0;
  var tot = sub - disc + ship;
  var orderId = 'SWY-' + Date.now().toString(36).toUpperCase().slice(-6);

  var itemsList = items.map(i => 
    `${i.name} (x${i.qty}) — '$'${(i.price * i.qty).toLocaleString()}`
  ).join('\n');

  if (window.emailjs) {
    const templateParams = {
      to_name: shippingData.firstName || "Valued Customer",
      to_email: shippingData.email,
      order_id: orderId,
      customer_name: shippingData.firstName + " " + (shippingData.lastName || ""),
      delivery_address: `${shippingData.address}, ${shippingData.city}, ${shippingData.state || ''}, ${shippingData.country}`,
      order_items: itemsList,
      subtotal: "$" + sub.toLocaleString(),
      delivery_fee: ship === 0 ? "Free" : "$" + ship.toLocaleString(),
      discount: disc > 0 ? "-$" + disc.toLocaleString() : "None",
      order_total: "$" + tot.toLocaleString()
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_RECEIPT_TEMPLATE, templateParams)
      .then(
        (response) => console.log('✅ Receipt email sent successfully!', response),
        (error) => {
          console.error('❌ Receipt failed:', error);
          console.log('Sent params:', templateParams);
        }
      );
  }

  // Complete order
  setTimeout(() => {
    localStorage.removeItem('swayCart');
    localStorage.removeItem('swayPromo');
    updateCartCount();
    currentStep = 3;
    renderCheckout();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 1600);
}

