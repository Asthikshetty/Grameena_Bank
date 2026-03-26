// ===== GRAMEEN VIKAS BANK — MAIN SCRIPT =====

// ---- NAVBAR SCROLL EFFECT ----
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) {
    nav.style.boxShadow = window.scrollY > 20
      ? '0 4px 20px rgba(0,0,0,0.12)'
      : '0 2px 12px rgba(0,0,0,0.06)';
  }
});

// ---- SET TODAY'S DATE ----
const dateEl = document.getElementById('todayDate');
if (dateEl) {
  const now = new Date();
  dateEl.textContent = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// ===== ADMIN LOGIN =====
function doLogin() {
  const u = document.getElementById('loginUser').value;
  const p = document.getElementById('loginPass').value;
  if (u === 'admin' && p === 'admin123') {
    document.getElementById('loginOverlay').style.display = 'none';
    document.getElementById('adminDash').style.display = 'grid';
  } else {
    alert('Invalid credentials. Use admin / admin123');
  }
}

function doLogout() {
  document.getElementById('loginOverlay').style.display = 'flex';
  document.getElementById('adminDash').style.display = 'none';
}

// ===== ADMIN TABS =====
function showTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));

  const tab = document.getElementById('tab-' + tabName);
  if (tab) tab.classList.add('active');

  const links = document.querySelectorAll('.sidebar-link');
  links.forEach(l => {
    if (l.getAttribute('onclick') && l.getAttribute('onclick').includes(tabName)) {
      l.classList.add('active');
    }
  });

  const titles = { dashboard: 'Dashboard', applications: 'All Applications', approved: 'Approved Loans', rejected: 'Rejected Applications', borrowers: 'Active Borrowers', reports: 'Reports & Analytics' };
  const titleEl = document.getElementById('pageTitle');
  if (titleEl && titles[tabName]) titleEl.textContent = titles[tabName];
  return false;
}

// ===== TABLE SEARCH & FILTER =====
function filterTable() {
  const search = (document.getElementById('searchBox')?.value || '').toLowerCase();
  const status = (document.getElementById('statusFilter')?.value || '').toLowerCase();
  const rows = document.querySelectorAll('#appTableBody tr');
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    const statusCell = row.querySelector('.status');
    const rowStatus = statusCell ? statusCell.textContent.toLowerCase() : '';
    const matchesSearch = !search || text.includes(search);
    const matchesStatus = !status || rowStatus.includes(status.toLowerCase());
    row.style.display = matchesSearch && matchesStatus ? '' : 'none';
  });
}

// ===== APPROVE / REJECT ACTIONS =====
function changeStatus(btn, newStatus) {
  const row = btn.closest('tr');
  const statusCell = row.querySelector('.status');
  if (!statusCell) return;

  statusCell.className = 'status';
  if (newStatus === 'Approved') {
    statusCell.classList.add('approved');
    statusCell.textContent = 'Approved';
    // replace action buttons with just view
    const actionCell = row.querySelector('td:last-child');
    actionCell.innerHTML = '<button class="action-btn view">View Docs</button>';
  } else if (newStatus === 'Rejected') {
    statusCell.classList.add('rejected');
    statusCell.textContent = 'Rejected';
    const actionCell = row.querySelector('td:last-child');
    actionCell.innerHTML = '<button class="action-btn view">View</button>';
  }
}

// ===== LOAN APPLICATION MULTI-STEP =====
function nextStep(step) {
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.prog-step').forEach((p, i) => {
    p.classList.remove('active', 'done');
    if (i + 1 < step) p.classList.add('done');
    if (i + 1 === step) p.classList.add('active');
  });
  const target = document.getElementById('step' + step);
  if (target) target.classList.add('active');
}

function submitForm() {
  const checkbox = document.getElementById('terms');
  if (checkbox && !checkbox.checked) {
    alert('Please agree to the Terms & Conditions to proceed.');
    return;
  }
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  const success = document.getElementById('stepSuccess');
  if (success) {
    success.classList.add('active');
    const appIdEl = document.getElementById('appId');
    if (appIdEl) {
      const id = '#GVB' + Math.floor(100 + Math.random() * 900);
      appIdEl.textContent = id;
    }
  }
}

// Format Aadhaar input
const aadhaarInput = document.getElementById('aadhaar');
if (aadhaarInput) {
  aadhaarInput.addEventListener('input', function () {
    let val = this.value.replace(/\D/g, '').slice(0, 12);
    val = val.replace(/(\d{4})(?=\d)/g, '$1 ');
    this.value = val;
  });
}

// ===== EMI CALCULATOR =====
function syncAndCalc(source) {
  const amtRange = document.getElementById('amtRange');
  const amtInput = document.getElementById('amtInput');
  const rateRange = document.getElementById('rateRange');
  const rateInput = document.getElementById('rateInput');
  const tenureRange = document.getElementById('tenureRange');
  const tenureInput = document.getElementById('tenureInput');

  if (!amtRange) return;

  if (source === 'amt') amtInput.value = amtRange.value;
  if (source === 'amtInput') amtRange.value = amtInput.value;
  if (source === 'rate') rateInput.value = rateRange.value;
  if (source === 'rateInput') rateRange.value = rateInput.value;
  if (source === 'tenure') tenureInput.value = tenureRange.value;
  if (source === 'tenureInput') tenureRange.value = tenureInput.value;

  calculateEMI();
}

function calculateEMI() {
  const amtInput = document.getElementById('amtInput');
  const rateInput = document.getElementById('rateInput');
  const tenureInput = document.getElementById('tenureInput');
  if (!amtInput) return;

  const P = parseFloat(amtInput.value) || 0;
  const annualRate = parseFloat(rateInput.value) || 0;
  const years = parseInt(tenureInput.value) || 1;

  if (P <= 0 || annualRate <= 0) return;

  const R = annualRate / 12 / 100;
  const N = years * 12;
  const EMI = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
  const totalPayable = EMI * N;
  const totalInterest = totalPayable - P;

  const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

  const emiMonthly = document.getElementById('emiMonthly');
  const emiInterest = document.getElementById('emiInterest');
  const emiTotal = document.getElementById('emiTotal');
  if (emiMonthly) emiMonthly.textContent = fmt(EMI);
  if (emiInterest) emiInterest.textContent = fmt(totalInterest);
  if (emiTotal) emiTotal.textContent = fmt(totalPayable);

  // Draw pie chart
  const pieWrap = document.getElementById('pieWrap');
  if (pieWrap) {
    pieWrap.style.display = 'flex';
    drawPie(P, totalInterest);
  }

  // Build amortization table
  buildAmortization(P, R, N, EMI);
}

function drawPie(principal, interest) {
  const canvas = document.getElementById('pieChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const total = principal + interest;
  const principalAngle = (principal / total) * 2 * Math.PI;

  ctx.clearRect(0, 0, 220, 220);
  const cx = 110, cy = 110, r = 90;

  // Principal slice
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + principalAngle);
  ctx.closePath();
  ctx.fillStyle = '#1a5c2e';
  ctx.fill();

  // Interest slice
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, -Math.PI / 2 + principalAngle, -Math.PI / 2 + 2 * Math.PI);
  ctx.closePath();
  ctx.fillStyle = '#e8a44a';
  ctx.fill();

  // Center white circle (donut)
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();

  // % text
  const pct = Math.round((principal / total) * 100);
  ctx.fillStyle = '#1a5c2e';
  ctx.font = 'bold 18px DM Sans';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pct + '%', cx, cy - 8);
  ctx.font = '11px DM Sans';
  ctx.fillStyle = '#5a6a5e';
  ctx.fillText('Principal', cx, cy + 10);
}

function buildAmortization(P, R, N, EMI) {
  const tbody = document.getElementById('amortBody');
  const amortBox = document.getElementById('amortBox');
  if (!tbody || !amortBox) return;

  amortBox.style.display = 'block';
  tbody.innerHTML = '';
  let balance = P;

  for (let i = 1; i <= N; i++) {
    const interest = balance * R;
    const principal = EMI - interest;
    balance -= principal;
    if (balance < 0) balance = 0;

    const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
    const row = document.createElement('tr');
    row.innerHTML = `<td>${i}</td><td>${fmt(EMI)}</td><td>${fmt(principal)}</td><td>${fmt(interest)}</td><td>${fmt(balance)}</td>`;
    tbody.appendChild(row);
  }
}

function setRate(rate) {
  const rateInput = document.getElementById('rateInput');
  const rateRange = document.getElementById('rateRange');
  if (rateInput) rateInput.value = rate;
  if (rateRange) rateRange.value = rate;
  calculateEMI();
}

// Auto-calculate EMI on page load
window.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('amtRange')) {
    calculateEMI();
  }
});