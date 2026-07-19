/**
 * Salon & Spa Booking System — Global JavaScript
 * Handles: Fetch API integration, shared utilities, auth state, toast, modal, navigation
 */

'use strict';

// ─────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────
const API_BASE = 'http://127.0.0.1:8000';

// ─────────────────────────────────────────────
// API Helper — Fetch Wrapper
// ─────────────────────────────────────────────
const api = {
  async request(method, endpoint, body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) opts.body = JSON.stringify(body);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, opts);
      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    } catch (err) {
      console.error(`API Error [${method} ${endpoint}]:`, err);
      return { ok: false, status: 0, data: { message: 'Network error. Is the Django server running?' } };
    }
  },

  get:    (ep)         => api.request('GET',    ep),
  post:   (ep, body)   => api.request('POST',   ep, body),
  put:    (ep, body)   => api.request('PUT',    ep, body),
  delete: (ep)         => api.request('DELETE', ep),
};

// ─────────────────────────────────────────────
// Toast Notifications
// ─────────────────────────────────────────────
function toast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(100%)'; el.style.transition = 'all 0.3s ease'; setTimeout(() => el.remove(), 300); }, duration);
}

// ─────────────────────────────────────────────
// Loading Spinner
// ─────────────────────────────────────────────
function showLoader(show = true) {
  let overlay = document.getElementById('spinner-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'spinner-overlay';
    overlay.className = 'spinner-overlay';
    overlay.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(overlay);
  }
  overlay.classList.toggle('active', show);
}

// ─────────────────────────────────────────────
// Modal Helpers
// ─────────────────────────────────────────────
function openModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.add('active');
}
function closeModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove('active');
}
// Close modals on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});
// Close button
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-close')) {
    e.target.closest('.modal-overlay')?.classList.remove('active');
  }
});

// ─────────────────────────────────────────────
// Navigation — Sticky + Hamburger
// ─────────────────────────────────────────────
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Hamburger
  const burger = document.querySelector('.nav-hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Active link highlight
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === current) a.classList.add('active');
  });
}

// ─────────────────────────────────────────────
// Session / Auth
// ─────────────────────────────────────────────
const auth = {
  getUser() {
    try { return JSON.parse(localStorage.getItem('salon_user')) || null; }
    catch { return null; }
  },
  setUser(user) { localStorage.setItem('salon_user', JSON.stringify(user)); },
  clearUser()   { localStorage.removeItem('salon_user'); },
  isLoggedIn()  { return !!this.getUser(); },
  isAdmin()     { return this.getUser()?.role === 'admin'; },
};

// Update navbar with login state
function updateNavAuth() {
  const user = auth.getUser();
  const navActions = document.querySelector('.nav-actions');
  if (!navActions) return;
  if (user) {
    navActions.innerHTML = `
      <span style="color:var(--clr-gold);font-size:0.85rem;">Hi, ${user.full_name?.split(' ')[0]}</span>
      <a href="${user.role === 'admin' ? 'admin_dashboard.html' : 'customer_dashboard.html'}" class="btn btn-outline btn-sm">Dashboard</a>
      <button class="btn btn-ghost btn-sm" onclick="logoutUser()">Logout</button>
    `;
  } else {
    navActions.innerHTML = `
      <a href="login.html" class="btn btn-ghost btn-sm" id="nav-login-btn">Login</a>
      <a href="register.html" class="btn btn-gold btn-sm" id="nav-register-btn">Register</a>
    `;
  }
}

function logoutUser() {
  auth.clearUser();
  toast('Logged out successfully.', 'info');
  setTimeout(() => window.location.href = 'index.html', 1000);
}

// ─────────────────────────────────────────────
// Service Category Icons
// ─────────────────────────────────────────────
const serviceIcons = {
  'Hair Cut':      '✂️',
  'Hair Styling':  '💇',
  'Hair Coloring': '🎨',
  'Facial':        '✨',
  'Spa':           '🌿',
  'Massage':       '💆',
  'Manicure':      '💅',
  'Pedicure':      '🦶',
};

function getCategoryIcon(category) {
  return serviceIcons[category] || '💎';
}

// ─────────────────────────────────────────────
// Render Helpers
// ─────────────────────────────────────────────
function getBadgeClass(status) {
  const map = {
    'Available': 'badge-available', 'Busy': 'badge-busy', 'Leave': 'badge-leave',
    'Booked': 'badge-booked', 'Completed': 'badge-completed', 'Cancelled': 'badge-cancelled',
    'Paid': 'badge-paid', 'Pending': 'badge-pending', 'Failed': 'badge-failed',
  };
  return map[status] || 'badge-gold';
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return dateStr; }
}

function formatTime(timeStr) {
  if (!timeStr) return '—';
  try {
    const [h, m] = timeStr.split(':');
    const d = new Date(); d.setHours(+h, +m);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch { return timeStr; }
}

function formatCurrency(amount) {
  return `₹${parseFloat(amount || 0).toLocaleString('en-IN')}`;
}

function getInitials(name) {
  return (name || '?').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

// ─────────────────────────────────────────────
// Generic CRUD Table Builder (Admin Dashboard)
// ─────────────────────────────────────────────
function buildTable(containerId, columns, rows, actionsFn) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!rows || rows.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px;color:var(--clr-text-muted);">
        <div style="font-size:3rem;margin-bottom:16px;">📭</div>
        <p>No records found.</p>
      </div>`;
    return;
  }
  const headers = columns.map(c => `<th>${c.label}</th>`).join('');
  const rowsHtml = rows.map(row => {
    const cells = columns.map(c => {
      if (c.type === 'badge') return `<td><span class="badge ${getBadgeClass(row[c.key])}">${row[c.key]}</span></td>`;
      if (c.type === 'currency') return `<td>${formatCurrency(row[c.key])}</td>`;
      if (c.type === 'date') return `<td>${formatDate(row[c.key])}</td>`;
      if (c.type === 'time') return `<td>${formatTime(row[c.key])}</td>`;
      return `<td>${row[c.key] ?? '—'}</td>`;
    }).join('');
    const actions = actionsFn ? actionsFn(row) : '';
    return `<tr>${cells}<td>${actions}</td></tr>`;
  }).join('');
  container.innerHTML = `
    <div class="table-wrapper">
      <table class="table">
        <thead><tr>${headers}<th>Actions</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

// ─────────────────────────────────────────────
// Scroll Reveal Animation
// ─────────────────────────────────────────────
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('animate-fade-up'); observer.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.card, .service-card, .stylist-card, .stat-card').forEach(el => {
    observer.observe(el);
  });
}

// ─────────────────────────────────────────────
// Init on DOM Ready
// ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  updateNavAuth();
  initScrollReveal();
});

// ─────────────────────────────────────────────
// Page-specific Initializers
// ─────────────────────────────────────────────

/* ── Home Page ─────────────────────────────── */
async function initHomePage() {
  // Load featured services
  const servicesGrid = document.getElementById('featured-services-grid');
  if (servicesGrid) {
    const res = await api.get('/services/');
    if (res.ok && res.data.data) {
      const featured = res.data.data.slice(0, 4);
      servicesGrid.innerHTML = featured.map(s => `
        <div class="service-card animate-fade-up">
          <div class="service-card-img-placeholder">${getCategoryIcon(s.category)}</div>
          <div class="service-card-body">
            <div class="service-card-category">${s.category}</div>
            <div class="service-card-name">${s.service_name}</div>
            <div class="service-card-desc">${s.description}</div>
            <div class="service-card-meta">
              <span class="service-card-price">${formatCurrency(s.price)}</span>
              <span class="service-card-duration">⏱ ${s.duration} min</span>
            </div>
            <a href="booking.html?service=${s.service_id}" class="btn btn-outline btn-sm" style="margin-top:16px;width:100%;">Book Now</a>
          </div>
        </div>
      `).join('');
    }
  }

  // Load popular stylists
  const stylistsGrid = document.getElementById('featured-stylists-grid');
  if (stylistsGrid) {
    const res = await api.get('/stylists/');
    if (res.ok && res.data.data) {
      const top = res.data.data.filter(s => s.availability === 'Available').slice(0, 4);
      stylistsGrid.innerHTML = top.map(s => `
        <div class="stylist-card animate-fade-up">
          <div class="stylist-avatar">${getInitials(s.stylist_name)}</div>
          <div class="stylist-name">${s.stylist_name}</div>
          <div class="stylist-spec">${s.specialization}</div>
          <div class="stylist-exp">${s.experience} years experience</div>
          <span class="badge ${getBadgeClass(s.availability)}">${s.availability}</span>
        </div>
      `).join('');
    }
  }
}

/* ── Services Page ─────────────────────────── */
async function initServicesPage() {
  const grid = document.getElementById('services-grid');
  if (!grid) return;
  showLoader(true);
  const res = await api.get('/services/');
  showLoader(false);
  if (!res.ok) { toast(res.data.message || 'Failed to load services.', 'error'); return; }

  let allServices = res.data.data || [];
  let filtered = [...allServices];

  function render(list) {
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--clr-text-muted);">
        <div style="font-size:3rem;margin-bottom:16px;">🔍</div><p>No services found.</p></div>`;
      return;
    }
    grid.innerHTML = list.map(s => `
      <div class="service-card animate-fade-up" data-id="${s.service_id}">
        <div class="service-card-img-placeholder">${getCategoryIcon(s.category)}</div>
        <div class="service-card-body">
          <div class="service-card-category">${s.category}</div>
          <div class="service-card-name">${s.service_name}</div>
          <div class="service-card-desc">${s.description}</div>
          <div class="service-card-meta">
            <span class="service-card-price">${formatCurrency(s.price)}</span>
            <span class="service-card-duration">⏱ ${s.duration} min</span>
          </div>
          <a href="booking.html?service_name=${encodeURIComponent(s.service_name)}&price=${s.price}" class="btn btn-gold btn-sm" style="margin-top:16px;width:100%;">Book Now</a>
        </div>
      </div>
    `).join('');
  }

  render(filtered);

  // Category filter chips
  document.querySelectorAll('.chip[data-category]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const cat = chip.dataset.category;
      filtered = cat === 'all' ? [...allServices] : allServices.filter(s => s.category === cat);
      render(filtered);
    });
  });

  // Search
  const searchInput = document.getElementById('service-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase();
      const baseList = document.querySelector('.chip.active')?.dataset.category === 'all' || !document.querySelector('.chip.active')
        ? allServices : filtered;
      render(allServices.filter(s => s.service_name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)));
    });
  }
}

/* ── Stylists Page ─────────────────────────── */
async function initStylistsPage() {
  const grid = document.getElementById('stylists-grid');
  if (!grid) return;
  showLoader(true);
  const res = await api.get('/stylists/');
  showLoader(false);
  if (!res.ok) { toast('Failed to load stylists.', 'error'); return; }

  let all = res.data.data || [];

  function render(list) {
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--clr-text-muted);"><div style="font-size:3rem;margin-bottom:16px;">🔍</div><p>No stylists found.</p></div>`;
      return;
    }
    grid.innerHTML = list.map(s => `
      <div class="stylist-card animate-fade-up">
        <div class="stylist-avatar">${getInitials(s.stylist_name)}</div>
        <div class="stylist-name">${s.stylist_name}</div>
        <div class="stylist-spec">${s.specialization}</div>
        <div class="stylist-exp">${s.experience} yrs experience · 📞 ${s.phone}</div>
        <span class="badge ${getBadgeClass(s.availability)}" style="margin-bottom:16px;">${s.availability}</span>
        <br>
        ${s.availability === 'Available'
          ? `<a href="booking.html?stylist_name=${encodeURIComponent(s.stylist_name)}" class="btn btn-outline btn-sm">Book Appointment</a>`
          : `<button class="btn btn-ghost btn-sm" disabled>Not Available</button>`}
      </div>
    `).join('');
  }

  render(all);

  // Filter chips
  document.querySelectorAll('.chip[data-avail]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const avail = chip.dataset.avail;
      render(avail === 'all' ? all : all.filter(s => s.availability === avail));
    });
  });
}

/* ── Booking Page ──────────────────────────── */
async function initBookingPage() {
  const user = auth.getUser();
  if (!user) { toast('Please login to book an appointment.', 'error'); setTimeout(() => window.location.href = 'login.html', 1500); return; }

  const params = new URLSearchParams(window.location.search);
  let currentStep = 1;
  let bookingData = {
    customer_name: user.full_name,
    service_name: params.get('service_name') || '',
    stylist_name: params.get('stylist_name') || '',
    appointment_date: '',
    appointment_time: '',
    total_amount: parseFloat(params.get('price') || 0),
    appointment_status: 'Booked',
  };

  // Load dropdowns
  const [svcRes, styRes] = await Promise.all([api.get('/services/'), api.get('/stylists/')]);

  const svcSelect  = document.getElementById('book-service');
  const stySelect  = document.getElementById('book-stylist');

  if (svcRes.ok && svcSelect) {
    svcSelect.innerHTML = '<option value="">Select a service...</option>' +
      svcRes.data.data.map(s => `<option value="${s.service_name}" data-price="${s.price}" ${bookingData.service_name === s.service_name ? 'selected' : ''}>${s.service_name} — ${formatCurrency(s.price)}</option>`).join('');
  }
  if (styRes.ok && stySelect) {
    const avail = styRes.data.data.filter(s => s.availability === 'Available');
    stySelect.innerHTML = '<option value="">Select a stylist...</option>' +
      avail.map(s => `<option value="${s.stylist_name}" ${bookingData.stylist_name === s.stylist_name ? 'selected' : ''}>${s.stylist_name} — ${s.specialization}</option>`).join('');
  }

  // Service price auto-fill
  if (svcSelect) {
    svcSelect.addEventListener('change', () => {
      const opt = svcSelect.options[svcSelect.selectedIndex];
      bookingData.service_name = opt.value;
      bookingData.total_amount = parseFloat(opt.dataset.price || 0);
      updateSummary();
    });
  }

  function updateSummary() {
    const fields = {
      'sum-customer': bookingData.customer_name,
      'sum-service': bookingData.service_name || '—',
      'sum-stylist': bookingData.stylist_name || '—',
      'sum-date': bookingData.appointment_date ? formatDate(bookingData.appointment_date) : '—',
      'sum-time': bookingData.appointment_time ? formatTime(bookingData.appointment_time) : '—',
      'sum-total': bookingData.total_amount ? formatCurrency(bookingData.total_amount) : '—',
    };
    for (const [id, val] of Object.entries(fields)) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    }
  }

  updateSummary();

  // Step navigation
  function goToStep(step) {
    document.querySelectorAll('.step-panel').forEach((p, i) => p.classList.toggle('active', i + 1 === step));
    document.querySelectorAll('.step-item').forEach((s, i) => {
      s.classList.toggle('active', i + 1 === step);
      s.classList.toggle('completed', i + 1 < step);
    });
    currentStep = step;
  }

  document.getElementById('step1-next')?.addEventListener('click', () => {
    bookingData.service_name = document.getElementById('book-service')?.value;
    bookingData.stylist_name = document.getElementById('book-stylist')?.value;
    const opt = document.getElementById('book-service')?.options[document.getElementById('book-service')?.selectedIndex];
    bookingData.total_amount = parseFloat(opt?.dataset.price || 0);
    if (!bookingData.service_name || !bookingData.stylist_name) { toast('Please select both a service and stylist.', 'error'); return; }
    updateSummary(); goToStep(2);
  });

  document.getElementById('step2-next')?.addEventListener('click', () => {
    bookingData.appointment_date = document.getElementById('book-date')?.value;
    bookingData.appointment_time = document.getElementById('book-time')?.value;
    if (!bookingData.appointment_date || !bookingData.appointment_time) { toast('Please select date and time.', 'error'); return; }
    updateSummary(); goToStep(3);
  });

  document.getElementById('step2-back')?.addEventListener('click', () => goToStep(1));
  document.getElementById('step3-back')?.addEventListener('click', () => goToStep(2));

  // Set min date to today
  const dateInput = document.getElementById('book-date');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  // Confirm booking
  document.getElementById('confirm-booking-btn')?.addEventListener('click', async () => {
    showLoader(true);
    const res = await api.post('/appointments/add/', bookingData);
    showLoader(false);
    if (res.ok) {
      const apptId = res.data.data?.appointment_id;
      toast('Appointment booked successfully!', 'success');
      localStorage.setItem('pending_appointment', JSON.stringify({ ...bookingData, appointment_id: apptId }));
      setTimeout(() => window.location.href = `payment.html?appointment_id=${apptId}&amount=${bookingData.total_amount}&customer=${encodeURIComponent(bookingData.customer_name)}`, 1500);
    } else {
      toast(res.data.message || 'Booking failed. Please try again.', 'error');
    }
  });
}

/* ── Payment Page ──────────────────────────── */
async function initPaymentPage() {
  const params = new URLSearchParams(window.location.search);
  const appointmentId = params.get('appointment_id');
  const amount = params.get('amount');
  const customer = params.get('customer');

  // Pre-fill
  const elAmt = document.getElementById('pay-amount');
  const elAppt = document.getElementById('pay-appointment-id');
  const elCustomer = document.getElementById('pay-customer');
  if (elAmt) elAmt.textContent = formatCurrency(amount);
  if (elAppt) elAppt.textContent = `#${appointmentId}`;
  if (elCustomer) elCustomer.textContent = customer;

  const hiddenAppt = document.getElementById('hidden-appointment-id');
  const hiddenCust = document.getElementById('hidden-customer-name');
  const hiddenAmt  = document.getElementById('hidden-amount');
  if (hiddenAppt) hiddenAppt.value = appointmentId;
  if (hiddenCust) hiddenCust.value = customer;
  if (hiddenAmt)  hiddenAmt.value  = amount;

  // Payment method cards
  document.querySelectorAll('.payment-method-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.payment-method-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const method = document.getElementById('selected-payment-method');
      if (method) method.value = card.dataset.method;
    });
  });

  // Submit payment
  document.getElementById('pay-submit-btn')?.addEventListener('click', async () => {
    const method = document.getElementById('selected-payment-method')?.value;
    if (!method) { toast('Please select a payment method.', 'error'); return; }

    showLoader(true);
    const payload = {
      customer_name: customer || 'Guest',
      appointment_id: parseInt(appointmentId) || 0,
      amount: parseFloat(amount) || 0,
      payment_method: method,
      payment_status: 'Paid',
      payment_date: new Date().toISOString().split('T')[0],
    };
    const res = await api.post('/payments/add/', payload);
    showLoader(false);

    if (res.ok) {
      toast('Payment successful! Redirecting...', 'success');
      document.getElementById('payment-success-section')?.classList.remove('hidden');
      document.getElementById('payment-form-section')?.classList.add('hidden');
    } else {
      toast(res.data.message || 'Payment failed.', 'error');
    }
  });
}

/* ── Customer Dashboard ─────────────────────── */
async function initCustomerDashboard() {
  const user = auth.getUser();
  if (!user) { window.location.href = 'login.html'; return; }

  document.querySelectorAll('.user-name-display').forEach(el => el.textContent = user.full_name);
  document.querySelectorAll('.user-email-display').forEach(el => el.textContent = user.email);

  // Fetch all data
  const [apptRes, payRes] = await Promise.all([api.get('/appointments/'), api.get('/payments/')]);

  const allAppts = (apptRes.data?.data || []).filter(a => a.customer_name === user.full_name);
  const allPays  = (payRes.data?.data  || []).filter(p => p.customer_name === user.full_name);

  // Stats
  const upcoming  = allAppts.filter(a => a.appointment_status === 'Booked');
  const completed = allAppts.filter(a => a.appointment_status === 'Completed');
  const totalSpent = allPays.filter(p => p.payment_status === 'Paid').reduce((sum, p) => sum + parseFloat(p.amount), 0);

  document.getElementById('stat-upcoming')?.setAttribute('data-val', upcoming.length);
  document.getElementById('stat-completed')?.setAttribute('data-val', completed.length);
  document.getElementById('stat-spent')?.setAttribute('data-val', formatCurrency(totalSpent));
  document.getElementById('stat-total')?.setAttribute('data-val', allAppts.length);

  // Animate stat values
  document.querySelectorAll('[data-val]').forEach(el => {
    el.textContent = el.getAttribute('data-val');
  });

  // Upcoming appointments
  const upcomingContainer = document.getElementById('upcoming-appointments');
  if (upcomingContainer) {
    if (!upcoming.length) {
      upcomingContainer.innerHTML = `<div style="text-align:center;padding:40px;color:var(--clr-text-muted);"><div style="font-size:3rem;">📅</div><p>No upcoming appointments.</p><a href="booking.html" class="btn btn-gold btn-sm" style="margin-top:16px;">Book Now</a></div>`;
    } else {
      upcomingContainer.innerHTML = upcoming.map(a => `
        <div class="card" style="margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
            <div>
              <div style="font-family:var(--font-display);font-size:1.1rem;margin-bottom:6px;">${a.service_name}</div>
              <div style="color:var(--clr-text-muted);font-size:0.85rem;">Stylist: ${a.stylist_name}</div>
              <div style="color:var(--clr-text-muted);font-size:0.85rem;">${formatDate(a.appointment_date)} at ${formatTime(a.appointment_time)}</div>
            </div>
            <div style="text-align:right;">
              <span class="badge ${getBadgeClass(a.appointment_status)}" style="margin-bottom:12px;">${a.appointment_status}</span><br>
              <strong style="color:var(--clr-gold);">${formatCurrency(a.total_amount)}</strong>
            </div>
          </div>
        </div>
      `).join('');
    }
  }

  // Payment history
  const payContainer = document.getElementById('payment-history');
  if (payContainer) {
    buildTable('payment-history', [
      { key: 'payment_id', label: 'ID' },
      { key: 'appointment_id', label: 'Appt #' },
      { key: 'amount', label: 'Amount', type: 'currency' },
      { key: 'payment_method', label: 'Method' },
      { key: 'payment_status', label: 'Status', type: 'badge' },
      { key: 'payment_date', label: 'Date', type: 'date' },
    ], allPays, null);
  }

  // Sidebar navigation
  document.querySelectorAll('.sidebar-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.sidebar-nav-item').forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
      item.classList.add('active');
      const panel = document.getElementById(item.dataset.panel);
      if (panel) panel.classList.add('active');
    });
  });
}

/* ── Admin Dashboard ────────────────────────── */
async function initAdminDashboard() {
  // Quick check (simple password gate)
  const adminAuth = localStorage.getItem('salon_admin');
  if (!adminAuth) {
    const pwd = prompt('Enter admin password:');
    if (pwd !== 'admin123') { alert('Unauthorized!'); window.location.href = 'index.html'; return; }
    localStorage.setItem('salon_admin', '1');
  }

  // Fetch all data in parallel
  showLoader(true);
  const [custRes, svcRes, styRes, apptRes, payRes] = await Promise.all([
    api.get('/customers/'), api.get('/services/'), api.get('/stylists/'),
    api.get('/appointments/'), api.get('/payments/'),
  ]);
  showLoader(false);

  const customers    = custRes.data?.data  || [];
  const services     = svcRes.data?.data   || [];
  const stylists     = styRes.data?.data   || [];
  const appointments = apptRes.data?.data  || [];
  const payments     = payRes.data?.data   || [];

  // Overview stats
  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('admin-stat-customers',    customers.length);
  setEl('admin-stat-services',     services.length);
  setEl('admin-stat-stylists',     stylists.length);
  setEl('admin-stat-appointments', appointments.length);
  const totalRevenue = payments.filter(p => p.payment_status === 'Paid').reduce((s, p) => s + parseFloat(p.amount), 0);
  setEl('admin-stat-revenue', formatCurrency(totalRevenue));

  // ── Customers Table ───────────
  function loadCustomersTable() {
    buildTable('admin-customers-table', [
      { key: 'customer_id', label: 'ID' },
      { key: 'full_name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'gender', label: 'Gender' },
    ], customers, (row) => `
      <button class="btn btn-danger btn-sm" onclick="adminDeleteCustomer(${row.customer_id})">Delete</button>
    `);
  }

  window.adminDeleteCustomer = async (id) => {
    if (!confirm('Delete this customer?')) return;
    const res = await api.delete(`/customers/delete/${id}/`);
    toast(res.ok ? 'Customer deleted.' : 'Delete failed.', res.ok ? 'success' : 'error');
    if (res.ok) { const idx = customers.findIndex(c => c.customer_id === id); if (idx >= 0) { customers.splice(idx, 1); loadCustomersTable(); } }
  };

  // ── Services Table ────────────
  function loadServicesTable() {
    buildTable('admin-services-table', [
      { key: 'service_id', label: 'ID' },
      { key: 'service_name', label: 'Name' },
      { key: 'category', label: 'Category' },
      { key: 'duration', label: 'Duration (min)' },
      { key: 'price', label: 'Price', type: 'currency' },
    ], services, (row) => `
      <button class="btn btn-outline btn-sm" style="margin-right:6px;" onclick="openEditService(${JSON.stringify(row).split('"').join('&quot;')})">Edit</button>
      <button class="btn btn-danger btn-sm" onclick="adminDeleteService(${row.service_id})">Delete</button>
    `);
  }

  window.adminDeleteService = async (id) => {
    if (!confirm('Delete this service?')) return;
    const res = await api.delete(`/services/delete/${id}/`);
    toast(res.ok ? 'Service deleted.' : 'Delete failed.', res.ok ? 'success' : 'error');
    if (res.ok) { const idx = services.findIndex(s => s.service_id === id); if (idx >= 0) { services.splice(idx, 1); loadServicesTable(); } }
  };

  window.openEditService = (row) => {
    document.getElementById('edit-service-id').value       = row.service_id;
    document.getElementById('edit-service-name').value     = row.service_name;
    document.getElementById('edit-service-category').value = row.category;
    document.getElementById('edit-service-duration').value = row.duration;
    document.getElementById('edit-service-price').value    = row.price;
    document.getElementById('edit-service-desc').value     = row.description;
    openModal('edit-service-modal');
  };

  document.getElementById('edit-service-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-service-id').value;
    const payload = {
      service_name: document.getElementById('edit-service-name').value,
      category:     document.getElementById('edit-service-category').value,
      duration:     document.getElementById('edit-service-duration').value,
      price:        document.getElementById('edit-service-price').value,
      description:  document.getElementById('edit-service-desc').value,
    };
    const res = await api.put(`/services/update/${id}/`, payload);
    if (res.ok) { toast('Service updated!', 'success'); closeModal('edit-service-modal'); Object.assign(services.find(s => s.service_id == id) || {}, res.data.data); loadServicesTable(); }
    else toast('Update failed.', 'error');
  });

  // ── Stylists Table ────────────
  function loadStylistsTable() {
    buildTable('admin-stylists-table', [
      { key: 'stylist_id', label: 'ID' },
      { key: 'stylist_name', label: 'Name' },
      { key: 'specialization', label: 'Specialization' },
      { key: 'experience', label: 'Exp (yrs)' },
      { key: 'phone', label: 'Phone' },
      { key: 'availability', label: 'Status', type: 'badge' },
    ], stylists, (row) => `
      <button class="btn btn-outline btn-sm" style="margin-right:6px;" onclick="openEditStylist(${row.stylist_id})">Edit</button>
      <button class="btn btn-danger btn-sm" onclick="adminDeleteStylist(${row.stylist_id})">Delete</button>
    `);
  }

  window.adminDeleteStylist = async (id) => {
    if (!confirm('Delete this stylist?')) return;
    const res = await api.delete(`/stylists/delete/${id}/`);
    toast(res.ok ? 'Stylist deleted.' : 'Delete failed.', res.ok ? 'success' : 'error');
    if (res.ok) { const idx = stylists.findIndex(s => s.stylist_id === id); if (idx >= 0) { stylists.splice(idx, 1); loadStylistsTable(); } }
  };

  window.openEditStylist = (id) => {
    const row = stylists.find(s => s.stylist_id === id); if (!row) return;
    document.getElementById('edit-stylist-id').value           = row.stylist_id;
    document.getElementById('edit-stylist-name').value         = row.stylist_name;
    document.getElementById('edit-stylist-spec').value         = row.specialization;
    document.getElementById('edit-stylist-exp').value          = row.experience;
    document.getElementById('edit-stylist-phone').value        = row.phone;
    document.getElementById('edit-stylist-avail').value        = row.availability;
    openModal('edit-stylist-modal');
  };

  document.getElementById('edit-stylist-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-stylist-id').value;
    const payload = {
      stylist_name:   document.getElementById('edit-stylist-name').value,
      specialization: document.getElementById('edit-stylist-spec').value,
      experience:     document.getElementById('edit-stylist-exp').value,
      phone:          document.getElementById('edit-stylist-phone').value,
      availability:   document.getElementById('edit-stylist-avail').value,
    };
    const res = await api.put(`/stylists/update/${id}/`, payload);
    if (res.ok) { toast('Stylist updated!', 'success'); closeModal('edit-stylist-modal'); Object.assign(stylists.find(s => s.stylist_id == id) || {}, res.data.data); loadStylistsTable(); }
    else toast('Update failed.', 'error');
  });

  // ── Appointments Table ────────
  function loadAppointmentsTable() {
    buildTable('admin-appointments-table', [
      { key: 'appointment_id', label: 'ID' },
      { key: 'customer_name', label: 'Customer' },
      { key: 'service_name', label: 'Service' },
      { key: 'stylist_name', label: 'Stylist' },
      { key: 'appointment_date', label: 'Date', type: 'date' },
      { key: 'appointment_time', label: 'Time', type: 'time' },
      { key: 'total_amount', label: 'Amount', type: 'currency' },
      { key: 'appointment_status', label: 'Status', type: 'badge' },
    ], appointments, (row) => `
      <select class="form-control" style="width:120px;padding:6px;font-size:0.8rem;" onchange="adminUpdateApptStatus(${row.appointment_id}, this.value)">
        <option ${row.appointment_status==='Booked'?'selected':''}>Booked</option>
        <option ${row.appointment_status==='Completed'?'selected':''}>Completed</option>
        <option ${row.appointment_status==='Cancelled'?'selected':''}>Cancelled</option>
      </select>
      <button class="btn btn-danger btn-sm" style="margin-top:4px;" onclick="adminDeleteAppt(${row.appointment_id})">Del</button>
    `);
  }

  window.adminUpdateApptStatus = async (id, status) => {
    const res = await api.put(`/appointments/update/${id}/`, { appointment_status: status });
    toast(res.ok ? 'Status updated.' : 'Update failed.', res.ok ? 'success' : 'error');
    if (res.ok) { const a = appointments.find(a => a.appointment_id === id); if (a) a.appointment_status = status; }
  };

  window.adminDeleteAppt = async (id) => {
    if (!confirm('Delete this appointment?')) return;
    const res = await api.delete(`/appointments/delete/${id}/`);
    toast(res.ok ? 'Appointment deleted.' : 'Delete failed.', res.ok ? 'success' : 'error');
    if (res.ok) { const idx = appointments.findIndex(a => a.appointment_id === id); if (idx >= 0) { appointments.splice(idx, 1); loadAppointmentsTable(); } }
  };

  // ── Payments Table ────────────
  function loadPaymentsTable() {
    buildTable('admin-payments-table', [
      { key: 'payment_id', label: 'ID' },
      { key: 'customer_name', label: 'Customer' },
      { key: 'appointment_id', label: 'Appt #' },
      { key: 'amount', label: 'Amount', type: 'currency' },
      { key: 'payment_method', label: 'Method' },
      { key: 'payment_status', label: 'Status', type: 'badge' },
      { key: 'payment_date', label: 'Date', type: 'date' },
    ], payments, (row) => `
      <button class="btn btn-danger btn-sm" onclick="adminDeletePayment(${row.payment_id})">Delete</button>
    `);
  }

  window.adminDeletePayment = async (id) => {
    if (!confirm('Delete this payment?')) return;
    const res = await api.delete(`/payments/delete/${id}/`);
    toast(res.ok ? 'Payment deleted.' : 'Delete failed.', res.ok ? 'success' : 'error');
    if (res.ok) { const idx = payments.findIndex(p => p.payment_id === id); if (idx >= 0) { payments.splice(idx, 1); loadPaymentsTable(); } }
  };

  // ── Add Service Form ──────────
  document.getElementById('add-service-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      service_name: document.getElementById('add-svc-name').value,
      category:     document.getElementById('add-svc-cat').value,
      duration:     document.getElementById('add-svc-duration').value,
      price:        document.getElementById('add-svc-price').value,
      description:  document.getElementById('add-svc-desc').value,
    };
    const res = await api.post('/services/add/', payload);
    if (res.ok) { toast('Service added!', 'success'); services.push(res.data.data); loadServicesTable(); e.target.reset(); closeModal('add-service-modal'); }
    else toast(res.data.message || 'Failed to add service.', 'error');
  });

  // ── Add Stylist Form ──────────
  document.getElementById('add-stylist-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      stylist_name:   document.getElementById('add-sty-name').value,
      specialization: document.getElementById('add-sty-spec').value,
      experience:     document.getElementById('add-sty-exp').value,
      phone:          document.getElementById('add-sty-phone').value,
      availability:   document.getElementById('add-sty-avail').value,
    };
    const res = await api.post('/stylists/add/', payload);
    if (res.ok) { toast('Stylist added!', 'success'); stylists.push(res.data.data); loadStylistsTable(); e.target.reset(); closeModal('add-stylist-modal'); }
    else toast(res.data.message || 'Failed to add stylist.', 'error');
  });

  // Load all tables
  loadCustomersTable(); loadServicesTable(); loadStylistsTable(); loadAppointmentsTable(); loadPaymentsTable();

  // Sidebar navigation
  document.querySelectorAll('.sidebar-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.sidebar-nav-item').forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
      item.classList.add('active');
      const panel = document.getElementById(item.dataset.panel);
      if (panel) panel.classList.add('active');
    });
  });

  // Admin logout
  document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
    localStorage.removeItem('salon_admin');
    window.location.href = 'index.html';
  });
}

/* ── Auth Page (Login + Register) ──────────── */
function initAuthPage() {
  // Tab switching
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(tab.dataset.target);
      if (target) target.classList.add('active');
    });
  });

  // Register form
  document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pwd  = document.getElementById('reg-password').value;
    const cpwd = document.getElementById('reg-confirm-password').value;
    if (pwd !== cpwd) { toast('Passwords do not match.', 'error'); return; }
    showLoader(true);
    const payload = {
      full_name: document.getElementById('reg-name').value,
      email:     document.getElementById('reg-email').value,
      phone:     document.getElementById('reg-phone').value,
      gender:    document.getElementById('reg-gender').value,
      password:  pwd,
    };
    const res = await api.post('/customers/add/', payload);
    showLoader(false);
    if (res.ok) {
      toast('Registration successful! Please login.', 'success');
      document.querySelector('.auth-tab[data-target="login-form"]')?.click();
    } else {
      toast(res.data.message || 'Registration failed.', 'error');
    }
  });

  // Login form
  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pwd   = document.getElementById('login-password').value;
    showLoader(true);
    const res = await api.post('/customers/login/', { email, password: pwd });
    showLoader(false);
    if (res.ok) {
      auth.setUser({ ...res.data.data, role: 'customer' });
      toast('Welcome back, ' + res.data.data.full_name + '!', 'success');
      setTimeout(() => window.location.href = 'customer_dashboard.html', 1200);
    } else {
      toast(res.data.message || 'Invalid credentials.', 'error');
    }
  });
}
