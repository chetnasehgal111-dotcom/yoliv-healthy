/**
 * YOLIV Healthy — Interactive Landing Page Logic
 * Handles:
 *  - Header scroll elevation & mobile menu toggle
 *  - IntersectionObserver scroll-reveal animations
 *  - Customer testimonial slider (arrows, dots, keyboard, autoplay with pause)
 *  - FAQ accordion (accessible aria-expanded state)
 *  - Product "Discover" quick-view modal & Legal Policy modals
 *  - Order Bag / Purchase Inquiry drawer with live ₹ subtotal calculation
 */

(() => {
  'use strict';

  const PRODUCTS = {
    pure: {
      id: 'pure',
      name: 'YOLIV Pure Olive Oil',
      category: 'Pure Olive Oil',
      size: '500 ml',
      price: 700,
      image: 'assets/images/pure-olive-oil.jpg',
      summary:
        'A light, versatile olive oil crafted for everyday household cooking, sautéing, and balanced daily meals.',
      details:
        'YOLIV Pure Olive Oil is presented in a 500 ml bottle priced at ₹700. In general culinary practice, Pure Olive Oil blends refined olive oil with virgin olive oil to offer a milder aroma and smooth profile well suited for warm kitchen preparation.',
      verifiedNote:
        'Additional verified origin, harvest batch, nutrition profile, and lab testing specifications will be added upon official documentation.'
    },
    'extra-virgin': {
      id: 'extra-virgin',
      name: 'YOLIV Extra Virgin Olive Oil',
      category: 'Extra Virgin Olive Oil',
      size: '500 ml',
      price: 1000,
      image: 'assets/images/extra-virgin-olive-oil.jpg',
      summary:
        'Our signature 500 ml Extra Virgin Olive Oil designed for fresh salads, delicate finishing, and flavour-forward Mediterranean dishes.',
      details:
        'YOLIV Extra Virgin Olive Oil is offered in a 500 ml bottle priced at ₹1,000. Across culinary standards, extra virgin olive oil represents the unrefined, first-tier expression of the olive fruit, prized for fresher botanical character and finishing dishes.',
      verifiedNote:
        'Additional verified origin, harvest batch, nutrition profile, and lab testing specifications will be added upon official documentation.'
    }
  };

  const LEGAL_DOCS = {
    privacy: {
      title: 'Privacy Policy (Placeholder)',
      paragraphs: [
        'This Privacy Policy placeholder outlines how YOLIV Healthy intends to handle personal information collected through inquiries, orders, and newsletter communications.',
        'Placeholder Details: Specify exact data collection practices, cookie usage, third-party payment processor compliance, data retention timelines, and customer data rights (access, correction, deletion) prior to commercial launch.',
        'Contact Placeholder: privacy@yolivhealthy.example'
      ]
    },
    terms: {
      title: 'Terms & Conditions (Placeholder)',
      paragraphs: [
        'These Terms & Conditions serve as a structured placeholder governing the use of the YOLIV Healthy website and any product purchases placed once e-commerce checkout is activated.',
        'Placeholder Details: Include governing law, pricing & currency terms (INR / ₹), order acceptance rules, cancellation windows, intellectual property notices, and liability limitations reviewed by legal counsel.',
        'All currently displayed product specifications remain limited to confirmed bottle volume (500 ml) and listed prices (₹700 and ₹1,000).'
      ]
    },
    shipping: {
      title: 'Shipping Policy (Placeholder)',
      paragraphs: [
        'This Shipping Policy placeholder reserves space for YOLIV Healthy’s verified dispatch, packaging protection, delivery timelines, and return/damage replacement terms.',
        'Placeholder Details: Insert serviceable pin codes/regions, dispatch turnaround (e.g., business days), protective glass-bottle transit packaging standards, shipping charges or free-shipping thresholds, and damaged-in-transit support instructions.',
        'Support Placeholder: care@yolivhealthy.example'
      ]
    }
  };

  // Format Indian Rupee cleanly
  const formatINR = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

  // ------------------------------------------------------------------------
  // 1. Sticky Header & Mobile Navigation
  // ------------------------------------------------------------------------
  const header = document.getElementById('site-header');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mainNav = document.getElementById('main-nav');

  const handleScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ------------------------------------------------------------------------
  // 2. Scroll Reveal Observer
  // ------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ------------------------------------------------------------------------
  // 3. Testimonial Slider
  // ------------------------------------------------------------------------
  const track = document.getElementById('testimonial-track');
  const slides = track ? Array.from(track.children) : [];
  const dotsWrap = document.getElementById('slider-dots');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  let activeSlide = 0;
  let sliderTimer = null;

  const updateSlider = (index) => {
    if (!track || !slides.length) return;
    activeSlide = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${activeSlide * 100}%)`;

    if (dotsWrap) {
      Array.from(dotsWrap.children).forEach((dot, idx) => {
        const isCurrent = idx === activeSlide;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
      });
    }
  };

  if (slides.length && dotsWrap) {
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `slider-dot${idx === 0 ? ' is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `View testimonial ${idx + 1}`);
      dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      dot.addEventListener('click', () => {
        updateSlider(idx);
        restartAutoSlide();
      });
      dotsWrap.appendChild(dot);
    });
  }

  const startAutoSlide = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sliderTimer = window.setInterval(() => updateSlider(activeSlide + 1), 6500);
  };

  const restartAutoSlide = () => {
    if (sliderTimer) clearInterval(sliderTimer);
    startAutoSlide();
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      updateSlider(activeSlide - 1);
      restartAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      updateSlider(activeSlide + 1);
      restartAutoSlide();
    });
  }

  const testimonialShell = document.getElementById('testimonial-shell');
  if (testimonialShell) {
    testimonialShell.addEventListener('mouseenter', () => {
      if (sliderTimer) clearInterval(sliderTimer);
    });
    testimonialShell.addEventListener('mouseleave', restartAutoSlide);
  }
  startAutoSlide();

  // ------------------------------------------------------------------------
  // 4. FAQ Accordion
  // ------------------------------------------------------------------------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.faq-question');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ------------------------------------------------------------------------
  // 5. Order Bag Drawer & CRO Flow
  // ------------------------------------------------------------------------
  const bag = { pure: 0, 'extra-virgin': 0 };
  const drawer = document.getElementById('order-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const bagCountEl = document.getElementById('bag-count');
  const bagItemsWrap = document.getElementById('bag-items-wrap');
  const bagSubtotalEl = document.getElementById('bag-subtotal');
  const checkoutForm = document.getElementById('checkout-inquiry-form');
  const orderConfirm = document.getElementById('order-confirmation');

  const openDrawer = () => {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.add('is-open');
    drawerBackdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.remove('is-open');
    drawerBackdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const renderBag = () => {
    const totalCount = bag.pure + bag['extra-virgin'];
    if (bagCountEl) bagCountEl.textContent = String(totalCount);

    const subtotal =
      bag.pure * PRODUCTS.pure.price + bag['extra-virgin'] * PRODUCTS['extra-virgin'].price;
    if (bagSubtotalEl) bagSubtotalEl.textContent = formatINR(subtotal);

    if (!bagItemsWrap) return;

    if (totalCount === 0) {
      bagItemsWrap.innerHTML = `
        <div class="bag-empty">
          <p>Your YOLIV selection is currently empty. Choose a 500 ml bottle below to start your order inquiry.</p>
          <div style="display:grid; gap:0.65rem;">
            <button type="button" class="btn btn--outline btn--sm" data-quick-add="pure">
              + Add YOLIV Pure Olive Oil (500 ml · ₹700)
            </button>
            <button type="button" class="btn btn--primary btn--sm" data-quick-add="extra-virgin">
              + Add YOLIV Extra Virgin Olive Oil (500 ml · ₹1,000)
            </button>
          </div>
        </div>
      `;
      if (checkoutForm) checkoutForm.style.display = 'none';
      return;
    }

    if (checkoutForm) checkoutForm.style.display = 'grid';

    const rows = Object.keys(bag)
      .filter((key) => bag[key] > 0)
      .map((key) => {
        const p = PRODUCTS[key];
        const qty = bag[key];
        return `
          <div class="bag-item">
            <img class="bag-item__img" src="${p.image}" alt="${p.name}" />
            <div class="bag-item__info">
              <h4>${p.name}</h4>
              <div class="bag-item__meta">${p.size} · ${p.category}</div>
              <div class="qty-control" aria-label="Quantity for ${p.name}">
                <button type="button" data-qty-delta="-1" data-product="${p.id}" aria-label="Decrease quantity">−</button>
                <span>${qty}</span>
                <button type="button" data-qty-delta="1" data-product="${p.id}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <div class="bag-item__price">${formatINR(p.price * qty)}</div>
          </div>
        `;
      })
      .join('');

    bagItemsWrap.innerHTML = rows;
  };

  const addToBag = (productId, openAfter = true) => {
    if (!PRODUCTS[productId]) return;
    bag[productId] += 1;
    if (orderConfirm) orderConfirm.classList.remove('is-visible');
    renderBag();
    if (openAfter) openDrawer();
  };

  // Delegate clicks inside bag drawer
  if (bagItemsWrap) {
    bagItemsWrap.addEventListener('click', (e) => {
      const quickBtn = e.target.closest('[data-quick-add]');
      if (quickBtn) {
        addToBag(quickBtn.getAttribute('data-quick-add'), false);
        return;
      }
      const qtyBtn = e.target.closest('[data-qty-delta]');
      if (qtyBtn) {
        const id = qtyBtn.getAttribute('data-product');
        const delta = Number(qtyBtn.getAttribute('data-qty-delta'));
        if (id && PRODUCTS[id]) {
          bag[id] = Math.max(0, bag[id] + delta);
          renderBag();
        }
      }
    });
  }

  document.querySelectorAll('[data-shop-product]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-shop-product');
      addToBag(id, true);
    });
  });

  const openBagTrigger = document.getElementById('open-bag-btn');
  if (openBagTrigger) openBagTrigger.addEventListener('click', openDrawer);

  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (orderConfirm) {
        orderConfirm.classList.add('is-visible');
      }
    });
  }

  renderBag();

  // ------------------------------------------------------------------------
  // 6. Product Detail & Legal Policy Modals
  // ------------------------------------------------------------------------
  const modal = document.getElementById('info-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalBody = document.getElementById('modal-body');
  const closeModalBtn = document.getElementById('close-modal-btn');

  const openModal = ({ eyebrow, title, html }) => {
    if (!modal || !modalBackdrop) return;
    if (modalEyebrow) modalEyebrow.textContent = eyebrow;
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.innerHTML = html;
    modal.classList.add('is-open');
    modalBackdrop.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal || !modalBackdrop) return;
    modal.classList.remove('is-open');
    modalBackdrop.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-discover-product]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-discover-product');
      const p = PRODUCTS[id];
      if (!p) return;
      openModal({
        eyebrow: p.category,
        title: p.name,
        html: `
          <p>${p.summary}</p>
          <p>${p.details}</p>
          <div class="modal__specs">
            <div class="modal__spec-row"><span>Product Category</span><strong>${p.category}</strong></div>
            <div class="modal__spec-row"><span>Bottle Quantity</span><strong>${p.size}</strong></div>
            <div class="modal__spec-row"><span>Listed Price</span><strong>${formatINR(p.price)}</strong></div>
            <div class="modal__spec-row"><span>Additional Specifications</span><strong>Pending Verified Documentation</strong></div>
          </div>
          <p style="font-size:0.84rem; font-style:italic;">${p.verifiedNote}</p>
          <div style="margin-top:1.25rem;">
            <button type="button" class="btn btn--primary" id="modal-add-to-bag" data-id="${p.id}">
              Shop ${p.category} · ${formatINR(p.price)}
            </button>
          </div>
        `
      });

      const addBtn = document.getElementById('modal-add-to-bag');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          closeModal();
          addToBag(p.id, true);
        });
      }
    });
  });

  document.querySelectorAll('[data-legal-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-legal-doc');
      const doc = LEGAL_DOCS[key];
      if (!doc) return;
      openModal({
        eyebrow: 'YOLIV Healthy Documentation',
        title: doc.title,
        html: doc.paragraphs.map((p) => `<p>${p}</p>`).join('')
      });
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

  // Close overlays with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDrawer();
    }
  });
})();
