document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // Analytics (GA4). Live domain only, so previews and local runs don't count.
  // Events carry a name only: never send guest details.
  // ==========================================
  const GA_ID = 'G-7S6KHMRDKY';
  if (location.hostname === 'www.hotelhavenandaman.com') {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(tag);
  }
  const track = (name) => window.gtag?.('event', name);

  document.addEventListener('click', (e) => {
    const href = e.target.closest('a')?.getAttribute('href') || '';
    if (href.startsWith('tel:')) track('click_call');
    else if (href.startsWith('https://wa.me/')) track('click_whatsapp');
    else if (href.includes('maps.app.goo.gl')) track('click_directions');
  });

  // ==========================================
  // 0. WhatsApp enquiries
  // ==========================================
  const WHATSAPP_URL = 'https://wa.me/919434270555';
  const whatsappLink = (lines) => `${WHATSAPP_URL}?text=${encodeURIComponent(lines.join('\n'))}`;

  // '2027-01-10' -> '10 Jan 2027'. Parsed as UTC so the day never shifts.
  const niceDate = (value) => value
    ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : '';

  // Opens a prefilled chat. Empty fields are left out of the message.
  function sendEnquiry(fields, checkin, checkout) {
    if (checkin && checkout && checkout <= checkin) {
      alert('Please choose a check-out date after your check-in date.');
      return;
    }
    const details = [...fields, ['Check-in', niceDate(checkin)], ['Check-out', niceDate(checkout)]]
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`);
    track('submit_enquiry');
    window.location.href = whatsappLink(["Hi Hotel Haven, I'd like to check availability.", ...details]);
  }

  const selectedText = (select) => select ? select.options[select.selectedIndex].text : '';
  // Only room detail pages have the booking widget, so their heading is the room name.
  const pageRoom = document.querySelector('.widget-booking-form') ? document.querySelector('h1')?.textContent.trim() : '';

  const floatBtn = document.createElement('a');
  floatBtn.className = 'wa-float';
  floatBtn.href = whatsappLink([`Hi Hotel Haven, I'd like to check availability${pageRoom ? ` for the ${pageRoom}` : ''}.`]);
  floatBtn.target = '_blank';
  floatBtn.rel = 'noopener';
  floatBtn.setAttribute('aria-label', 'Chat with Hotel Haven on WhatsApp');
  floatBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.6 1 2.8.1.2 1.9 2.9 4.6 4 1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3z"/></svg>';
  document.body.appendChild(floatBtn);

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const field = (name) => contactForm.elements[name].value.trim();
      sendEnquiry([
        ['Name', field('name')],
        ['Phone', field('phone')],
        ['Email', field('email')],
        ['Room', selectedText(contactForm.elements.roomType)],
        ['Guests', selectedText(contactForm.elements.guests)],
        ['Message', field('message')],
      ], field('checkin'), field('checkout'));
    });
    contactForm.querySelector('button[type="submit"]').textContent = 'Send on WhatsApp';
  }

  // ==========================================
  // 1. Navbar Scroll Effect & Mobile Menu Toggle
  // ==========================================
  const navbar = document.getElementById('navbar') || document.querySelector('.navbar');
  const menuToggle = document.getElementById('menuToggle') || document.getElementById('navToggle') || document.querySelector('.menu-toggle');
  const navLinks = document.getElementById('navLinks') || document.getElementById('navMenu') || document.querySelector('.nav-menu');

  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      menuToggle.classList.toggle('active');
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.classList.remove('active');
      });
    });
  }

  // Hero Contact Us button — scrolls to contact section & opens dialer
  const heroContactBtn = document.getElementById('heroSecondaryBtn');
  if (heroContactBtn) {
    heroContactBtn.addEventListener('click', (e) => {
      e.preventDefault();
      track('click_call');
      window.open('tel:+918900911010', '_self');
      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // ==========================================
  // 2. Products Slider / Carousel (Card Switching)
  // ==========================================
  const sliderTrack = document.getElementById('sliderTrack');
  const prevSlide = document.getElementById('prevSlide');
  const nextSlide = document.getElementById('nextSlide');
  const sliderDots = document.querySelectorAll('.slider-dot');
  const productCards = document.querySelectorAll('.product-card');

  if (sliderTrack && prevSlide && nextSlide && productCards.length > 0 && sliderDots.length > 0) {
    let currentSlide = 0;
    const totalSlides = productCards.length;

    function updateSlider() {
      // Only apply slide translation if viewport width is less than or equal to 992px
      if (window.innerWidth <= 992) {
        sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
      } else {
        sliderTrack.style.transform = 'none';
      }

      // Update dots
      sliderDots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
      });
    }

    nextSlide.addEventListener('click', () => {
      if (currentSlide < totalSlides - 1) {
        currentSlide++;
      } else {
        currentSlide = 0; // wrap around
      }
      updateSlider();
    });

    prevSlide.addEventListener('click', () => {
      if (currentSlide > 0) {
        currentSlide--;
      } else {
        currentSlide = totalSlides - 1; // wrap around
      }
      updateSlider();
    });

    sliderDots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        currentSlide = index;
        updateSlider();
      });
    });

    // Re-evaluate on window resize
    window.addEventListener('resize', updateSlider);
  }

  // ==========================================
  // 3. FAQ Accordion Animation & Toggles
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close other items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
      });

      // Toggle current item
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // ==========================================
  // 4. Pricing Package Price Selector
  // ==========================================
  const packageSelect = document.getElementById('packageSelect');
  const priceAmount = document.getElementById('priceAmount');
  const extraMattressGroup = document.getElementById('extraMattressGroup');
  const cartExtraMattress = document.getElementById('cartExtraMattress');
  let currentBasePrice = 2500;

  function updatePricingDisplay() {
    const selectedOption = packageSelect.options[packageSelect.selectedIndex];
    const basePrice = parseInt((selectedOption.getAttribute('data-price') || '0').replace(/,/g, '')) || 0;
    const extraPrice = parseInt((selectedOption.getAttribute('data-extra') || '0').replace(/,/g, '')) || 0;
    currentBasePrice = basePrice;

    // Show extra mattress checkbox only for rooms that offer it (data-extra > 0)
    if (extraMattressGroup) {
      if (extraPrice > 0) {
        extraMattressGroup.style.display = 'block';
      } else {
        extraMattressGroup.style.display = 'none';
        if (cartExtraMattress) cartExtraMattress.checked = false;
      }
    }

    // Calculate displayed price
    const mattressAddon = cartExtraMattress && cartExtraMattress.checked ? extraPrice : 0;
    const displayPrice = basePrice + mattressAddon;
    priceAmount.textContent = displayPrice.toLocaleString('en-IN');
  }

  if (packageSelect && priceAmount) {
    packageSelect.addEventListener('change', updatePricingDisplay);

    if (cartExtraMattress) {
      cartExtraMattress.addEventListener('change', updatePricingDisplay);
    }

    // Initial state
    updatePricingDisplay();
  }

  // ==========================================
  // 5. Scroll Reveal Intersection Observer
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal-element');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // trigger animation only once
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // ==========================================
  // 6. Interactive Form Handling (Lead & Pricing)
  // ==========================================
  const freebieForm = document.getElementById('freebieForm');
  const buyNowBtn = document.getElementById('buyNowBtn');

  // If the email cannot be sent, hand the visitor the PDF instead of an error.
  function openGuide() {
    alert("We couldn't email the guide just now, so we're opening it here instead.");
    track('download_guide');
    window.location.href = '/island-guide-2026.pdf';
  }

  if (freebieForm) {
    freebieForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('freebieEmail').value;
      const name = document.getElementById('freebieName').value;
      const submitBtn = document.getElementById('freebieSubmitBtn');
      const originalText = submitBtn.textContent;

      submitBtn.textContent = 'Sending Guide...';
      submitBtn.disabled = true;

      try {
        const formData = new URLSearchParams({ name, email });

        const res = await fetch('/api/freebie-guide', { method: 'POST', body: formData });
        const data = await res.json();

        if (data.sent) {
          track('download_guide');
          alert(`Thank you, ${name}! Your guide has been sent to ${email}. Check your inbox (and spam folder).`);
          freebieForm.reset();
        } else {
          openGuide();
        }
      } catch {
        openGuide();
      }

      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    });
  }

  if (buyNowBtn) {
    buyNowBtn.addEventListener('click', () => {
      const room = selectedText(packageSelect).split(' — ')[0];
      const dateVal = document.getElementById('bookingDates').value;
      const checkoutVal = document.getElementById('bookingCheckout').value;

      if (!dateVal) {
        alert('Please choose a check-in date before reserving.');
        return;
      }

      const mattress = cartExtraMattress?.checked ? 'Yes' : '';
      sendEnquiry([['Room', room], ['Extra mattress', mattress]], dateVal, checkoutVal);
    });
  }

  // ==========================================
  // 7. Room Booking Calculator
  // ==========================================
  const bookingForm = document.querySelector('.widget-booking-form');
  if (bookingForm) {
    const checkinInput = bookingForm.querySelector('[name="checkin"]');
    const checkoutInput = bookingForm.querySelector('[name="checkout"]');
    const mealplanSelect = bookingForm.querySelector('[name="mealplan"]');
    const mattressCheckbox = bookingForm.querySelector('[name="extramattress"]');

    const calcNights = bookingForm.querySelector('.calc-nights');
    const calcPlanPrice = bookingForm.querySelector('.calc-plan-price');
    const calcMattressRow = bookingForm.querySelector('.calc-mattress-row');
    const calcMattressPrice = bookingForm.querySelector('.calc-mattress-price');
    const calcTotal = bookingForm.querySelector('.calc-total');

    function formatCurrency(amount) {
      return '₹' + amount.toLocaleString('en-IN');
    }

    function calculateTotal() {
      if (!checkinInput || !checkoutInput) return;
      
      const checkinDate = new Date(checkinInput.value);
      const checkoutDate = new Date(checkoutInput.value);

      let nights = 1;
      if (checkinInput.value && checkoutInput.value) {
        const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
        nights = Math.ceil(timeDiff / (1000 * 3600 * 24));
        if (nights <= 0) nights = 1;
      }

      const mealPlan = mealplanSelect ? mealplanSelect.value : 'cp';
      const isMattress = mattressCheckbox ? mattressCheckbox.checked : false;

      const basePrice = parseInt(bookingForm.getAttribute(`data-base-${mealPlan}`)) || 0;
      const mattressPrice = isMattress ? (parseInt(bookingForm.getAttribute(`data-extra-${mealPlan}`)) || 0) : 0;

      if (calcNights) calcNights.textContent = `${nights} ${nights === 1 ? 'night' : 'nights'}`;
      if (calcPlanPrice) calcPlanPrice.textContent = formatCurrency(basePrice);

      if (calcMattressRow) {
        if (isMattress && mattressPrice > 0) {
          calcMattressRow.style.display = 'flex';
          if (calcMattressPrice) calcMattressPrice.textContent = formatCurrency(mattressPrice);
        } else {
          calcMattressRow.style.display = 'none';
        }
      }

      const total = (basePrice + mattressPrice) * nights;
      if (calcTotal) calcTotal.textContent = formatCurrency(total);
    }

    if (checkinInput) checkinInput.addEventListener('change', calculateTotal);
    if (checkoutInput) checkoutInput.addEventListener('change', calculateTotal);
    if (mealplanSelect) mealplanSelect.addEventListener('change', calculateTotal);
    if (mattressCheckbox) mattressCheckbox.addEventListener('change', calculateTotal);

    // Initial check-in/check-out date defaults (tomorrow & day after tomorrow)
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);

    if (checkinInput && !checkinInput.value) {
      checkinInput.value = tomorrow.toISOString().split('T')[0];
    }
    if (checkoutInput && !checkoutInput.value) {
      checkoutInput.value = dayAfter.toISOString().split('T')[0];
    }

    calculateTotal();

    // No price in the message: the front desk confirms the rate.
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendEnquiry([
        ['Room', pageRoom],
        ['Guests', selectedText(bookingForm.elements.guests)],
        ['Meal plan', selectedText(mealplanSelect)],
        ['Extra mattress', mattressCheckbox?.checked ? 'Yes' : ''],
      ], checkinInput.value, checkoutInput.value);
    });
  }

  // ==========================================
  // 8. Room Gallery Thumbnail Switcher
  // ==========================================
  const galleryMainImg = document.querySelector('.gallery-main img');
  const thumbItems = document.querySelectorAll('.thumb-item');

  if (galleryMainImg && thumbItems.length > 0) {
    thumbItems.forEach(item => {
      item.addEventListener('click', () => {
        // Remove active class from all thumbnails
        thumbItems.forEach(t => t.classList.remove('active'));
        // Add active class to clicked thumbnail
        item.classList.add('active');
        // Switch main image source
        const newSrc = item.querySelector('img').getAttribute('src');
        galleryMainImg.setAttribute('src', newSrc);
      });
    });
  }
});
