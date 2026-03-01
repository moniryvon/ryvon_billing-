// Ryvon Billing Software - Frontend Interactions

document.addEventListener('DOMContentLoaded', () => {
  const html = document.documentElement;

  // ==============================
  // Theme Handling
  // ==============================
  const THEME_KEY = 'ryvon-theme';

  function applyTheme(theme) {
    if (theme === 'dark') {
      html.classList.add('dark');
    } else if (theme === 'light') {
      html.classList.remove('dark');
    } else {
      // System
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        html.classList.add('dark');
      } else {
        html.classList.remove('dark');
      }
    }
    updateThemeButtons(theme);
  }

  function getStoredTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function setStoredTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
  }

  function updateThemeButtons(current) {
    const themeToggleButtons = [
      document.getElementById('theme-toggle'),
      document.getElementById('mobile-theme-toggle'),
      document.getElementById('login-theme-toggle'),
    ].filter(Boolean);
    themeToggleButtons.forEach((btn) => {
      if (!btn) return;
      btn.textContent = html.classList.contains('dark') ? '🌙' : '☀';
    });

    document.querySelectorAll('.theme-mode-btn').forEach((btn) => {
      const mode = btn.getAttribute('data-theme');
      if (mode === current) {
        btn.classList.add('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-800');
      } else {
        btn.classList.remove('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-800');
      }
    });
  }

  function toggleThemeExplicit() {
    const isDark = html.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    setStoredTheme(next);
    applyTheme(next);
  }

  applyTheme(getStoredTheme());

  document.querySelectorAll('#theme-toggle, #mobile-theme-toggle, #login-theme-toggle').forEach((btn) =>
    btn?.addEventListener('click', toggleThemeExplicit)
  );

  document.querySelectorAll('.theme-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-theme') || 'system';
      setStoredTheme(mode);
      applyTheme(mode);
    });
  });

  // ==============================
  // Language Handling (EN / TA)
  // ==============================
  const LANG_KEY = 'ryvon-lang';

  function applyLanguage(lang) {
    html.setAttribute('data-lang', lang);
    const label = document.getElementById('language-label');
    if (label) {
      label.textContent = lang === 'ta' ? 'TA' : 'EN';
    }
    document.querySelectorAll('.lang-toggle-btn').forEach((btn) => {
      const code = btn.getAttribute('data-lang');
      if (code === lang) {
        btn.classList.add('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-800');
      } else {
        btn.classList.remove('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-800');
      }
    });
    // Placeholder: here you would hook into i18n label updates.
  }

  function getStoredLang() {
    return localStorage.getItem(LANG_KEY) || 'en';
  }

  function setStoredLang(lang) {
    localStorage.setItem(LANG_KEY, lang);
  }

  applyLanguage(getStoredLang());

  const languageToggle = document.getElementById('language-toggle');
  languageToggle?.addEventListener('click', () => {
    const current = getStoredLang();
    const next = current === 'en' ? 'ta' : 'en';
    setStoredLang(next);
    applyLanguage(next);
  });

  document.querySelectorAll('.lang-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang') || 'en';
      setStoredLang(lang);
      applyLanguage(lang);
    });
  });

  // ==============================
  // Login & Layout Toggle
  // ==============================
  const loginForm = document.getElementById('login-form');
  const loginScreen = document.getElementById('login-screen');
  const appLayout = document.getElementById('app-layout');
  const ONBOARD_KEY = 'ryvon-onboarded';

  function isOnboarded() {
    return localStorage.getItem(ONBOARD_KEY) === '1';
  }

  function markOnboarded() {
    localStorage.setItem(ONBOARD_KEY, '1');
  }

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!loginScreen || !appLayout) return;
    loginScreen.classList.add('hidden');
    appLayout.classList.remove('hidden');
    showToast('Welcome back to Ryvon Billing!', 'success');
    focusBillingIfNeeded();
    maybeStartOnboarding();
  });

  // Logout buttons
  document.getElementById('sidebar-logout')?.addEventListener('click', () => {
    appLayout?.classList.add('hidden');
    loginScreen?.classList.remove('hidden');
    showToast('You have been logged out.', 'info');
  });

  document.getElementById('session-logout')?.addEventListener('click', () => {
    hideModal('modal-session');
    appLayout?.classList.add('hidden');
    loginScreen?.classList.remove('hidden');
    showToast('Session ended for security reasons.', 'info');
  });

  document.getElementById('session-continue')?.addEventListener('click', () => {
    hideModal('modal-session');
    showToast('Session extended.', 'success');
  });

  // ==============================
  // Page Navigation
  // ==============================
  const pageContainer = document.getElementById('page-container');
  const skeleton = document.getElementById('page-skeleton');

  function showPage(page) {
    if (!pageContainer) return;
    const sections = pageContainer.querySelectorAll('section[data-page]');
    sections.forEach((sec) => {
      if (sec.getAttribute('data-page') === page) {
        sec.classList.remove('hidden');
      } else {
        sec.classList.add('hidden');
      }
    });

    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach((btn) => {
      if (btn.getAttribute('data-page') === page) {
        btn.classList.add('bg-primary/5', 'text-primary', 'dark:text-accent');
      } else {
        btn.classList.remove('bg-primary/5', 'text-primary', 'dark:text-accent');
      }
    });
  }

  function showPageWithSkeleton(page) {
    if (!skeleton || !pageContainer) {
      showPage(page);
      return;
    }
    pageContainer.classList.add('hidden');
    skeleton.classList.remove('hidden');
    setTimeout(() => {
      skeleton.classList.add('hidden');
      pageContainer.classList.remove('hidden');
      showPage(page);
      if (page === 'billing') focusBillingIfNeeded();
    }, 350);
  }

  document.querySelectorAll('#sidebar-nav .nav-item, #mobile-nav .mobile-nav-item, [data-page]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget;
      if (!(target instanceof HTMLElement)) return;
      const page = target.getAttribute('data-page');
      if (!page) return;
      showPageWithSkeleton(page);
      closeMobileSidebar();
    });
  });

  // Default page
  showPage('dashboard');

  // ==============================
  // Mobile Sidebar
  // ==============================
  const sidebar = document.getElementById('sidebar');
  const sidebarCollapseToggle = document.getElementById('sidebar-collapse-toggle');
  const mobileSidebar = document.getElementById('mobile-sidebar');
  let sidebarCollapsed = false;

  function setSidebarCollapsed(collapsed) {
    sidebarCollapsed = collapsed;
    if (!sidebar) return;
    if (collapsed) {
      sidebar.classList.remove('md:w-72');
      sidebar.classList.add('md:w-20');
      sidebar.setAttribute('data-collapsed', 'true');
    } else {
      sidebar.classList.remove('md:w-20');
      sidebar.classList.add('md:w-72');
      sidebar.setAttribute('data-collapsed', 'false');
    }
    document.querySelectorAll('#sidebar-nav .nav-label').forEach((label) => {
      if (!(label instanceof HTMLElement)) return;
      if (collapsed) {
        label.classList.add('hidden');
      } else {
        label.classList.remove('hidden');
      }
    });
  }

  function closeMobileSidebar() {
    if (!mobileSidebar) return;
    mobileSidebar.style.transform = 'translateX(-100%)';
  }

  function openMobileSidebar() {
    if (!mobileSidebar) return;
    mobileSidebar.style.transform = 'translateX(0)';
  }

  document.getElementById('mobile-menu-toggle')?.addEventListener('click', openMobileSidebar);
  document.getElementById('mobile-sidebar-close')?.addEventListener('click', closeMobileSidebar);

  sidebarCollapseToggle?.addEventListener('click', () => {
    setSidebarCollapsed(!sidebarCollapsed);
  });

  // Sidebar tooltips when collapsed
  const sidebarTooltip = document.createElement('div');
  sidebarTooltip.className =
    'pointer-events-none fixed z-40 hidden rounded-md bg-slate-900 px-2 py-1 text-[10px] text-slate-100 shadow-lg dark:bg-slate-800';
  document.body.appendChild(sidebarTooltip);

  document.querySelectorAll('#sidebar-nav .nav-item').forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      if (!sidebarCollapsed) return;
      const label = btn.querySelector('.nav-label');
      if (!(label instanceof HTMLElement)) return;
      const rect = btn.getBoundingClientRect();
      sidebarTooltip.textContent = label.textContent || '';
      sidebarTooltip.style.left = `${rect.right + 8}px`;
      sidebarTooltip.style.top = `${rect.top + rect.height / 2 - 12}px`;
      sidebarTooltip.classList.remove('hidden');
    });
    btn.addEventListener('mouseleave', () => {
      sidebarTooltip.classList.add('hidden');
    });
  });

  // ==============================
  // Onboarding wizard
  // ==============================
  const onboardingModal = document.getElementById('modal-onboarding');
  const onboardingProgress = document.getElementById('onboarding-progress');
  const onboardingStepLabel = document.getElementById('onboarding-step-label');
  const onboardingBack = document.getElementById('onboarding-back');
  const onboardingNext = document.getElementById('onboarding-next');
  const onboardingFinish = document.getElementById('onboarding-finish');
  const onboardingSkip = document.getElementById('onboarding-skip');

  let onboardingStep = 1;
  const onboardingTotalSteps = 4;

  function updateOnboardingUI() {
    document.querySelectorAll('[data-onboarding-step]').forEach((panel) => {
      if (!(panel instanceof HTMLElement)) return;
      const step = Number(panel.getAttribute('data-onboarding-step'));
      if (step === onboardingStep) {
        panel.classList.remove('hidden');
      } else {
        panel.classList.add('hidden');
      }
    });

    if (onboardingProgress) {
      const pct = (onboardingStep / onboardingTotalSteps) * 100;
      onboardingProgress.style.width = `${pct}%`;
    }
    if (onboardingStepLabel) {
      onboardingStepLabel.textContent = `Step ${onboardingStep} of ${onboardingTotalSteps}`;
    }

    if (onboardingBack) {
      onboardingBack.disabled = onboardingStep === 1;
    }
    if (onboardingNext && onboardingFinish) {
      if (onboardingStep === onboardingTotalSteps) {
        onboardingNext.classList.add('hidden');
        onboardingFinish.classList.remove('hidden');
      } else {
        onboardingNext.classList.remove('hidden');
        onboardingFinish.classList.add('hidden');
      }
    }
  }

  function openOnboarding() {
    if (!onboardingModal) return;
    onboardingStep = 1;
    updateOnboardingUI();
    onboardingModal.classList.remove('hidden');
    onboardingModal.classList.add('flex');
  }

  function closeOnboarding() {
    if (!onboardingModal) return;
    onboardingModal.classList.add('hidden');
    onboardingModal.classList.remove('flex');
  }

  function maybeStartOnboarding() {
    if (isOnboarded()) return;
    openOnboarding();
  }

  onboardingBack?.addEventListener('click', () => {
    if (onboardingStep > 1) {
      onboardingStep -= 1;
      updateOnboardingUI();
    }
  });

  onboardingNext?.addEventListener('click', () => {
    if (onboardingStep < onboardingTotalSteps) {
      onboardingStep += 1;
      updateOnboardingUI();
    }
  });

  onboardingFinish?.addEventListener('click', () => {
    markOnboarded();
    closeOnboarding();
    showToast('Onboarding complete. Ready for your first invoice.', 'success');
    showPageWithSkeleton('billing');
  });

  onboardingSkip?.addEventListener('click', () => {
    markOnboarded();
    closeOnboarding();
    showToast('You can revisit onboarding later from Settings.', 'info');
  });

  // ==============================
  // Modals
  // ==============================
  function showModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('flex');
  }

  function hideModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('flex');
  }

  function bindModalToggle(openId, modalId) {
    const el = document.getElementById(openId);
    if (!el) return;
    el.addEventListener('click', () => showModal(modalId));
  }

  bindModalToggle('add-product-open', 'modal-add-product');
  bindModalToggle('add-product-open-secondary', 'modal-add-product');
  bindModalToggle('add-customer-open', 'modal-add-customer');
  bindModalToggle('add-supplier-open', 'modal-add-supplier');

  document.querySelectorAll('.modal-close-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('[id^="modal-"]');
      if (modal && modal.id) hideModal(modal.id);
    });
  });

  // Close modal on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('[id^="modal-"]').forEach((el) => {
        if (el instanceof HTMLElement) hideModal(el.id);
      });
    }
  });

  // ==============================
  // Toast Notifications
  // ==============================
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'info') {
    if (!toastContainer) return;
    const wrapper = document.createElement('div');
    wrapper.className =
      'pointer-events-auto rounded-xl border px-3 py-2 text-[11px] shadow-soft bg-white/95 dark:bg-slate-900/95 mb-1 flex items-center gap-2';

    const colorMap = {
      info: 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-100',
      success: 'border-emerald-200 text-emerald-800 dark:border-emerald-800 dark:text-emerald-200',
      error: 'border-red-200 text-red-800 dark:border-red-800 dark:text-red-200',
    };
    wrapper.className += ' ' + (colorMap[type] || colorMap.info);

    const icon = document.createElement('span');
    icon.textContent = type === 'success' ? '✓' : type === 'error' ? '!' : 'ℹ';
    const text = document.createElement('span');
    text.textContent = message;

    const close = document.createElement('button');
    close.textContent = '✕';
    close.className = 'ml-2 text-[10px] text-slate-400 hover:text-slate-600';
    close.addEventListener('click', () => wrapper.remove());

    wrapper.appendChild(icon);
    wrapper.appendChild(text);
    wrapper.appendChild(close);

    toastContainer.appendChild(wrapper);

    setTimeout(() => {
      wrapper.remove();
    }, 4000);
  }

  // ==============================
  // Notification dropdown
  // ==============================
  const notificationButton = document.getElementById('notification-button');
  const notificationPanel = document.getElementById('notification-panel');

  notificationButton?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!notificationPanel) return;
    notificationPanel.classList.toggle('hidden');
  });

  document.addEventListener('click', (e) => {
    if (!notificationPanel || !notificationButton) return;
    if (notificationPanel.classList.contains('hidden')) return;
    if (notificationPanel.contains(e.target)) return;
    if (e.target === notificationButton) return;
    notificationPanel.classList.add('hidden');
  });

  // ==============================
  // Billing & POS Helpers
  // ==============================
  const productSearchInput = document.getElementById('product-search');
  const productSuggestions = document.getElementById('product-suggestions');

  const sampleProducts = [
    'Premium Sunflower Oil 1L',
    'Groundnut Oil 1L',
    'EV Ride - Airport Drop',
    'Restaurant Combo - Family Meal',
    'IT Support AMC - Yearly',
    'Laptop - Core i5 11th Gen',
    'Taxi Ride - Local 4 Hrs',
  ];

  function updateProductSuggestions(query) {
    if (!productSuggestions) return;
    const trimmed = query.trim().toLowerCase();
    productSuggestions.innerHTML = '';
    if (!trimmed) {
      productSuggestions.classList.add('hidden');
      return;
    }
    const matches = sampleProducts.filter((p) => p.toLowerCase().includes(trimmed)).slice(0, 6);
    if (!matches.length) {
      productSuggestions.classList.add('hidden');
      return;
    }
    matches.forEach((name) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className =
        'flex w-full items-center justify-between px-3 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-900';
      row.innerHTML = `
        <span>${name}</span>
        <span class="text-[10px] text-slate-400">Add</span>
      `;
      row.addEventListener('click', () => {
        showToast(`Added "${name}" to bill.`, 'success');
        productSuggestions.classList.add('hidden');
      });
      productSuggestions.appendChild(row);
    });
    productSuggestions.classList.remove('hidden');
  }

  productSearchInput?.addEventListener('input', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement)) return;
    updateProductSuggestions(target.value);
  });

  function focusBillingIfNeeded() {
    if (!productSearchInput) return;
    const billingSection = document.querySelector('section[data-page="billing"]');
    if (billingSection && !billingSection.classList.contains('hidden')) {
      productSearchInput.focus();
    }
  }

  // Invoice type tabs
  document.querySelectorAll('.bill-type-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bill-type-tab').forEach((b) => {
        b.classList.remove('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-800');
      });
      btn.classList.add('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-800');
      const type = btn.getAttribute('data-type') || 'sale';
      showToast(`Invoice type set to ${type.toUpperCase()}`, 'info');
    });
  });

  // EV ride toggle
  const evToggle = document.getElementById('ev-tab-toggle');
  const evPanel = document.getElementById('ev-ride-panel');
  evToggle?.addEventListener('click', () => {
    if (!evPanel) return;
    const isHidden = evPanel.classList.contains('hidden');
    if (isHidden) {
      evPanel.classList.remove('hidden');
      showToast('EV / Ride billing enabled for this invoice.', 'info');
    } else {
      evPanel.classList.add('hidden');
      showToast('EV / Ride billing hidden.', 'info');
    }
  });

  // Payment mode highlighting
  document.querySelectorAll('.pay-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pay-mode-btn').forEach((b) => {
        b.classList.remove('bg-primary', 'text-white');
        if (b !== btn) {
          b.classList.remove('bg-primary', 'text-white');
        }
      });
      btn.classList.add('bg-primary', 'text-white');
      showToast(`Payment mode set to ${btn.textContent?.trim()}`, 'info');
    });
  });

  // Stock modal actions
  document.querySelectorAll('.stock-action-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      const title = document.getElementById('modal-stock-title');
      if (title && type) {
        if (type === 'in') title.textContent = 'Stock In';
        if (type === 'out') title.textContent = 'Stock Out';
        if (type === 'adjust') title.textContent = 'Adjust Stock';
      }
      showModal('modal-stock');
    });
  });

  // ==============================
  // Dashboard charts & micro-interactions
  // ==============================
  // Sales line chart
  const salesChartSvg = document.getElementById('sales-line-chart');
  const salesTooltip = document.getElementById('sales-line-tooltip');
  const salesFilters = document.querySelectorAll('.sales-filter');

  const salesSeries = {
    today: [
      { label: '9 AM', value: 12000 },
      { label: '11 AM', value: 18500 },
      { label: '1 PM', value: 22000 },
      { label: '3 PM', value: 26500 },
      { label: '5 PM', value: 31000 },
      { label: '7 PM', value: 36000 },
    ],
    month: [
      { label: 'Week 1', value: 124000 },
      { label: 'Week 2', value: 138500 },
      { label: 'Week 3', value: 152300 },
      { label: 'Week 4', value: 168900 },
    ],
    custom: [
      { label: 'FY Q1', value: 382000 },
      { label: 'FY Q2', value: 418000 },
      { label: 'FY Q3', value: 439500 },
      { label: 'FY Q4', value: 472300 },
    ],
  };

  function formatCurrencyINR(value) {
    return '₹' + Number(value).toLocaleString('en-IN');
  }

  function renderSalesChart(rangeKey) {
    if (!(salesChartSvg instanceof SVGSVGElement)) return;
    const series = salesSeries[rangeKey] || salesSeries.today;
    if (!series.length) return;

    const max = Math.max(...series.map((p) => p.value));
    const min = 0;
    const paddingTop = 4;
    const paddingBottom = 4;
    const height = 40 - paddingTop - paddingBottom;

    const points = series.map((point, index) => {
      const t = series.length === 1 ? 0 : index / (series.length - 1);
      const x = t * 100;
      const normalized = max === min ? 0.5 : (point.value - min) / (max - min);
      const y = 40 - paddingBottom - normalized * height;
      return { x, y, ...point };
    });

    const pathD =
      'M ' +
      points
        .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
        .join(' L ');

    const circles = points
      .map(
        (p, idx) =>
          `<circle data-idx="${idx}" cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(
            2
          )}" r="1.4" class="fill-current/70" />`
      )
      .join('');

    salesChartSvg.innerHTML = `
      <defs>
        <linearGradient id="salesGradient" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="currentColor" stop-opacity="0.22" />
          <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="${pathD}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${pathD} L 100,40 L 0,40 Z" fill="url(#salesGradient)" />
      ${circles}
    `;

    salesChartSvg.dataset.range = rangeKey;
    salesChartSvg.dataset.points = JSON.stringify(points);
  }

  if (salesChartSvg) {
    renderSalesChart('today');

    salesChartSvg.addEventListener('mousemove', (e) => {
      if (!salesTooltip) return;
      const rect = salesChartSvg.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * 100;
      const stored = salesChartSvg.dataset.points;
      if (!stored) return;
      const points = JSON.parse(stored);
      if (!Array.isArray(points) || !points.length) return;
      let closest = points[0];
      let minDist = Math.abs(relX - closest.x);
      points.forEach((p) => {
        const d = Math.abs(relX - p.x);
        if (d < minDist) {
          minDist = d;
          closest = p;
        }
      });
      salesTooltip.innerHTML = `<div class="font-medium">${formatCurrencyINR(
        closest.value
      )}</div><div class="text-[9px] text-slate-300">${closest.label}</div>`;
      const tooltipX = rect.left + (closest.x / 100) * rect.width;
      const tooltipY = rect.top + (closest.y / 40) * rect.height;
      salesTooltip.style.left = `${tooltipX + 8}px`;
      salesTooltip.style.top = `${tooltipY - 24}px`;
      salesTooltip.classList.remove('hidden');
    });

    salesChartSvg.addEventListener('mouseleave', () => {
      if (!salesTooltip) return;
      salesTooltip.classList.add('hidden');
    });
  }

  salesFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const range = btn.getAttribute('data-range') || 'today';
      salesFilters.forEach((b) => {
        b.classList.remove('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-700', 'dark:text-slate-100');
      });
      btn.classList.add('bg-white', 'shadow-sm', 'dark:bg-slate-900', 'text-slate-700', 'dark:text-slate-100');
      renderSalesChart(range);
    });
  });

  // Animated KPI counters
  const counters = document.querySelectorAll('[data-counter]');

  function animateCounter(el) {
    const target = Number(el.getAttribute('data-value') || '0');
    const format = el.getAttribute('data-format') || 'number';
    const duration = 900;
    const start = 0;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = start + (target - start) * eased;
      if (format === 'currency') {
        el.textContent = Number(current).toLocaleString('en-IN', { maximumFractionDigits: 0 });
      } else {
        el.textContent = Math.round(current).toLocaleString('en-IN');
      }
      if (t < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }

  counters.forEach((el) => animateCounter(el));

  // Button ripple effect for key CTAs
  function attachRipple(el) {
    if (!(el instanceof HTMLElement)) return;
    el.classList.add('relative', 'overflow-hidden');
    el.addEventListener('click', (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const circle = document.createElement('span');
      circle.className =
        'pointer-events-none absolute rounded-full bg-slate-400/30 animate-ping';
      circle.style.width = circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - rect.left - size / 2}px`;
      circle.style.top = `${e.clientY - rect.top - size / 2}px`;
      el.appendChild(circle);
      setTimeout(() => {
        circle.remove();
      }, 500);
    });
  }

  document.querySelectorAll('.btn-ripple').forEach((btn) => attachRipple(btn));

  // ==============================
  // Settings tab switching
  // ==============================
  document.querySelectorAll('.settings-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-settings');
      if (!key) return;
      document.querySelectorAll('.settings-tab-btn').forEach((b) => {
        b.classList.remove('bg-primary/10', 'text-primary', 'dark:bg-primary/20', 'dark:text-accent');
      });
      btn.classList.add('bg-primary/10', 'text-primary', 'dark:bg-primary/20', 'dark:text-accent');

      document.querySelectorAll('[data-settings-panel]').forEach((panel) => {
        if (!(panel instanceof HTMLElement)) return;
        if (panel.getAttribute('data-settings-panel') === key) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

  // ==============================
  // Keyboard Shortcuts
  // ==============================
  document.addEventListener('keydown', (e) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

    // Focus global search
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '')) {
      e.preventDefault();
      const search = document.getElementById('global-search');
      if (search instanceof HTMLInputElement) {
        search.focus();
      }
    }

    // Billing quick access
    if (e.key === 'F2') {
      e.preventDefault();
      showPageWithSkeleton('billing');
      showToast('Billing (F2) opened.', 'info');
    }

    // Ctrl/Cmd + B -> Billing
    if (ctrlOrCmd && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault();
      showPageWithSkeleton('billing');
    }

    // Ctrl/Cmd + D -> Dashboard
    if (ctrlOrCmd && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault();
      showPageWithSkeleton('dashboard');
    }

    // Ctrl/Cmd + P -> Products
    if (ctrlOrCmd && (e.key === 'p' || e.key === 'P')) {
      e.preventDefault();
      showPageWithSkeleton('products');
    }
  });

  // ==============================
  // Session Timeout Demo (short delay for demo, adjust in real app)
  // ==============================
  const SESSION_DELAY_MS = 1000 * 60 * 15; // 15 minutes (change as needed)
  const sessionModalId = 'modal-session';

  setTimeout(() => {
    const isLoggedIn = appLayout && !appLayout.classList.contains('hidden');
    if (isLoggedIn) {
      showModal(sessionModalId);
    }
  }, SESSION_DELAY_MS);
});

