document.addEventListener('DOMContentLoaded', () => {
  const loginSection = document.getElementById('login');
  const dashboardSection = document.getElementById('dashboard');
  const loginForm = document.getElementById('loginForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const tbody = document.getElementById('itemsTbody');
  const createBtn = document.getElementById('createBtn');

  // Filters
  const fBar = document.getElementById('filtersBar');
  const fQ = document.getElementById('f-q');
  const fStatus = document.getElementById('f-status');
  const fSupplier = document.getElementById('f-supplier');
  const fSuppliersList = document.getElementById('suppliersList');
  const fDateFrom = document.getElementById('f-dateFrom');
  const fDateTo = document.getElementById('f-dateTo');
  const fClear = document.getElementById('f-clear');

  // Modals
  const detailsModal = document.getElementById('detailsModal');
  const editModal = document.getElementById('editModal');
  const createModal = document.getElementById('createModal');
  const dName = document.getElementById('d-name');
  const dDesc = document.getElementById('d-desc');
  const dSupplier = document.getElementById('d-supplier');
  const dStatus = document.getElementById('d-status');
  const dLastRentedTo = document.getElementById('d-lastRentedTo');
  const dRentStartDate = document.getElementById('d-rentStartDate');
  const dNextRentalDate = document.getElementById('d-nextRentalDate');
  const dLastMaintenanceDate = document.getElementById('d-lastMaintenanceDate');
  const dNextMaintenanceDate = document.getElementById('d-nextMaintenanceDate');
  const dRentalDueDate = document.getElementById('d-rentalDueDate');
  const dTotalQty = document.getElementById('d-totalQty');
  const dRentedQty = document.getElementById('d-rentedQty');
  const dAvailableQty = document.getElementById('d-availableQty');
  const dDailyRate = document.getElementById('d-dailyRate');
  const dEstimate = document.getElementById('d-estimate');

  const editForm = document.getElementById('editForm');
  const eId = document.getElementById('e-id');
  const eName = document.getElementById('e-name');
  const eDesc = document.getElementById('e-desc');
  const eSupplier = document.getElementById('e-supplier');
  const eStatus = document.getElementById('e-status');
  const eLastRentedTo = document.getElementById('e-lastRentedTo');
  const eRentStartWrap = document.getElementById('e-rentStart-wrap');
  const eRentStartDate = document.getElementById('e-rentStartDate');
  const eNextRentalDate = document.getElementById('e-nextRentalDate');
  const eLastMaintenanceDate = document.getElementById('e-lastMaintenanceDate');
  const eNextMaintenanceDate = document.getElementById('e-nextMaintenanceDate');
  const eRentalDueWrap = document.getElementById('e-rentalDue-wrap');
  const eRentalDueDate = document.getElementById('e-rentalDueDate');
  const eTotalQty = document.getElementById('e-totalQty');
  const eRentedQty = document.getElementById('e-rentedQty');
  const eDailyRate = document.getElementById('e-dailyRate');

  const createForm = document.getElementById('createForm');
  const cName = document.getElementById('c-name');
  const cDesc = document.getElementById('c-desc');
  const cSupplier = document.getElementById('c-supplier');
  const cStatus = document.getElementById('c-status');
  const cLastRentedTo = document.getElementById('c-lastRentedTo');
  const cRentStartWrap = document.getElementById('c-rentStart-wrap');
  const cRentStartDate = document.getElementById('c-rentStartDate');
  const cNextRentalDate = document.getElementById('c-nextRentalDate');
  const cLastMaintenanceDate = document.getElementById('c-lastMaintenanceDate');
  const cNextMaintenanceDate = document.getElementById('c-nextMaintenanceDate');
  const cRentalDueWrap = document.getElementById('c-rentalDue-wrap');
  const cRentalDueDate = document.getElementById('c-rentalDueDate');
  const cTotalQty = document.getElementById('c-totalQty');
  const cRentedQty = document.getElementById('c-rentedQty');
  const cDailyRate = document.getElementById('c-dailyRate');

  // Overview (multi-item timeline)
  const ovAxis = document.getElementById('ov-axis');
  const ovRows = document.getElementById('ov-rows');

  // Session management (demo only)
  const isAuthed = () => localStorage.getItem('authed') === '1';
  const setAuthed = (v) => localStorage.setItem('authed', v ? '1' : '0');

  // Demo dataset. In a real app this would come from an API.
  let items = JSON.parse(localStorage.getItem('items') || 'null') || [
    { id: crypto.randomUUID(), name: 'Producto 1', desc: 'Descripción del producto 1', supplier: 'Proveedor Demo', status: 'rentado', lastRentedTo: 'Cliente A', rentStartDate: '2025-10-30', nextRentalDate: '', rentalDueDate: '2025-10-30', lastMaintenanceDate: '2025-07-01', nextMaintenanceDate: '2025-09-01', totalQty: 5, rentedQty: 2, dailyRate: 0 },
    { id: crypto.randomUUID(), name: 'Producto 2', desc: 'Descripción del producto 2', supplier: 'Proveedor X', status: 'almacen', lastRentedTo: '', rentStartDate: '', nextRentalDate: '', rentalDueDate: '', lastMaintenanceDate: '', nextMaintenanceDate: '', totalQty: 5, rentedQty: 0, dailyRate: 0 },
    { id: crypto.randomUUID(), name: 'Producto 3', desc: 'Descripción del producto 3', supplier: 'Proveedor Y', status: 'mantenimiento', lastRentedTo: 'Cliente B', rentStartDate: '2025-10-15', nextRentalDate: '2025-10-15', rentalDueDate: '', lastMaintenanceDate: '2025-08-10', nextMaintenanceDate: '2025-11-10', totalQty: 5, rentedQty: 1, dailyRate: 0 },
  ];
  // Ensure legacy items have dailyRate
  items = items.map(it => ({ ...it, dailyRate: Number(it.dailyRate ?? 0) || 0 }));

  // Working set for UI (after filters)
  let viewItems = [...items];

  // Chart instance (declare early; use var to avoid TDZ when first render happens before init)
  var chartInstance = null;

  function saveItems() {
    localStorage.setItem('items', JSON.stringify(items));
  }

  function openModal(modal) {
    hideOverviewTooltip();
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
  }
  function closeModal(modal) {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
  }

  // Hide gantt tooltip if visible (used before opening modals)
  function hideOverviewTooltip(){
    const tip = document.querySelector('#overview .ov-tip');
    if (tip) tip.style.display = 'none';
  }

  // Close modal handlers (backdrop or [x] or buttons with data-close-modal)
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (target.matches('[data-close-modal]')) {
      const modal = target.closest('.modal') || document.querySelector('.modal.show');
      if (modal) closeModal(modal);
    }
  });

  function renderTable() {
    if (!tbody) return;
    tbody.innerHTML = viewItems.map(item => {
      const total = Number(item.totalQty ?? 5) || 0;
      const rented = Math.min(Number(item.rentedQty ?? 0) || 0, total);
      const available = Math.max(total - rented, 0);
      const statusCell = `${item.status}${total ? ` (disp ${available}/${total})` : ''}`;
      return `
      <tr data-id="${item.id}">
        <td>${item.name}</td>
        <td>${item.lastRentedTo || ''}</td>
        <td>${statusCell}</td>
        <td>
          <button class="btn-view">Ver Detalles</button>
          <button class="btn-edit">Editar</button>
          <button class="btn-delete">Eliminar</button>
        </td>
      </tr>`;
    }).join('');
    // Update chart after re-render
    renderStatusChart(viewItems);
  }

  // Table action handlers via delegation
  tbody?.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const tr = btn.closest('tr');
    const id = tr?.dataset.id;
    const item = items.find(i => i.id === id);
    if (!item) return;

    if (btn.classList.contains('btn-view')) {
      dName.textContent = item.name;
      dDesc.textContent = item.desc;
      dSupplier.textContent = item.supplier || '';
      dSupplier.classList.toggle('link', !!item.supplier);
      dStatus.textContent = item.status;
      dLastRentedTo.textContent = item.lastRentedTo || '';
      dLastRentedTo.classList.toggle('link', !!item.lastRentedTo);
      dRentStartDate.textContent = item.rentStartDate || '';
      dNextRentalDate.textContent = item.nextRentalDate || '';
      dLastMaintenanceDate.textContent = item.lastMaintenanceDate || '';
      dNextMaintenanceDate.textContent = item.nextMaintenanceDate || '';
      dRentalDueDate.textContent = item.rentalDueDate || '';
      const total = Number(item.totalQty ?? 5) || 0;
      const rented = Math.min(Number(item.rentedQty ?? 0) || 0, total);
      const available = Math.max(total - rented, 0);
      if (dTotalQty) dTotalQty.textContent = String(total);
      if (dRentedQty) dRentedQty.textContent = String(rented);
      if (dAvailableQty) dAvailableQty.textContent = String(available);
      // Tarifa diaria y estimado por periodo (días x tarifa x piezas rentadas)
      const rate = Math.max(0, Number(item.dailyRate || 0) || 0);
      if (dDailyRate) dDailyRate.textContent = rate ? `${fmtMoney(rate)} / día` : '-';
      let estText = '-';
      const s = parseAnyDate(item.rentStartDate);
      let e = parseAnyDate(item.rentalDueDate);
      if (!e) e = new Date(); // si no hay fecha de vencimiento, estimar hasta hoy
      const dayMs = 24*60*60*1000;
      const pieces = Math.min(Math.max(0, Number(item.rentedQty || 0) || 0), Math.max(0, Number(item.totalQty || 0) || 0));
      if (s && !isNaN(s) && e && !isNaN(e) && e > s && rate > 0){
        const days = Math.ceil((e - s) / dayMs);
        const amt = days * rate * (pieces || 1);
        const pz = pieces || 1;
        estText = `${fmtMoney(amt)} (${days} día${days!==1?'s':''} x ${pz} pieza${pz!==1?'s':''})`;
      }
      if (dEstimate) dEstimate.textContent = estText;
      renderTimeline(item);
      openModal(detailsModal);
    } else if (btn.classList.contains('btn-edit')) {
      eId.value = item.id;
      eName.value = item.name;
      eDesc.value = item.desc;
      eSupplier.value = item.supplier || '';
      eStatus.value = item.status;
      eLastRentedTo.value = item.lastRentedTo || '';
      eRentStartDate.value = item.rentStartDate || '';
      eNextRentalDate.value = item.nextRentalDate || '';
      eLastMaintenanceDate.value = item.lastMaintenanceDate || '';
      eNextMaintenanceDate.value = item.nextMaintenanceDate || '';
      if (eRentalDueDate) eRentalDueDate.value = item.rentalDueDate || '';
      if (eTotalQty) eTotalQty.value = Number(item.totalQty ?? 5) || 0;
      if (eRentedQty) eRentedQty.value = Number(item.rentedQty ?? 0) || 0;
      if (eDailyRate) eDailyRate.value = Number(item.dailyRate ?? 0) || 0;
      toggleRentalDue('edit');
      openModal(editModal);
    } else if (btn.classList.contains('btn-delete')) {
      if (confirm(`¿Eliminar "${item.name}"? Esta acción no se puede deshacer.`)) {
        items = items.filter(i => i.id !== id);
        saveItems();
        applyFilters();
      }
    }
  });

  // Edit form submit (ensure modal closes on save)
  editForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = eId.value;
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return;
    items[idx] = {
      ...items[idx],
      name: eName.value.trim(),
      desc: eDesc.value.trim(),
      supplier: eSupplier.value.trim(),
      status: eStatus.value,
      lastRentedTo: eLastRentedTo.value.trim(),
      rentStartDate: eRentStartDate.value,
      nextRentalDate: eNextRentalDate.value,
      lastMaintenanceDate: eLastMaintenanceDate.value,
      nextMaintenanceDate: eNextMaintenanceDate.value,
      rentalDueDate: eStatus.value === 'rentado' ? (eRentalDueDate?.value || '') : '',
      totalQty: Math.max(0, parseInt(eTotalQty?.value || '5', 10) || 0),
      rentedQty: (() => { const t = Math.max(0, parseInt(eTotalQty?.value || '5', 10) || 0); const r = Math.max(0, parseInt(eRentedQty?.value || '0', 10) || 0); return Math.min(r, t); })(),
      dailyRate: Math.max(0, Number(eDailyRate?.value || 0) || 0),
    };
    // maintain supplier directory
    if (window.Clipro) Clipro.addSupplier(items[idx].supplier);
    saveItems();
    applyFilters();
    closeModal(editModal);
  });

  // Create button -> open modal
  createBtn?.addEventListener('click', () => {
    createForm?.reset();
    cStatus.value = 'almacen';
    if (cTotalQty) cTotalQty.value = 5;
    if (cRentedQty) cRentedQty.value = 0;
    if (cDailyRate) cDailyRate.value = 0;
    toggleRentalDue('create');
    openModal(createModal);
  });

  // Create form submit
  createForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const newItem = {
      id: (crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now())) + Math.random().toString(16).slice(2),
      name: cName.value.trim(),
      desc: cDesc.value.trim(),
      supplier: cSupplier.value.trim(),
      status: cStatus.value,
      lastRentedTo: cLastRentedTo.value.trim(),
      rentStartDate: cRentStartDate.value,
      nextRentalDate: cNextRentalDate.value,
      lastMaintenanceDate: cLastMaintenanceDate.value,
      nextMaintenanceDate: cNextMaintenanceDate.value,
      rentalDueDate: cRentalDueDate ? cRentalDueDate.value : '',
      totalQty: Math.max(0, parseInt(cTotalQty?.value || '5', 10) || 0),
      rentedQty: Number(cRentedQty?.value || 0) || 0,
      dailyRate: Math.max(0, Number(cDailyRate?.value || 0) || 0),
    };
    if (!newItem.name || !newItem.desc || !newItem.supplier) return;
    // maintain supplier directory
    if (window.Clipro) Clipro.addSupplier(newItem.supplier);
    items.unshift(newItem);
    saveItems();
    applyFilters();
    closeModal(createModal);
  });

  // Escape key closes the currently open modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.querySelector('.modal.show');
      if (modal) closeModal(modal);
    }
  });

  function dateInRange(dateStr, fromStr, toStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (isNaN(d)) return false;
    if (fromStr) { const f = new Date(fromStr); if (d < f) return false; }
    if (toStr) { const t = new Date(toStr); if (d > t) return false; }
    return true;
  }

  function applyFilters() {
    if (!fBar) {
      viewItems = [...items];
      renderTable();
      populateSuppliersDatalist();
      return;
    }
    const q = (fQ?.value || '').toLowerCase();
    const s = (fStatus?.value || '').toLowerCase();
    const sup = (fSupplier?.value || '').toLowerCase();
    const df = fDateFrom?.value || '';
    const dt = fDateTo?.value || '';

    viewItems = items.filter(it => {
      const matchesQ = !q || (it.name?.toLowerCase().includes(q) || it.desc?.toLowerCase().includes(q));
      const matchesS = !s || (it.status?.toLowerCase() === s);
      const matchesSup = !sup || (it.supplier?.toLowerCase().includes(sup));
      // Date range applies if either nextRentalDate or nextMaintenanceDate falls within range
      const matchesDates = (!df && !dt) || dateInRange(it.nextRentalDate, df, dt) || dateInRange(it.nextMaintenanceDate, df, dt);
      return matchesQ && matchesS && matchesSup && matchesDates;
    });

    renderTable();
    populateSuppliersDatalist();
    renderOverview();
  }

  function populateSuppliersDatalist() {
    if (!fSuppliersList) return;
    const fromItems = Array.from(new Set(items.map(i => (i.supplier || '').trim()).filter(Boolean)));
    const fromClipro = (window.Clipro ? Clipro.getSuppliers() : []);
    const merged = Array.from(new Set([...fromItems, ...fromClipro])).sort();
    fSuppliersList.innerHTML = merged.map(s => `<option value="${s}"></option>`).join('');
  }

  // Filters handlers
  [fQ, fStatus, fSupplier, fDateFrom, fDateTo].forEach(el => el?.addEventListener('input', applyFilters));
  fClear?.addEventListener('click', () => {
    if (fQ) fQ.value = '';
    if (fStatus) fStatus.value = '';
    if (fSupplier) fSupplier.value = '';
    if (fDateFrom) fDateFrom.value = '';
    if (fDateTo) fDateTo.value = '';
    applyFilters();
  });

  function showDashboard() {
    loginSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    applyFilters();
  }

  function showLogin() {
    dashboardSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
  }

  // Init view
  if (isAuthed()) {
    showDashboard();
  } else {
    showLogin();
  }

  // Handle login (very basic demo validation)
  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (username && password) {
      setAuthed(true);
      showDashboard();
    } else {
      alert('Por favor ingresa usuario y contraseña');
    }
  });

  // Handle logout
  logoutBtn?.addEventListener('click', () => {
    setAuthed(false);
    showLogin();
  });

  // Chart: compute status distribution from items
  function computeStatusCounts(list) {
    const counts = {};
    for (const it of list) {
      const key = (it.status || '').toLowerCase();
      if (!key) continue;
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }

  function renderStatusChart(list = items) {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;

    const dataCounts = computeStatusCounts(list);
    const labels = Object.keys(dataCounts);
    const data = Object.values(dataCounts);

    if (labels.length === 0) { labels.push('Sin datos'); data.push(1); }

    const palette = ['#4CAF50','#FF9800','#2196F3','#E91E63','#9C27B0','#607D8B'];
    if (chartInstance) chartInstance.destroy();
    chartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: { labels, datasets: [{ data, backgroundColor: labels.map((_, i) => palette[i % palette.length]) }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, cutout: '60%' }
    });
  }

  // Overview (Gantt-like) functions
  function startOfMonth(d){ const x = new Date(d.getFullYear(), d.getMonth(), 1); x.setHours(0,0,0,0); return x; }
  function addMonths(d, n){ return new Date(d.getFullYear(), d.getMonth() + n, d.getDate()); }
  function labelMonth(d){ return d.toLocaleString(undefined, { month:'short' }); }
  function msBetween(a,b){ return b - a; }

  // Parse helper: accepts 'YYYY-MM-DD' and 'DD/MM/YYYY' (and falls back to Date.parse)
  function parseAnyDate(str){
    if (!str) return null;
    if (typeof str !== 'string') return null;
    const s = str.trim();
    let m;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      const [y,mn,d] = s.split('-').map(Number);
      return new Date(y, mn-1, d);
    }
    if ((m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/))) {
      const [, mm, dd, yyyy] = m;
      return new Date(Number(yyyy), Number(mm)-1, Number(dd));
    }
    if ((m = s.match(/^(\d{2})-(\d{2})-(\d{4})$/))) {
      const [, dd, mm, yyyy] = m; // admit dd-mm-yyyy
      return new Date(Number(yyyy), Number(mm)-1, Number(dd));
    }
    const t = Date.parse(s);
    return isNaN(t) ? null : new Date(t);
  }

  function buildAxis(winStart, winEnd){
    if (!ovAxis) return;
    ovAxis.innerHTML = '';
    const months = [];
    for (let i=0;i<3;i++) months.push(addMonths(winStart, i));
    months.forEach((m, idx) => {
      const tick = document.createElement('div');
      tick.className = 'tick';
      tick.textContent = labelMonth(m);
      ovAxis.appendChild(tick);
    });
  }

  // Month offset for panning the 3-month window (use var to avoid TDZ on first render)
  var ovMonthOffset = 0;

  function renderOverview(){
    if (!ovAxis || !ovRows) return;
    const now = new Date();
    const baseStart = startOfMonth(now);
    const winStart = addMonths(baseStart, ovMonthOffset);
    const winEnd = addMonths(winStart, 3); // 3 months window
    buildAxis(winStart, winEnd);

    // Reset rows; we'll add the today marker after rows are built so we can align to the track area
    ovRows.innerHTML = '';
    const totalMs = msBetween(winStart, winEnd);
    const todayPct = Math.max(0, Math.min(100, (msBetween(winStart, now) / totalMs) * 100));

    // Add a small badge with current day number above the today line
    const ovTodayLabel = document.createElement('div');
    ovTodayLabel.className = 'ov-today-label';
    ovTodayLabel.textContent = String(now.getDate());
    ovRows.appendChild(ovTodayLabel);

    // Ensure a single floating tooltip exists inside #overview
    const overviewEl = document.getElementById('overview');
    let tip = overviewEl?.querySelector('.ov-tip');
    if (overviewEl && !tip){
      tip = document.createElement('div');
      tip.className = 'ov-tip';
      overviewEl.appendChild(tip);
    }

    const DEFAULT_DAYS = 30; // duración asumida si no hay vencimiento

    const list = viewItems.filter(it => (it.status || '').toLowerCase() === 'rentado');

    // Small HTML escape helper for safe tooltip content
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, m => ({'&': '&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[m]));

    list.forEach(it => {
      // Derivar fechas: prioridad a rango start→due; luego start→start+DEFAULT; si no, usar nextRentalDate como punto
      const sRaw = parseAnyDate(it.rentStartDate);
      const eRaw = parseAnyDate(it.rentalDueDate);
      const nxRaw = parseAnyDate(it.nextRentalDate);

      // Escoger fin
      let e = eRaw && !isNaN(eRaw) ? eRaw : null;
      let s = sRaw && !isNaN(sRaw) ? sRaw : null;

      if (!e && s) {
        // sin vencimiento, asumir start + DEFAULT_DAYS
        e = new Date(s.getTime() + DEFAULT_DAYS * 24*60*60*1000);
      }
      if (!s && !e && nxRaw && !isNaN(nxRaw)) {
        // solo próxima renta -> marcador de un día
        e = new Date(nxRaw);
        s = null;
      }
      if (!e || isNaN(e)) return; // aún sin ancla válida

      const hasRange = !!(s && !isNaN(s) && e > s);
      let os, oe;
      if (hasRange) {
        // Clip al periodo y mostrar sólo si hay traslape con la ventana
        os = s < winStart ? winStart : s;
        oe = e > winEnd ? winEnd : e;
        if (oe <= os) return; // no traslape
      } else {
        // Punto: mostrar sólo si cae dentro de la ventana
        if (e < winStart || e > winEnd) return;
        os = e; oe = e;
      }

      const row = document.createElement('div');
      row.className = 'ov-row';
      const label = document.createElement('div');
      label.className = 'ov-label';
      label.textContent = it.name;
      const track = document.createElement('div');
      track.className = 'ov-track';

      const bar = document.createElement('div');
      bar.className = 'ov-bar';
      // Status coloring
      if (now > e) bar.classList.add('overdue');
      else if (hasRange ? (now < s) : (now < e)) bar.classList.add('upcoming');

      const leftPct = (msBetween(winStart, os) / totalMs) * 100;
      // Ensure a minimal visible width for same-day or missing-start ranges
      let widthPct = hasRange ? (msBetween(os, oe) / totalMs) * 100 : 1.5;
      if (!hasRange || widthPct <= 0) widthPct = 1.5; // small but visible
      bar.style.left = `${leftPct}%`;
      bar.style.width = `${widthPct}%`;
      // Enforce a minimum hit-area (in pixels) so hover always fires
      bar.style.minWidth = '6px';
      const nm = esc(it.name);
      const total = Math.max(0, Number(it.totalQty ?? 0) || 0);
      const rented = Math.max(0, Number(it.rentedQty ?? 0) || 0);
      const qtyStr = total ? `${rented} / ${total}` : `${rented}`;
      const client = it.lastRentedTo ? `<div class="tt-row"><span class="tt-label">Cliente:</span><span class="tt-val">${esc(it.lastRentedTo)}</span></div>` : '';
      const entrega = `<div class=\"tt-row\"><span class=\"tt-label\">Entrega:</span><span class=\"tt-val\">${esc(e.toLocaleDateString())}</span></div>`;
      bar.dataset.tip = `
        <div class="tt-title">${nm}</div>
        <div class="tt-row"><span class="tt-label">Cantidad:</span><span class="tt-badge">${esc(qtyStr)}</span></div>
        ${client}
        ${entrega}
      `;
      bar.style.cursor = 'help';

      // Tooltip events
      if (tip) {
        const moveTip = (evt) => {
          const host = overviewEl;
          if (!host) return;
          const r = host.getBoundingClientRect();
          const x = evt.clientX - r.left;
          const y = evt.clientY - r.top;
          tip.style.left = `${Math.max(10, Math.min(r.width - 10, x))}px`;
          tip.style.top = `${Math.max(10, y)}px`;
        };
        bar.addEventListener('mouseenter', (evt) => {
          tip.innerHTML = bar.dataset.tip || '';
          tip.style.display = 'block';
          moveTip(evt);
        });
        bar.addEventListener('mousemove', moveTip);
        bar.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
      }

      track.appendChild(bar);
      row.appendChild(label);
      row.appendChild(track);
      ovRows.appendChild(row);
    });

    // Add today vertical marker and label aligned to the first track (right of labels)
    const firstTrack = ovRows.querySelector('.ov-track');
    if (firstTrack) {
      const rRows2 = ovRows.getBoundingClientRect();
      const rTrack = firstTrack.getBoundingClientRect();
      const xInTrack = (todayPct / 100) * rTrack.width;
      const leftPx = (rTrack.left - rRows2.left) + xInTrack;
      const ovToday = document.createElement('div');
      ovToday.className = 'ov-today';
      ovToday.style.left = `${leftPx}px`;
      ovRows.appendChild(ovToday);

      const clampedX = Math.max(12, Math.min(rRows2.width - 12, leftPx));
      ovTodayLabel.style.left = `${clampedX}px`;
    }

    // Empty state
    if (!ovRows.children.length) {
      const empty = document.createElement('div');
      empty.className = 'legend';
      empty.textContent = 'Sin datos para el periodo. Asegúrate de capturar fechas como YYYY-MM-DD o DD/MM/YYYY.';
      ovRows.appendChild(empty);
    }
  }

  // Rerender overview on resize (percent-based but ensures crisp layout)
  window.addEventListener('resize', renderOverview);

  // Add interactions to pan the 3-month window
  let ovInteractionsAttached = false;
  function attachOverviewInteractionsOnce(){
    if (ovInteractionsAttached) return;
    ovInteractionsAttached = true;
    const host = document.getElementById('overview');
    if (!host) return;

    // Wheel to pan months (scroll up/back => prev month, down/forward => next month)
    const onWheel = (e) => {
      // Allow shift+wheel horizontal or normal wheel to pan
      if (!e.ctrlKey) e.preventDefault();
      const dir = (e.deltaY || e.deltaX) > 0 ? 1 : -1;
      ovMonthOffset += dir;
      renderOverview();
    };
    host.addEventListener('wheel', onWheel, { passive: false });

    // Drag/touch to pan months (axis-locked to horizontal)
    let dragging = false;
    let startX = 0, startY = 0;
    let accDx = 0;
    let axisLocked = false; // true when confirmed horizontal pan; false means undecided
    const thresholdPxPerMonth = () => {
      const r = ovRows.getBoundingClientRect();
      return Math.max(60, r.width / 3); // roughly one month width
    };
    const startDrag = (clientX, clientY) => { dragging = true; startX = clientX; startY = clientY; accDx = 0; axisLocked = false; };
    const moveDrag = (clientX, clientY) => {
      if (!dragging) return;
      const dxTot = clientX - startX;
      const dyTot = clientY - startY;
      // Decide axis: require small threshold and horizontal dominance
      if (!axisLocked) {
        const ax = Math.abs(dxTot), ay = Math.abs(dyTot);
        if (ax > 16 && ax > ay) {
          axisLocked = true; // start horizontal pan
        } else if (ay > 16 && ay >= ax) {
          // user is scrolling vertically; cancel drag so page scroll works
          dragging = false;
          return;
        } else {
          return; // not enough movement yet
        }
      }
      // Horizontal pan: accumulate incremental dx between moves
      const dx = clientX - startX;
      accDx += dx;
      startX = clientX;
      const th = thresholdPxPerMonth();
      while (Math.abs(accDx) >= th) {
        ovMonthOffset += accDx < 0 ? 1 : -1; // drag left => next month
        accDx += accDx < 0 ? th : -th;
        renderOverview();
      }
    };
    const endDrag = () => { dragging = false; accDx = 0; axisLocked = false; };

    // Pointer events cover mouse + touch
    const onPointerDown = (e) => { if (e.button === 0 || e.pointerType !== 'mouse') { startDrag(e.clientX, e.clientY); } };
    const onPointerMove = (e) => moveDrag(e.clientX, e.clientY);
    const onPointerUp = () => endDrag();
    host.addEventListener('pointerdown', onPointerDown);
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerup', onPointerUp);
    host.addEventListener('pointercancel', onPointerUp);
    host.addEventListener('pointerleave', onPointerUp);
  }

  // Initialize suppliers datalist and filters once DOM is ready
  populateSuppliersDatalist();
  applyFilters();
  renderOverview();
  attachOverviewInteractionsOnce();

  // Show/hide rental due date based on status
  function toggleRentalDue(mode) {
    if (mode === 'edit') {
      const show = eStatus?.value === 'rentado';
      if (eRentalDueWrap) eRentalDueWrap.style.display = show ? '' : 'none';
      if (eRentStartWrap) eRentStartWrap.style.display = show ? '' : 'none';
    } else if (mode === 'create') {
      const show = cStatus?.value === 'rentado';
      if (cRentalDueWrap) cRentalDueWrap.style.display = show ? '' : 'none';
      if (cRentStartWrap) cRentStartWrap.style.display = show ? '' : 'none';
    }
  }
  eStatus?.addEventListener('change', () => toggleRentalDue('edit'));
  cStatus?.addEventListener('change', () => toggleRentalDue('create'));

  // Initialize rental due visibility
  toggleRentalDue('edit');
  toggleRentalDue('create');

  // Make supplier/client clickable in details modal
  dSupplier?.addEventListener('click', () => {
    const name = dSupplier.textContent?.trim();
    if (!name) return;
    if (window.Clipro && Clipro.getSupplierHash) location.hash = Clipro.getSupplierHash(name);
  });
  dLastRentedTo?.addEventListener('click', () => {
    const name = dLastRentedTo.textContent?.trim();
    if (!name) return;
    if (window.Clipro && Clipro.getClientHash) location.hash = Clipro.getClientHash(name);
  });

  // Simple hash router to show supplier/client profiles
  const profileSection = document.getElementById('profile');
  const profBack = document.getElementById('prof-back');
  const profTitle = document.getElementById('prof-title');
  const profType = document.getElementById('prof-type');
  const profName = document.getElementById('prof-name');
  const profAvatar = document.getElementById('prof-avatar');
  const profStars = document.getElementById('prof-stars');
  const profTags = document.getElementById('prof-tags');
  const profAssociated = document.getElementById('prof-associated');
  const profNotes = document.getElementById('prof-notes');

  function showSection(section){
    if (!loginSection || !dashboardSection || !profileSection) return;
    [loginSection, dashboardSection, profileSection].forEach(s => s.classList.add('hidden'));
    section.classList.remove('hidden');
  }

  function renderProfile(type, name){
    if (!profileSection) return;
    const isSupplier = type === 'supplier';
    const data = isSupplier ? (Clipro.getSupplierProfile?.(name) || { name })
                            : (Clipro.getClientProfile?.(name) || { name });
    profTitle.textContent = isSupplier ? 'Proveedor' : 'Cliente';
    profType.textContent = isSupplier ? 'Proveedor' : 'Cliente';
    profName.textContent = data.name || name;
    // Avatar initials
    if (profAvatar) {
      const init = (data.name || name || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0,2)
        .map(s => s[0]?.toUpperCase() || '')
        .join('');
      profAvatar.textContent = init || (isSupplier ? 'PR' : 'CL');
    }
    // Stars (0-5)
    if (profStars) {
      const r = Math.max(0, Math.min(5, Number(data.rating ?? 0)));
      const full = '★'.repeat(Math.floor(r));
      const empty = '☆'.repeat(5 - Math.floor(r));
      profStars.textContent = `${full}${empty}`;
      profStars.title = `${r} / 5`;
    }
    // Chips builder
    function fillChips(container, items){
      if (!container) return;
      container.innerHTML = '';
      (items || []).forEach((txt) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        const dot = document.createElement('span');
        dot.className = 'dot';
        const label = document.createElement('span');
        label.textContent = String(txt);
        chip.appendChild(dot);
        chip.appendChild(label);
        container.appendChild(chip);
      });
      if ((items || []).length === 0) {
        const none = document.createElement('span');
        none.style.color = '#90a4ae';
        none.textContent = 'Sin datos';
        container.appendChild(none);
      }
    }
    fillChips(profTags, data.tags || []);
    fillChips(profAssociated, data.associatedCompanies || []);
    profNotes.textContent = data.notes || '';
    showSection(profileSection);
  }

  function handleRoute(){
    const h = location.hash || '';
    const m = h.match(/^#(supplier|client)\/(.+)$/);
    if (m) {
      const type = m[1];
      const name = decodeURIComponent(m[2]);
      renderProfile(type, name);
    } else if (isAuthed()) {
      showSection(dashboardSection);
    } else {
      showSection(loginSection);
    }
  }
  window.addEventListener('hashchange', handleRoute);
  profBack?.addEventListener('click', () => { history.back(); });

  // Init router
  handleRoute();

  // Timeline rendering for details modal
  const tlRoot = document.getElementById('d-timeline');
  const tlStartLabel = document.getElementById('d-tl-start-label');
  const tlEndLabel = document.getElementById('d-tl-end-label');
  const tlRange = document.getElementById('d-tl-range');
  const tlToday = document.getElementById('d-tl-today');
  const tlStatus = document.getElementById('d-tl-status');

  function fmt(d){ return d ? new Date(d).toLocaleDateString() : ''; }
  function parseDate(d){
    if (!d) return null;
    const t = Date.parse(d);
    return isNaN(t) ? null : new Date(t);
  }
  function clamp(v,min,max){ return Math.max(min, Math.min(max, v)); }
  function renderTimeline(item){
    if (!tlRoot) return;
    const start = parseAnyDate(item.rentStartDate);
    const end = parseAnyDate(item.rentalDueDate);
    if (!start || !end || end < start){
      tlRoot.classList.add('hidden');
      return;
    }
    const now = new Date();
    const totalMs = end - start;
    const elapsedMs = clamp(now - start, 0, totalMs);
    const pctElapsed = (elapsedMs / totalMs) * 100;
    tlStartLabel.textContent = `Inicio: ${fmt(start)}`;
    tlEndLabel.textContent = `Entrega: ${fmt(end)}`;
    tlRange.style.width = '100%';
    // today marker position
    tlToday.style.left = `${pctElapsed}%`;
    // status text
    if (now < start) tlStatus.textContent = `Renta aún no iniciada (comienza ${fmt(start)})`;
    else if (now > end) tlStatus.textContent = `Renta vencida el ${fmt(end)}`;
    else tlStatus.textContent = `En curso: ${Math.round(pctElapsed)}% del período`;
    tlRoot.classList.remove('hidden');
  }

  // Money formatter (MXN)
  function fmtMoney(n){
    try { return new Intl.NumberFormat(undefined, { style:'currency', currency:'MXN', maximumFractionDigits:2 }).format(n || 0); }
    catch { return `$${Number(n||0).toFixed(2)}`; }
  }
});