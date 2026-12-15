/* ============================================================
   app.js — نظام جاينت في ملف واحد.
   الترتيب: أدوات العرض ← البيانات والحسابات ← بيانات العرض ←
   الشاشات ← التنقل والأزرار.
   ============================================================ */

/* ---------- ui.js ---------- */
/*
  ui.js — أدوات صغيرة بتستخدمها كل الشاشات.

  هنا بس: تنسيق الأرقام والتواريخ، وبناء الكروت والجداول، والرسايل،
  والورق المطبوع. مفيش أي كلام عن الشغل نفسه (بيع وشراء ومخزن) —
  ده في store.js وملفات الشاشات.
*/

// ---------- نصوص ----------
// بنلف أي نص جاي من البيانات قبل ما نحطه في HTML، عشان علامة زي " أو < متكسرش الصفحة
function esc(text) {
  return String(text === null || text === undefined ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- أرقام ----------
// عملة الشركة — بتيجي من الإعدادات، مش مكتوبة في الكود
let CURRENCY = 'ج.م';

function setCurrency(value) {
  CURRENCY = String(value || '').trim() || 'ج.م';
}

// فلوس: منزلتين عشريتين وفاصل آلاف: 12,450.00
function money(value) {
  const x = Number(value) || 0;
  return x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// كميات: لحد 3 منازل، ومن غير أصفار زيادة: 25 / 12.5
function qty(value) {
  const x = Number(value) || 0;
  return x.toLocaleString('en-US', { maximumFractionDigits: 3 });
}

// رقم جوه الصفحة العربية: بنعزله عشان يترتب صح
function num(value, kind) {
  return '<span class="num">' + (kind === 'qty' ? qty(value) : money(value)) + '</span>';
}

// رقم ملون: أخضر لو موجب وأحمر لو سالب
function signed(value, kind) {
  const x = Number(value) || 0;
  const cls = x < 0 ? 'neg' : (x > 0 ? 'pos' : 'muted');
  return '<span class="num ' + cls + '">' + (kind === 'qty' ? qty(x) : money(x)) + '</span>';
}

// فلوس ومعاها الجنيه
function egp(value) {
  return num(value) + ' <span class="muted">' + esc(CURRENCY) + '</span>';
}

function sum(list) {
  return (list || []).reduce((total, value) => total + (Number(value) || 0), 0);
}

// ---------- تواريخ ----------
function pad2(value) { return String(value).padStart(2, '0'); }

function isoOf(date) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
}

// تاريخ النهارده في جهاز المستخدم بالشكل 2026-12-15
function today() { return isoOf(new Date()); }

// زوّد أو قلل أيام على تاريخ
function dayShift(iso, days) {
  const parts = String(iso).split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  date.setDate(date.getDate() + (Number(days) || 0));
  return isoOf(date);
}

// تاريخ بالعربي للعرض في العنوان: الثلاثاء 15 ديسمبر 2026
function longDate(iso) {
  if (!iso) return '';
  const parts = String(iso).split('-').map(Number);
  if (parts.length !== 3) return String(iso);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(date);
  } catch (e) { return String(iso); }
}

// تاريخ قصير: 15 ديسمبر
function shortDate(iso) {
  if (!iso) return '';
  const parts = String(iso).split('-').map(Number);
  if (parts.length !== 3) return String(iso);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' }).format(date);
  } catch (e) { return String(iso); }
}

function nowText() {
  const date = new Date();
  return isoOf(date) + ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
}

// ---------- قطع الصفحة ----------
// كارت: عنوان + محتوى
function card(title, body, hint) {
  return (
    '<section class="card">' +
      '<div class="card-head"><h2>' + esc(title) + '</h2>' +
      (hint ? '<span class="hint">' + hint + '</span>' : '') +
      '</div>' + body +
    '</section>'
  );
}

// رقم كبير فوق
function kpi(label, value, hint, extraClass) {
  return (
    '<div class="kpi ' + (extraClass || '') + '">' +
      '<div class="label">' + esc(label) + '</div>' +
      '<div class="value num">' + value + '</div>' +
      (hint ? '<div class="hint">' + esc(hint) + '</div>' : '') +
    '</div>'
  );
}

// سطر «اسم ... رقم»
function line(key, value, extraClass) {
  return (
    '<div class="row-line ' + (extraClass || '') + '">' +
      '<span class="k">' + esc(key) + '</span>' +
      '<span class="v">' + value + '</span>' +
    '</div>'
  );
}

// رسالة ملونة: تنبيه أو خطأ أو تمام
function notice(text, kind) {
  return '<div class="notice ' + (kind || '') + '">' + text + '</div>';
}

function empty(text) {
  return '<div class="empty">' + esc(text || 'مفيش حاجة هنا لسه') + '</div>';
}

// جدول
// head: ["كود", "اسم"...]   rows: [[...], ...] أو [{cells:[...], click:'id'}]
function table(head, rows, settings) {
  const options = settings || {};
  if (!rows || rows.length === 0) return empty(options.empty || 'مفيش حاجة هنا لسه');

  const hide = options.hideOnPhone || [];
  const cell = (tag, content, index) =>
    '<' + tag + (hide.indexOf(index) !== -1 ? ' class="hide-sm"' : '') + '>' + content + '</' + tag + '>';

  let html = '<div class="table-wrap"><table class="table">';
  html += '<thead><tr>';
  head.forEach((title, index) => { html += cell('th', title, index); });
  html += '</tr></thead><tbody>';

  for (const row of rows) {
    const cells = row.cells || row;
    const attrs = row.click ? ' class="clickable" data-click="' + esc(row.click) + '"' : '';
    html += '<tr' + attrs + '>';
    cells.forEach((content, index) => { html += cell('td', content, index); });
    html += '</tr>';
  }
  html += '</tbody>';

  if (options.foot) {
    html += '<tfoot><tr>';
    options.foot.forEach((content, index) => { html += cell('td', content, index); });
    html += '</tr></tfoot>';
  }

  html += '</table></div>';
  return html;
}

// قايمة اختيارات جاهزة: [{value, label}]
function options(list, selected, placeholder) {
  let html = placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '';
  for (const entry of list || []) {
    const isSelected = String(entry.value) === String(selected) ? ' selected' : '';
    html += '<option value="' + esc(entry.value) + '"' + isSelected + '>' + esc(entry.label) + '</option>';
  }
  return html;
}

// خانة إدخال جاهزة
function field(label, inputHtml, extraClass) {
  return (
    '<div class="field ' + (extraClass || '') + '">' +
      '<label>' + esc(label) + '</label>' + inputHtml +
    '</div>'
  );
}

// ---------- قراءة القيم من الشاشة ----------
function inputValue(root, name) {
  const node = root.querySelector('[name="' + name + '"]');
  return node ? String(node.value).trim() : '';
}

function inputNumber(root, name) {
  const raw = inputValue(root, name).replace(/,/g, '');
  const value = Number(raw);
  return Number.isFinite(value) ? value : 0;
}

// ---------- رسالة قصيرة ----------
let toastTimer = null;

function toast(message, kind) {
  const box = document.getElementById('toast');
  if (!box) return;
  box.textContent = message;
  box.className = 'toast ' + (kind || '');
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, kind === 'bad' ? 6000 : 3500);
}

// ---------- النوافذ ----------
function openModal(title, body, foot) {
  const box = document.getElementById('modal');
  box.innerHTML =
    '<div class="modal-card">' +
      '<div class="modal-head"><h2>' + esc(title) + '</h2>' +
      '<button class="icon-btn" type="button" onclick="App.closeModal()" aria-label="قفل">×</button></div>' +
      '<div class="modal-body">' + body + '</div>' +
      (foot ? '<div class="modal-foot">' + foot + '</div>' : '') +
    '</div>';
  box.hidden = false;
  document.body.classList.add('modal-open');
}

function closeModal() {
  const box = document.getElementById('modal');
  if (!box) return;
  box.hidden = true;
  box.innerHTML = '';
  document.body.classList.remove('modal-open');
}

function modalOpen() {
  const box = document.getElementById('modal');
  return box && !box.hidden;
}

// ---------- الورق المطبوع ----------
// الورقة الرسمية: شريط علوي بلون الشركة، بيانات، جدول، وإجماليات.
// نفس الشكل على الشاشة وفي الطباعة، فاللي تشوفه هو اللي يطلع من الطابعة.
function paper(parts) {
  const meta = (parts.meta || []).map((cell) =>
    '<div class="meta-cell"><span>' + esc(cell.label) + '</span><strong>' + (cell.html || esc(cell.value || '')) + '</strong></div>'
  ).join('');

  return (
    '<div class="print-overlay">' +
      '<div class="print-bar no-print">' +
        '<button class="btn" type="button" onclick="App.printNow()">طباعة / PDF</button>' +
        '<button class="btn ghost" type="button" onclick="App.closePrint()">رجوع</button>' +
      '</div>' +
      '<div class="print-sheet">' +
        '<div class="print-band">' +
          '<div class="print-doc"><span class="print-doc-ar">' + esc(parts.docAr) + '</span>' +
            '<span class="print-doc-en">' + esc(parts.docEn || '') + '</span></div>' +
          '<div class="print-brand logo-missing"><div class="print-plate">' +
            '<span class="print-wordmark" style="display:block">' +
              '<span class="wm-en">GIANT</span>' +
              '<span class="wm-ar">' + esc(parts.company || 'جاينت فريش فروتس') + '</span>' +
            '</span>' +
          '</div></div>' +
        '</div>' +
        '<div class="print-meta">' + meta + '</div>' +
        (parts.body || '') +
        (parts.footNote ? '<div class="print-foot"><span class="foot-mark">' + esc(parts.footerMark || 'GIANT') + '</span><span>' + esc(parts.footNote) + '</span></div>' : '') +
      '</div>' +
    '</div>'
  );
}

function openPrint(html) {
  const host = document.getElementById('printHost');
  host.innerHTML = html;
  host.hidden = false;
  document.body.classList.add('sheet-open');
  window.scrollTo(0, 0);
}

function closePrint() {
  const host = document.getElementById('printHost');
  if (!host) return;
  host.hidden = true;
  host.innerHTML = '';
  document.body.classList.remove('sheet-open');
}

function printNow() {
  window.print();
}

// ---------- قايمة طرق الدفع ----------
function paymentMethods() {
  return ['كاش', 'تحويل بنكي', 'إنستا باي', 'فودافون كاش', 'شيك'];
}

/* ---------- store.js ---------- */
/*
  store.js — كل حاجة عن البيانات.

  التخزين في متصفح الجهاز (localStorage)، والحسابات (المخزون، أرصدة العملاء،
  كشف الحساب، تقرير اليوم)، والنسخ الاحتياطي والاسترجاع.

  مفيش أي لمسة للشاشة هنا — الشاشات في مجلد screens.
*/

const DB_KEY = 'giant_ops_v1';
const DEMO_KEY = 'giant_ops_demo_v1';

// نسخة تجريبية؟ (?demo=1) — بتتخزن في مكان لوحدها عشان متختلطش بشغل حقيقي
const IS_DEMO = new URLSearchParams(location.search).get('demo') === '1';
const STORE_KEY = IS_DEMO ? DEMO_KEY : DB_KEY;

let DB = null;

// ---------- أدوات ----------
function uid(prefix) {
  return (prefix || 'x') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
}

function round2(value) { return Math.round((Number(value) || 0) * 100) / 100; }
function round3(value) { return Math.round((Number(value) || 0) * 1000) / 1000; }

// أي قيمة داخلة من الشاشة بتتحول لرقم بأمان
function n(value) {
  const x = Number(String(value === null || value === undefined ? '' : value).replace(/,/g, '').trim());
  return Number.isFinite(x) ? x : 0;
}

// ---------- الهيكل الفاضي ----------
function blankDB() {
  return {
    v: 1,
    settings: {
      company: 'جاينت فريش فروتس',
      phone: '',
      address: '',
      currency: 'ج.م',
      nextNo: 1,
      nextPurchaseNo: 1,
      openedAt: today(),
      savedAt: '',
      cashOpening: { 'كاش': 0, 'تحويل بنكي': 0, 'إنستا باي': 0, 'فودافون كاش': 0, 'شيك': 0 },
    },
    items: [],
    customers: [],
    suppliers: [],
    moves: [],
    invoices: [],
    payments: [],
    purchases: [],
    supplierPayments: [],
    expenses: [],
  };
}

// أي ملف قديم أو ناقص بيتظبط على الهيكل الحالي
function migrate(data) {
  const out = blankDB();
  if (!data || typeof data !== 'object') return out;
  out.settings = Object.assign(out.settings, data.settings || {});
  ['items', 'customers', 'suppliers', 'moves', 'invoices', 'payments', 'purchases', 'supplierPayments', 'expenses']
    .forEach((key) => {
      out[key] = Array.isArray(data[key]) ? data[key] : [];
    });
  out.settings.cashOpening = Object.assign(
    { 'كاش': 0, 'تحويل بنكي': 0, 'إنستا باي': 0, 'فودافون كاش': 0, 'شيك': 0 },
    out.settings.cashOpening || {}
  );

  // النسخ القديمة كانت بتسجل البضاعة الداخلة كحركة مخزن. بنحولها لفواتير مشتريات
  // عشان المشتريات تبقى ليها مورد ومستحق.
  const legacy = out.moves.filter((move) => move.kind !== 'adjust');
  if (legacy.length) {
    let supplier = out.suppliers.find((entry) => entry.name === 'مورد غير محدد');
    if (!supplier) {
      supplier = { id: 'sup-legacy', code: 'S-00', name: 'مورد غير محدد', phone: '', area: '', opening: 0, note: 'من نسخة قديمة' };
      out.suppliers.push(supplier);
    }
    legacy.forEach((move) => {
      const item = out.items.find((entry) => entry.id === move.itemId);
      out.purchases.push({
        id: 'pur-' + move.id,
        no: 'PUR-قديم-' + String(out.purchases.length + 1),
        date: move.date || out.settings.openedAt,
        supplierId: supplier.id,
        lines: [{
          itemId: move.itemId,
          name: item ? item.name : '',
          qty: n(move.qty),
          unit: 'base',
          base: n(move.qty),
          price: n(move.price),
          total: round2(n(move.qty) * n(move.price)),
        }],
        shipping: 0,
        discount: 0,
        paid: 0,
        method: 'كاش',
        note: move.note || 'حركة قديمة',
        created: new Date().toISOString(),
      });
    });
    out.moves = out.moves.filter((move) => move.kind === 'adjust');
  }
  out.v = 1;
  return out;
}

// ---------- القراءة والكتابة ----------
function loadDB() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw));
  } catch (e) {
    console.error('مشكلة في قراءة البيانات', e);
    return null;
  }
}

function saveDB() {
  try {
    DB.settings.savedAt = nowText();
    localStorage.setItem(STORE_KEY, JSON.stringify(DB));
    return true;
  } catch (e) {
    console.error('مشكلة في الحفظ', e);
    toast('المتصفح مش قادر يحفظ البيانات. اعمل نسخة احتياطية حالًا.', 'bad');
    return false;
  }
}

function storageSize() {
  try {
    const raw = localStorage.getItem(STORE_KEY) || '';
    const bytes = new Blob([raw]).size;
    return bytes > 1048576 ? (bytes / 1048576).toFixed(1) + ' ميجا' : Math.max(1, Math.round(bytes / 1024)) + ' كيلو';
  } catch (e) { return '—'; }
}

// أول تشغيل: يا إما بيانات محفوظة، يا إما نسخة تجريبية، يا إما ملف فاضي
function bootDB() {
  DB = loadDB();
  if (!DB) {
    DB = IS_DEMO ? demoData() : blankDB();
    saveDB();
  }
  setCurrency(DB.settings.currency);
  return DB;
}

// ---------- بحث سريع ----------
function itemById(id) { return DB.items.find((item) => item.id === id) || null; }
function custById(id) { return DB.customers.find((customer) => customer.id === id) || null; }
function itemName(id) { const item = itemById(id); return item ? item.name : 'صنف محذوف'; }
function custName(id) { const customer = custById(id); return customer ? customer.name : 'عميل محذوف'; }

function nextItemCode() {
  const numbers = DB.items.map((item) => Number(String(item.code || '').replace(/\D/g, '')) || 0);
  return 'IT-' + String(Math.max(0, ...numbers) + 1).padStart(2, '0');
}

function nextCustomerCode() {
  const numbers = DB.customers.map((customer) => Number(String(customer.code || '').replace(/\D/g, '')) || 0);
  return 'C-' + String(Math.max(0, ...numbers) + 1).padStart(2, '0');
}

function nextInvoiceNo() {
  return 'INV-' + String(n(DB.settings.nextNo) || 1).padStart(4, '0');
}

// ---------- المخزون ----------
// كل الكميات بتتحسب بالوحدة الأساسية للصنف (بانت / كجم / علبة...).
// الداخل من المشتريات والتسويات في moves، والخارج من بنود فواتير البيع.
function stockOf(itemId) {
  const item = itemById(itemId);
  let total = item ? n(item.opening) : 0;
  for (const move of DB.moves) {
    if (move.itemId === itemId) total += n(move.qty);
  }
  for (const purchase of DB.purchases) {
    for (const row of purchase.lines) {
      if (row.itemId === itemId) total += n(row.base);
    }
  }
  for (const invoice of DB.invoices) {
    for (const row of invoice.lines) {
      if (row.itemId === itemId) total -= n(row.base);
    }
  }
  return round3(total);
}

// نفس الرصيد بالكيلو، لو الصنف ليه وزن للوحدة
function stockKg(itemId) {
  const item = itemById(itemId);
  if (!item || !n(item.kgPerUnit)) return 0;
  return round3(stockOf(itemId) * n(item.kgPerUnit));
}

function stockValue() {
  return round2(sum(DB.items.map((item) => stockOf(item.id) * n(item.cost))));
}

function lowStockItems() {
  return DB.items.filter((item) => stockOf(item.id) <= n(item.reorder));
}

// ---------- الفواتير ----------
function invoiceLinesTotal(invoice) {
  return round2(sum(invoice.lines.map((row) => n(row.total))));
}

function invoiceTotal(invoice) {
  return round2(invoiceLinesTotal(invoice) + n(invoice.shipping) - n(invoice.discount));
}

function invoicePaid(invoice) {
  if (invoice.kind === 'cash') return invoiceTotal(invoice);
  return round2(sum(DB.payments.filter((payment) => payment.invoiceId === invoice.id).map((payment) => n(payment.amount))));
}

function invoiceRemaining(invoice) {
  return round2(invoiceTotal(invoice) - invoicePaid(invoice));
}

function customerInvoices(customerId) {
  return DB.invoices
    .filter((invoice) => invoice.customerId === customerId)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function customerPayments(customerId) {
  return DB.payments
    .filter((payment) => payment.customerId === customerId)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// رصيد العميل = رصيد افتتاحي + الآجل − كل التحصيلات
function customerBalance(customerId) {
  const customer = custById(customerId);
  let balance = customer ? n(customer.opening) : 0;
  for (const invoice of DB.invoices) {
    if (invoice.customerId === customerId && invoice.kind === 'credit') balance += invoiceTotal(invoice);
  }
  for (const payment of DB.payments) {
    if (payment.customerId === customerId) balance -= n(payment.amount);
  }
  return round2(balance);
}

function totalCustomerDebt() {
  return round2(sum(DB.customers.map((customer) => Math.max(0, customerBalance(customer.id)))));
}

// ---------- كشف الحساب ----------
// كل فاتورة (عليها)، وكل تحصيل (ليها)، والرصيد بيمشي مع السطر.
// الفاتورة الكاش بتتسجل مدفوعة في نفس اليوم، عشان الرصيد يفضل صح.
function statementOf(customerId) {
  const customer = custById(customerId);
  const rows = [];

  for (const invoice of DB.invoices.filter((entry) => entry.customerId === customerId)) {
    const total = invoiceTotal(invoice);
    rows.push({
      date: invoice.date,
      order: 1,
      label: 'فاتورة ' + invoice.no,
      detail: invoice.kind === 'cash' ? 'كاش' : 'آجل',
      debit: total,
      credit: invoice.kind === 'cash' ? total : 0,
    });
  }

  for (const payment of DB.payments.filter((entry) => entry.customerId === customerId)) {
    const invoice = payment.invoiceId ? DB.invoices.find((entry) => entry.id === payment.invoiceId) : null;
    rows.push({
      date: payment.date,
      order: 2,
      label: invoice ? 'تحصيل فاتورة ' + invoice.no : 'تحصيل على الحساب',
      detail: payment.method || '',
      debit: 0,
      credit: n(payment.amount),
    });
  }

  rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.order - b.order));

  const opening = customer ? n(customer.opening) : 0;
  let running = opening;
  for (const row of rows) {
    running = round2(running + row.debit - row.credit);
    row.balance = running;
  }

  return { opening, rows, closing: running };
}

// ---------- الكتابة ----------
function saveItem(data, id) {
  const existing = id ? itemById(id) : null;
  const record = {
    id: existing ? existing.id : uid('it'),
    code: data.code || (existing ? existing.code : nextItemCode()),
    name: data.name,
    unit: data.unit || 'كجم',
    kgPerUnit: n(data.kgPerUnit),
    price: n(data.price),
    priceKg: n(data.priceKg),
    cost: n(data.cost),
    reorder: n(data.reorder),
    opening: existing ? n(existing.opening) : n(data.opening),
    active: true,
  };
  if (existing) Object.assign(existing, record);
  else DB.items.push(record);
  saveDB();
  return record;
}

function deleteItem(id) {
  const used =
    DB.invoices.some((invoice) => invoice.lines.some((row) => row.itemId === id)) ||
    DB.moves.some((move) => move.itemId === id);
  if (used) return { ok: false, reason: 'الصنف عليه حركة (فواتير أو مشتريات) — مينفعش يتمسح. سيب رصيده صفر.' };
  DB.items = DB.items.filter((item) => item.id !== id);
  saveDB();
  return { ok: true };
}

function saveCustomer(data, id) {
  const existing = id ? custById(id) : null;
  const record = {
    id: existing ? existing.id : uid('cus'),
    code: data.code || (existing ? existing.code : nextCustomerCode()),
    name: data.name,
    phone: data.phone || '',
    area: data.area || '',
    opening: existing ? n(existing.opening) : n(data.opening),
    note: data.note || '',
  };
  if (existing) Object.assign(existing, record);
  else DB.customers.push(record);
  saveDB();
  return record;
}

function deleteCustomer(id) {
  const used =
    DB.invoices.some((invoice) => invoice.customerId === id) ||
    DB.payments.some((payment) => payment.customerId === id);
  if (used) return { ok: false, reason: 'العميل عليه فواتير أو تحصيلات — مينفعش يتمسح.' };
  DB.customers = DB.customers.filter((customer) => customer.id !== id);
  saveDB();
  return { ok: true };
}

// حركة مخزن: بضاعة داخلة (شراء) أو تسوية جرد (بالفرق)
function addMove(data) {
  const move = {
    id: uid('mov'),
    date: data.date || today(),
    itemId: data.itemId,
    kind: data.kind || 'in',
    qty: n(data.qty),
    price: n(data.price),
    ref: data.ref || '',
    note: data.note || '',
    created: new Date().toISOString(),
  };
  DB.moves.push(move);
  saveDB();
  return move;
}

function deleteMove(id) {
  DB.moves = DB.moves.filter((move) => move.id !== id);
  saveDB();
}

// فاتورة بيع: البنود بتيجي جاهزة بالوحدة الأساسية محسوبة (base)
function addInvoice(data) {
  const invoice = {
    id: uid('inv'),
    no: nextInvoiceNo(),
    date: data.date || today(),
    customerId: data.customerId,
    kind: data.kind === 'credit' ? 'credit' : 'cash',
    method: data.method || 'كاش',
    lines: (data.lines || []).map((row) => ({
      itemId: row.itemId,
      name: row.name || itemName(row.itemId),
      qty: n(row.qty),
      unit: row.unit === 'kg' ? 'kg' : 'base',
      base: round3(row.base),
      price: n(row.price),
      total: round2(n(row.qty) * n(row.price)),
    })),
    shipping: n(data.shipping),
    discount: n(data.discount),
    note: data.note || '',
    created: new Date().toISOString(),
  };
  DB.settings.nextNo = n(DB.settings.nextNo) + 1;
  DB.invoices.push(invoice);
  saveDB();
  return invoice;
}

function deleteInvoice(id) {
  DB.invoices = DB.invoices.filter((invoice) => invoice.id !== id);
  DB.payments = DB.payments.map((payment) =>
    payment.invoiceId === id ? Object.assign({}, payment, { invoiceId: '' }) : payment);
  saveDB();
}

function addPayment(data) {
  const payment = {
    id: uid('pay'),
    date: data.date || today(),
    customerId: data.customerId,
    invoiceId: data.invoiceId || '',
    amount: n(data.amount),
    method: data.method || 'كاش',
    note: data.note || '',
    created: new Date().toISOString(),
  };
  DB.payments.push(payment);
  saveDB();
  return payment;
}

function deletePayment(id) {
  DB.payments = DB.payments.filter((payment) => payment.id !== id);
  saveDB();
}

// ---------- تقرير اليوم ----------
function dayReport(date) {
  const invoices = DB.invoices.filter((invoice) => invoice.date === date);
  const payments = DB.payments.filter((payment) => payment.date === date);
  const moves = DB.moves.filter((move) => move.date === date);

  const sales = round2(sum(invoices.map(invoiceTotal)));
  const cash = round2(sum(invoices.filter((invoice) => invoice.kind === 'cash').map(invoiceTotal)));
  const credit = round2(sales - cash);
  const collected = round2(sum(payments.map((payment) => n(payment.amount))));

  const itemsMap = {};
  for (const invoice of invoices) {
    for (const row of invoice.lines) {
      const key = row.itemId;
      if (!itemsMap[key]) itemsMap[key] = { itemId: key, name: row.name || itemName(key), qty: 0, kg: 0, value: 0 };
      const item = itemById(key);
      itemsMap[key].qty += n(row.qty);
      itemsMap[key].kg += n(item && item.kgPerUnit) ? n(row.base) * n(item.kgPerUnit) : 0;
      itemsMap[key].value += n(row.total);
    }
  }

  const methods = {};
  for (const payment of payments) {
    const key = payment.method || 'كاش';
    methods[key] = round2((methods[key] || 0) + n(payment.amount));
  }

  return {
    date,
    invoices,
    payments,
    moves,
    sales,
    cash,
    credit,
    collected,
    items: Object.values(itemsMap).sort((a, b) => b.value - a.value),
    methods,
  };
}

// ---------- نسخة احتياطية ----------
function backupText() {
  return JSON.stringify(DB, null, 2);
}

function backupName() {
  const stamp = nowText().replace(/[: ]/g, '-');
  return 'جاينت-نسخة-' + stamp + '.json';
}

function restoreText(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !Array.isArray(data.items) || !Array.isArray(data.invoices)) {
    throw new Error('الملف ده مش نسخة احتياطية من النظام');
  }
  DB = migrate(data);
  saveDB();
  setCurrency(DB.settings.currency);
  return DB;
}

function resetAll() {
  DB = blankDB();
  saveDB();
}

function resetDemo() {
  DB = demoData();
  saveDB();
  setCurrency(DB.settings.currency);
}

/* ---------- الموردين ---------- */
function supplierById(id) { return DB.suppliers.find((supplier) => supplier.id === id) || null; }
function supplierName(id) { const supplier = supplierById(id); return supplier ? supplier.name : 'مورد محذوف'; }

function nextSupplierCode() {
  const numbers = DB.suppliers.map((supplier) => Number(String(supplier.code || '').replace(/\D/g, '')) || 0);
  return 'S-' + String(Math.max(0, ...numbers) + 1).padStart(2, '0');
}

function saveSupplier(data, id) {
  const existing = id ? supplierById(id) : null;
  const record = {
    id: existing ? existing.id : uid('sup'),
    code: data.code || (existing ? existing.code : nextSupplierCode()),
    name: data.name,
    phone: data.phone || '',
    area: data.area || '',
    opening: existing ? n(existing.opening) : n(data.opening),
    note: data.note || '',
  };
  if (existing) Object.assign(existing, record);
  else DB.suppliers.push(record);
  saveDB();
  return record;
}

function deleteSupplier(id) {
  const used = DB.purchases.some((purchase) => purchase.supplierId === id) ||
    DB.supplierPayments.some((payment) => payment.supplierId === id);
  if (used) return { ok: false, reason: 'المورد عليه مشتريات أو دفعات — مينفعش يتمسح.' };
  DB.suppliers = DB.suppliers.filter((supplier) => supplier.id !== id);
  saveDB();
  return { ok: true };
}

/* ---------- المشتريات ---------- */
function nextPurchaseNo() {
  return 'PUR-' + String(n(DB.settings.nextPurchaseNo) || 1).padStart(4, '0');
}

function purchaseTotal(purchase) {
  return round2(sum(purchase.lines.map((row) => n(row.total))) + n(purchase.shipping) - n(purchase.discount));
}

// المدفوع في الفاتورة وقت الشراء + أي دفعة مربوطة بيها بعد كده
function purchasePaid(purchase) {
  return round2(n(purchase.paid) + sum(DB.supplierPayments
    .filter((payment) => payment.purchaseId === purchase.id)
    .map((payment) => n(payment.amount))));
}

function purchaseRemaining(purchase) { return round2(purchaseTotal(purchase) - purchasePaid(purchase)); }

function addPurchase(data) {
  const purchase = {
    id: uid('pur'),
    no: nextPurchaseNo(),
    date: data.date || today(),
    supplierId: data.supplierId,
    lines: (data.lines || []).map((row) => ({
      itemId: row.itemId,
      name: row.name || itemName(row.itemId),
      qty: n(row.qty),
      unit: row.unit === 'kg' ? 'kg' : 'base',
      base: round3(row.base),
      price: n(row.price),
      total: round2(n(row.qty) * n(row.price)),
    })),
    shipping: n(data.shipping),
    discount: n(data.discount),
    paid: n(data.paid),
    method: data.method || 'كاش',
    note: data.note || '',
    created: new Date().toISOString(),
  };
  DB.settings.nextPurchaseNo = n(DB.settings.nextPurchaseNo) + 1;
  DB.purchases.push(purchase);
  saveDB();
  return purchase;
}

function deletePurchase(id) {
  DB.purchases = DB.purchases.filter((purchase) => purchase.id !== id);
  DB.supplierPayments = DB.supplierPayments.map((payment) =>
    payment.purchaseId === id ? Object.assign({}, payment, { purchaseId: '' }) : payment);
  saveDB();
}

// رصيد المورد = رصيد افتتاحي + متبقي المشتريات − الدفعات
function supplierBalance(id) {
  const supplier = supplierById(id);
  let balance = supplier ? n(supplier.opening) : 0;
  for (const purchase of DB.purchases) {
    if (purchase.supplierId === id) balance += purchaseTotal(purchase) - n(purchase.paid);
  }
  for (const payment of DB.supplierPayments) {
    if (payment.supplierId === id) balance -= n(payment.amount);
  }
  return round2(balance);
}

function totalSupplierDebt() {
  return round2(sum(DB.suppliers.map((supplier) => Math.max(0, supplierBalance(supplier.id)))));
}

function addSupplierPayment(data) {
  const payment = {
    id: uid('spay'),
    date: data.date || today(),
    supplierId: data.supplierId,
    purchaseId: data.purchaseId || '',
    amount: n(data.amount),
    method: data.method || 'كاش',
    note: data.note || '',
    created: new Date().toISOString(),
  };
  DB.supplierPayments.push(payment);
  saveDB();
  return payment;
}

function deleteSupplierPayment(id) {
  DB.supplierPayments = DB.supplierPayments.filter((payment) => payment.id !== id);
  saveDB();
}

function supplierStatement(supplierId) {
  const supplier = supplierById(supplierId);
  const rows = [];

  for (const purchase of DB.purchases.filter((entry) => entry.supplierId === supplierId)) {
    const total = purchaseTotal(purchase);
    rows.push({
      date: purchase.date,
      order: 1,
      label: 'فاتورة مشتريات ' + purchase.no,
      detail: n(purchase.paid) > 0 ? 'مدفوع عند الشراء ' + money(n(purchase.paid)) : '',
      debit: total,
      credit: n(purchase.paid),
    });
  }

  for (const payment of DB.supplierPayments.filter((entry) => entry.supplierId === supplierId)) {
    const purchase = payment.purchaseId ? DB.purchases.find((entry) => entry.id === payment.purchaseId) : null;
    rows.push({
      date: payment.date,
      order: 2,
      label: purchase ? 'دفعة على ' + purchase.no : 'دفعة على الحساب',
      detail: payment.method || '',
      debit: 0,
      credit: n(payment.amount),
    });
  }

  rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.order - b.order));

  const opening = supplier ? n(supplier.opening) : 0;
  let running = opening;
  for (const row of rows) {
    running = round2(running + row.debit - row.credit);
    row.balance = running;
  }
  return { opening, rows, closing: running };
}

/* ---------- المصاريف ---------- */
function expenseCategories() {
  return ['بنزين', 'مرتبات', 'إيجار', 'كهرباء ومياه', 'اتصالات', 'صيانة', 'تغليف', 'مواصلات', 'بقشيش', 'أخرى'];
}

function addExpense(data) {
  const expense = {
    id: uid('exp'),
    date: data.date || today(),
    category: data.category || 'أخرى',
    amount: n(data.amount),
    method: data.method || 'كاش',
    note: data.note || '',
    created: new Date().toISOString(),
  };
  DB.expenses.push(expense);
  saveDB();
  return expense;
}

function deleteExpense(id) {
  DB.expenses = DB.expenses.filter((expense) => expense.id !== id);
  saveDB();
}

/* ---------- الخزنة: فلوس كل طريقة دفع ---------- */
function inRange(date, from, to) {
  const day = String(date || '');
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

// كل حركة فلوس على طريقة دفع معينة: داخل وخارج
function methodFlow(method, from, to) {
  let inflow = 0;
  let outflow = 0;

  // داخل: فواتير البيع الكاش + تحصيلات العملاء
  for (const invoice of DB.invoices) {
    if (invoice.kind !== 'cash') continue;
    if ((invoice.method || 'كاش') !== method) continue;
    if (!inRange(invoice.date, from, to)) continue;
    inflow += invoiceTotal(invoice);
  }
  for (const payment of DB.payments) {
    if ((payment.method || 'كاش') !== method) continue;
    if (!inRange(payment.date, from, to)) continue;
    inflow += n(payment.amount);
  }

  // خارج: المدفوع في المشتريات + دفعات الموردين + المصاريف
  for (const purchase of DB.purchases) {
    if ((purchase.method || 'كاش') !== method) continue;
    if (!inRange(purchase.date, from, to)) continue;
    outflow += n(purchase.paid);
  }
  for (const payment of DB.supplierPayments) {
    if ((payment.method || 'كاش') !== method) continue;
    if (!inRange(payment.date, from, to)) continue;
    outflow += n(payment.amount);
  }
  for (const expense of DB.expenses) {
    if ((expense.method || 'كاش') !== method) continue;
    if (!inRange(expense.date, from, to)) continue;
    outflow += n(expense.amount);
  }

  return { inflow: round2(inflow), outflow: round2(outflow) };
}

function cashOpening(method) {
  const openings = DB.settings.cashOpening || {};
  return n(openings[method]);
}

function methodBalance(method) {
  const flow = methodFlow(method, null, null);
  return round2(cashOpening(method) + flow.inflow - flow.outflow);
}

function totalCash() {
  return round2(sum(paymentMethods().map((method) => methodBalance(method))));
}

/* ---------- التكلفة والأرباح ---------- */
// متوسط تكلفة الصنف: من رصيده الافتتاحي (بتكلفته) وكل المشتريات
function avgCost(itemId) {
  const item = itemById(itemId);
  if (!item) return 0;

  let value = n(item.opening) * n(item.cost);
  let quantity = n(item.opening);

  for (const purchase of DB.purchases) {
    for (const row of purchase.lines) {
      if (row.itemId !== itemId) continue;
      value += n(row.base) * n(row.price);
      quantity += n(row.base);
    }
  }

  if (quantity <= 0) return n(item.cost);
  return round2(value / quantity);
}

// تقرير شهر: مبيعات، تكلفة البضاعة المباعة، ربح إجمالي، مصاريف، صافي
function monthStats(month) {
  const inMonth = (date) => String(date || '').slice(0, 7) === month;
  const invoices = DB.invoices.filter((invoice) => inMonth(invoice.date));
  const sales = round2(sum(invoices.map(invoiceTotal)));

  let cogs = 0;
  for (const invoice of invoices) {
    for (const row of invoice.lines) {
      cogs += n(row.base) * avgCost(row.itemId);
    }
  }
  cogs = round2(cogs);

  const expenses = round2(sum(DB.expenses.filter((expense) => inMonth(expense.date)).map((expense) => n(expense.amount))));
  const gross = round2(sales - cogs);

  return {
    month,
    invoices,
    sales,
    cogs,
    gross,
    expenses,
    net: round2(gross - expenses),
  };
}

// آخر شهور للعرض في تقرير الأرباح
function recentMonths(count) {
  const months = [];
  const date = new Date();
  for (let index = 0; index < (count || 6); index += 1) {
    months.push(isoOf(date).slice(0, 7));
    date.setMonth(date.getMonth() - 1);
  }
  return months;
}

/* ---------- demo.js ---------- */
/*
  demo.js — بيانات تجريبية للعرض.

  بتتحمل بس لما الصفحة تتفتح بـ ?demo=1، وبتتخزن في مكان لوحدها
  عشان متختلطش أبدًا ببيانات الشغل الحقيقي على نفس التليفون.

  كل الأسماء والأرقام هنا وهمية.
*/
function demoData() {
  const db = blankDB();
  db.settings.company = 'جاينت فريش فروتس';
  db.settings.phone = '0100 000 0000';
  db.settings.address = 'سوق الفاكهة والخضار — القاهرة';
  db.settings.openedAt = dayShift(today(), -40);
  db.settings.cashOpening = { 'كاش': 1000, 'تحويل بنكي': 5000, 'إنستا باي': 0, 'فودافون كاش': 0, 'شيك': 0 };

  // الكود، الاسم، الوحدة، كام كجم في الوحدة، سعر البيع، سعر الكيلو، التكلفة، حد الطلب، رصيد افتتاحي
  const items = [
    ['IT-01', 'فراولة', 'بانت', 5, 350, 75, 260, 6, 20],
    ['IT-02', 'مانجو عويس', 'بانت', 5, 450, 95, 340, 4, 12],
    ['IT-03', 'كيوي', 'بانت', 3, 280, 95, 200, 3, 8],
    ['IT-04', 'عنب أحمر', 'بانت', 4.5, 400, 90, 300, 3, 6],
    ['IT-05', 'تفاح أحمر', 'كجم', 0, 65, 65, 48, 30, 120],
    ['IT-06', 'موز', 'كجم', 0, 35, 35, 24, 40, 90],
    ['IT-07', 'ليمون', 'كجم', 0, 30, 30, 20, 20, 40],
    ['IT-08', 'برتقال عصير', 'كجم', 0, 28, 28, 18, 50, 200],
    ['IT-09', 'أفوكادو', 'بانت', 3, 520, 175, 400, 2, 4],
    ['IT-10', 'أناناس', 'قطعة', 0, 60, 60, 40, 10, 24],
    ['IT-11', 'بلح رملي', 'كجم', 0, 45, 45, 32, 15, 0],
    ['IT-12', 'رمان', 'كجم', 0, 55, 55, 40, 10, 5],
  ];

  items.forEach((row) => {
    db.items.push({
      id: uid('it'),
      code: row[0],
      name: row[1],
      unit: row[2],
      kgPerUnit: row[3],
      price: row[4],
      priceKg: row[5],
      cost: row[6],
      reorder: row[7],
      opening: row[8],
      active: true,
    });
  });

  // الكود، الاسم، التليفون، المنطقة، رصيد افتتاحي
  const customers = [
    ['C-01', 'فوالا', '0100 111 2233', 'المعادي', 0],
    ['C-02', 'كانيليه', '0100 222 3344', 'الزمالك', 0],
    ['C-03', 'ديليتشي', '0100 333 4455', 'مدينة نصر', 1500],
    ['C-04', 'حلواني الأمل', '0100 444 5566', 'شبرا', 0],
    ['C-05', 'كافيه لافندر', '0100 555 6677', 'التجمع الخامس', 0],
    ['C-06', 'بقالة النخيل', '0100 666 7788', 'فيصل', 0],
  ];

  customers.forEach((row) => {
    db.customers.push({
      id: uid('cus'),
      code: row[0],
      name: row[1],
      phone: row[2],
      area: row[3],
      opening: row[4],
      note: '',
    });
  });

  // الموردين
  const suppliers = [
    ['S-01', 'مورد الفاكهة — سوق العبور', '0100 777 8899', 'العبور', 0],
    ['S-02', 'شركة الواحة للاستيراد', '0100 888 9900', 'الإسكندرية', 0],
  ];

  suppliers.forEach((row) => {
    db.suppliers.push({
      id: uid('sup'),
      code: row[0],
      name: row[1],
      phone: row[2],
      area: row[3],
      opening: row[4],
      note: '',
    });
  });

  // فاتورة مشتريات: بتزود المخزن وبتسجل مستحق للمورد
  const buy = (back, itemIndex, quantity, unitCost, ref) => {
    const item = db.items[itemIndex];
    db.purchases.push({
      id: uid('pur'),
      no: 'PUR-' + String(db.settings.nextPurchaseNo++).padStart(4, '0'),
      date: dayShift(today(), -back),
      supplierId: db.suppliers[itemIndex % 2].id,
      lines: [{
        itemId: item.id,
        name: item.name,
        qty: quantity,
        unit: 'base',
        base: quantity,
        price: unitCost,
        total: round2(quantity * unitCost),
      }],
      shipping: 0,
      discount: 0,
      paid: round2(quantity * unitCost * 0.5),
      method: 'كاش',
      note: ref || '',
      created: new Date().toISOString(),
    });
  };

  // فاتورة بيع: البنود [رقم الصنف، الكمية، الوحدة]
  const makeInvoice = (back, customerIndex, kind, lines, shipping, discount) => {
    const invoice = {
      id: uid('inv'),
      no: 'INV-' + String(db.settings.nextNo++).padStart(4, '0'),
      date: dayShift(today(), -back),
      customerId: db.customers[customerIndex].id,
      kind: kind,
      lines: [],
      shipping: shipping || 0,
      discount: discount || 0,
      note: '',
      created: new Date().toISOString(),
    };

    lines.forEach((entry) => {
      const item = db.items[entry[0]];
      const quantity = entry[1];
      const unit = entry[2] === 'kg' ? 'kg' : 'base';
      const price = unit === 'kg'
        ? (item.priceKg || round2(item.price / (item.kgPerUnit || 1)))
        : item.price;
      const base = unit === 'kg' ? quantity / (item.kgPerUnit || 1) : quantity;
      invoice.lines.push({
        itemId: item.id,
        name: item.name,
        qty: quantity,
        unit: unit,
        base: round3(base),
        price: price,
        total: round2(quantity * price),
      });
    });

    db.invoices.push(invoice);
    return invoice;
  };

  const collect = (back, invoice, amount, method) => {
    db.payments.push({
      id: uid('pay'),
      date: dayShift(today(), -back),
      customerId: invoice.customerId,
      invoiceId: invoice.id,
      amount: amount,
      method: method,
      note: '',
      created: new Date().toISOString(),
    });
  };

  buy(10, 0, 10, 260, 'فاتورة مورد 118');
  buy(10, 1, 8, 340, 'فاتورة مورد 118');
  buy(9, 8, 6, 400, 'فاتورة مورد 119');
  buy(9, 11, 12, 40, 'فاتورة مورد 119');
  buy(8, 4, 50, 48, 'فاتورة مورد 120');
  buy(8, 5, 40, 24, 'فاتورة مورد 120');
  buy(7, 7, 100, 18, 'فاتورة مورد 121');
  buy(4, 0, 6, 265, 'فاتورة مورد 122');
  buy(3, 2, 6, 205, 'فاتورة مورد 123');

  const first = makeInvoice(0, 0, 'cash', [[0, 3], [5, 10]]);
  const second = makeInvoice(0, 2, 'credit', [[1, 4], [2, 2], [8, 1]]);
  makeInvoice(0, 4, 'cash', [[4, 15], [6, 5]]);
  const fourth = makeInvoice(1, 1, 'credit', [[3, 3], [9, 6]], 0, 50);
  makeInvoice(1, 3, 'cash', [[7, 40], [5, 20]]);
  const sixth = makeInvoice(2, 0, 'credit', [[0, 4], [8, 2]]);
  makeInvoice(2, 5, 'cash', [[4, 20], [11, 6]]);
  makeInvoice(3, 2, 'cash', [[1, 3], [9, 4]]);
  const ninth = makeInvoice(3, 3, 'credit', [[6, 10], [7, 50]]);
  makeInvoice(4, 1, 'cash', [[2, 4], [3, 2]]);
  const eleventh = makeInvoice(5, 4, 'credit', [[5, 25], [4, 10]]);
  makeInvoice(6, 0, 'cash', [[0, 2], [11, 4]]);
  const thirteenth = makeInvoice(7, 5, 'credit', [[1, 5]]);
  makeInvoice(8, 2, 'cash', [[8, 2], [9, 3]]);

  collect(0, second, round2(invoiceTotal(second) * 0.4), 'كاش');
  collect(1, fourth, invoiceTotal(fourth), 'تحويل بنكي');
  collect(2, sixth, round2(invoiceTotal(sixth) * 0.5), 'إنستا باي');
  collect(2, ninth, round2(invoiceTotal(ninth) * 0.6), 'كاش');
  collect(3, eleventh, invoiceTotal(eleventh), 'فودافون كاش');
  collect(5, thirteenth, round2(invoiceTotal(thirteenth) * 0.5), 'كاش');
  collect(0, second, round2(invoiceTotal(second) * 0.2), 'إنستا باي');

  // مصاريف الشهر
  [
    ['بنزين', 850, 3, 'كاش'],
    ['مرتبات', 2000, 5, 'تحويل بنكي'],
    ['كهرباء ومياه', 420, 8, 'كاش'],
    ['تغليف', 300, 6, 'كاش'],
    ['صيانة', 750, 10, 'كاش'],
  ].forEach((row) => {
    db.expenses.push({
      id: uid('exp'),
      date: dayShift(today(), -row[2]),
      category: row[0],
      amount: row[1],
      method: row[3],
      note: '',
      created: new Date().toISOString(),
    });
  });

  return db;
}

/* ---------- screen-dashboard.js ---------- */
/*
  dashboard.js — الشاشة الأولى: النهاردة، وأرقام سريعة، واللي محتاج تصرف.
*/
window.Screens = window.Screens || {};

window.Screens.dashboard = {
  title: 'الرئيسية',
  group: 'الشغل اليومي',

  render() {
    const report = dayReport(today());
    const debts = totalCustomerDebt();
    const low = lowStockItems();
    const recent = DB.invoices
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
      .slice(0, 6);
    const isEmpty = DB.items.length === 0 && DB.customers.length === 0;

    let html = '';

    if (IS_DEMO) {
      html += '<div class="banner">' +
        '<span>دي نسخة تجريبية — البيانات اللي فيها للعرض بس.</span>' +
        '<button class="btn ghost small" type="button" onclick="App.go(\'settings\')">امسحها وابدأ</button>' +
        '</div>';
    }

    if (isEmpty) html += this.onboarding();

    html += '<div class="kpis">' +
      kpi('مبيعات النهاردة', money(report.sales), report.invoices.length + ' فاتورة', 'brand') +
      kpi('تحصيلات النهاردة', money(report.collected), 'فلوس دخلت النهاردة') +
      kpi('عند العملاء', money(debts), 'آجل لسه ما اتحصلش') +
      kpi('قيمة المخزن', money(stockValue()), 'بالتكلفة') +
      kpi('الفلوس في الخزنة', money(totalCash()), 'كاش + بنك + محافظ') +
      kpi('عند الموردين', money(totalSupplierDebt()), 'مستحق لسه ما اتدفعش') +
      kpi('ربح الشهر', money(monthStats(today().slice(0, 7)).net), 'صافي بعد المصاريف') +
    '</div>';

    html += card('ابدأ من هنا',
      '<div class="actions">' +
        '<button class="btn" type="button" onclick="App.go(\'sale\')">فاتورة بيع</button>' +
        '<button class="btn ghost" type="button" onclick="App.openPayment()">تحصيل من عميل</button>' +
        '<button class="btn ghost" type="button" onclick="App.go(\'purchase\')">فاتورة مشتريات</button>' +
        '<button class="btn ghost" type="button" onclick="App.openExpense()">مصروف</button>' +
        '<button class="btn ghost" type="button" onclick="App.go(\'warehouse\')">المخزن</button>' +
        '<button class="btn ghost" type="button" onclick="App.go(\'reports\')">تقرير اليوم</button>' +
      '</div>',
      longDate(today()));

    html += card('النهاردة',
      '<div class="strip">' +
        '<div><div class="k">كاش</div><div class="v num">' + money(report.cash) + '</div></div>' +
        '<div><div class="k">آجل</div><div class="v num">' + money(report.credit) + '</div></div>' +
        '<div><div class="k">عدد الفواتير</div><div class="v num">' + report.invoices.length + '</div></div>' +
        '<div><div class="k">أصناف اتباعت</div><div class="v num">' + report.items.length + '</div></div>' +
      '</div>' +
      '<div class="card-foot"><span class="small-note">التقرير الكامل بالتفاصيل والطباعة في شاشة التقارير.</span>' +
      '<button class="btn ghost small" type="button" onclick="App.go(\'reports\')">افتح التقرير</button></div>');

    html += card('آخر الفواتير', recent.length
      ? recent.map((invoice) => {
          const customer = custById(invoice.customerId);
          return '<button class="list-row" type="button" onclick="App.openInvoice(\'' + invoice.id + '\')">' +
            '<span class="who"><b>' + esc(customer ? customer.name : 'عميل محذوف') + '</b>' +
            '<span>' + esc(invoice.no) + ' · ' + esc(shortDate(invoice.date)) + ' · ' + (invoice.kind === 'cash' ? 'كاش' : 'آجل') + '</span></span>' +
            '<span class="what"><b class="num">' + money(invoiceTotal(invoice)) + '</b>' +
            '<span class="tag ' + (invoiceRemaining(invoice) > 0 ? 'warn' : 'ok') + '">' +
            (invoiceRemaining(invoice) > 0 ? 'متبقي ' + money(invoiceRemaining(invoice)) : 'مسددة') + '</span></span>' +
          '</button>';
        }).join('')
      : empty('مفيش فواتير لسه — ابدأ بفاتورة بيع'),
      '<button class="btn ghost small" type="button" onclick="App.go(\'sales\')">كل الفواتير</button>');

    html += card('أصناف محتاجة طلب', low.length
      ? low.map((item) =>
          '<button class="list-row" type="button" onclick="App.openItemMoves(\'' + item.id + '\')">' +
            '<span class="who"><b>' + esc(item.name) + '</b><span>' + esc(item.code) + ' · حد الطلب ' + qty(item.reorder) + ' ' + esc(item.unit) + '</span></span>' +
            '<span class="what"><b class="neg num">' + qty(stockOf(item.id)) + '</b><span class="tag bad">اطلب</span></span>' +
          '</button>').join('')
      : notice('كل الأصناف فوق حد الطلب 👍', 'ok'),
      low.length ? low.length + ' صنف' : '');

    return html;
  },

  onboarding() {
    return card('أول خطوة',
      '<p class="small-note">النظام فاضي لسه. امشي بالترتيب ده وكل حاجة هتظبط لوحدها:</p>' +
      '<div class="stack">' +
        '<div class="row-line"><span class="k">1) الأصناف اللي بتبيعها</span>' +
        '<button class="btn small" type="button" onclick="App.openItemForm()">أضف صنف</button></div>' +
        '<div class="row-line"><span class="k">2) العملاء اللي بتوردلهم</span>' +
        '<button class="btn small" type="button" onclick="App.openCustomerForm()">أضف عميل</button></div>' +
        '<div class="row-line"><span class="k">3) بضاعة داخلة المخزن</span>' +
        '<button class="btn small" type="button" onclick="App.openPurchase()">إدخال مخزن</button></div>' +
        '<div class="row-line"><span class="k">4) أول فاتورة بيع</span>' +
        '<button class="btn small" type="button" onclick="App.go(\'sale\')">فاتورة بيع</button></div>' +
      '</div>');
  },
};

/* ---------- screen-warehouse.js ---------- */
/*
  warehouse.js — المخزن: الأصناف، الأرصدة، البضاعة الداخلة، وتسوية الجرد.
*/
window.Screens = window.Screens || {};

window.Screens.warehouse = {
  title: 'المخزن',
  group: 'الشغل اليومي',

  render() {
    const items = DB.items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    const low = lowStockItems();

    let html = '';

    html += '<div class="kpis">' +
      kpi('عدد الأصناف', String(DB.items.length), '', 'brand') +
      kpi('قيمة المخزن', money(stockValue()), 'بالتكلفة') +
      kpi('تحت حد الطلب', String(low.length), low.length ? 'محتاجة طلب' : 'كله تمام') +
    '</div>';

    html += card('حركة المخزن',
      '<div class="actions">' +
        '<button class="btn" type="button" onclick="App.go(\'purchase\')">فاتورة مشتريات</button>' +
        '<button class="btn ghost" type="button" onclick="App.openAdjust()">تسوية جرد</button>' +
        '<button class="btn ghost" type="button" onclick="App.openItemForm()">صنف جديد</button>' +
      '</div>' +
      '<p class="small-note" style="margin-top:10px">الداخل من المشتريات، والخارج من فواتير البيع. تسوية الجرد بتظبط الرصيد على الكمية اللي عدّيتها في المخزن.</p>');

    const rows = items.map((item) => {
      const stock = stockOf(item.id);
      const kg = stockKg(item.id);
      return {
        click: 'item:' + item.id,
        cells: [
          '<span class="muted num">' + esc(item.code) + '</span>',
          '<b>' + esc(item.name) + '</b>',
          (stock < 0 ? '<span class="num neg">' + qty(stock) + '</span>' : '<span class="num">' + qty(stock) + '</span>') +
            ' <span class="muted">' + esc(item.unit) + '</span>',
          kg ? '<span class="num">' + qty(kg) + '</span> كجم' : '<span class="muted">—</span>',
          '<span class="num">' + money(item.price) + '</span>',
          '<span class="num">' + money(item.cost) + '</span>',
          '<span class="num">' + qty(item.reorder) + '</span>',
        ],
      };
    });

    html += card('الأصناف',
      '<div class="searchbar" style="margin-bottom:10px"><input type="search" placeholder="دور على صنف بالاسم أو الكود" oninput="App.filterRows(this)"></div>' +
      table(
        ['الكود', 'الصنف', 'الرصيد', 'بالكيلو', 'سعر البيع', 'التكلفة', 'حد الطلب'],
        rows,
        { hideOnPhone: [0, 3, 5], empty: 'مفيش أصناف لسه — اضغط «صنف جديد»' }
      ),
      DB.items.length + ' صنف');

    return html;
  },
};

/* ---------- screen-sales.js ---------- */
/*
  sales.js — المبيعات: قايمة الفواتير، وفاتورة بيع جديدة.
*/
window.Screens = window.Screens || {};

// ---------- قايمة الفواتير ----------
window.Screens.sales = {
  title: 'المبيعات',
  group: 'الشغل اليومي',

  render() {
    const all = DB.invoices.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const day = dayReport(today());

    let html = '';

    html += '<div class="kpis">' +
      kpi('مبيعات النهاردة', money(day.sales), day.invoices.length + ' فاتورة', 'brand') +
      kpi('كاش', money(day.cash), 'اتحصل فورًا') +
      kpi('آجل', money(day.credit), 'على الحساب') +
    '</div>';

    html += card('كل الفواتير',
      '<div class="between" style="margin-bottom:10px">' +
        '<div class="searchbar" style="flex:1 1 180px"><input type="search" placeholder="رقم الفاتورة أو اسم العميل" oninput="App.filterRows(this)"></div>' +
        '<button class="btn" type="button" onclick="App.go(\'sale\')">فاتورة جديدة</button>' +
      '</div>' +
      table(
        ['الفاتورة', 'التاريخ', 'العميل', 'النوع', 'الإجمالي', 'المتبقي'],
        all.map((invoice) => {
          const remaining = invoiceRemaining(invoice);
          return {
            click: 'invoice:' + invoice.id,
            cells: [
              '<span class="num">' + esc(invoice.no) + '</span>',
              esc(invoice.date),
              esc(custName(invoice.customerId)),
              invoice.kind === 'cash' ? '<span class="tag ok">كاش</span>' : '<span class="tag warn">آجل</span>',
              '<span class="num">' + money(invoiceTotal(invoice)) + '</span>',
              remaining > 0
                ? '<span class="num neg">' + money(remaining) + '</span>'
                : '<span class="tag ok">مسددة</span>',
            ],
          };
        }),
        { hideOnPhone: [1], empty: 'مفيش فواتير لسه' }
      ),
      all.length + ' فاتورة');

    return html;
  },
};

// ---------- فاتورة بيع جديدة ----------
window.Screens.sale = {
  title: 'فاتورة بيع',
  group: 'الشغل اليومي',

  render() {
    const customers = DB.customers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    let html = '';

    if (DB.items.length === 0) {
      return card('محتاج أصناف الأول',
        notice('قبل ما تعمل فاتورة، لازم يكون عندك أصناف في المخزن.', 'warn') +
        '<div class="actions" style="margin-top:10px">' +
          '<button class="btn" type="button" onclick="App.openItemForm()">أضف صنف</button>' +
          '<button class="btn ghost" type="button" onclick="App.go(\'warehouse\')">المخزن</button>' +
        '</div>');
    }

    html += card('فاتورة بيع جديدة',
      '<div class="form-grid">' +
        field('العميل',
          '<select name="customerId">' +
          options(customers.map((customer) => ({ value: customer.id, label: customer.name + ' — ' + customer.code })), '', 'اختار العميل') +
          '</select>', 'wide') +
        field('التاريخ', '<input type="date" name="date" value="' + today() + '">') +
        field('نوع البيع',
          '<div class="seg" id="kindSeg">' +
            '<button type="button" class="active" data-kind="cash" onclick="App.setKind(\'cash\')">كاش</button>' +
            '<button type="button" data-kind="credit" onclick="App.setKind(\'credit\')">آجل</button>' +
          '</div>') +
      '</div>' +
      '<div class="card-sub">البنود</div>' +
      '<div class="lines" id="saleLines"></div>' +
      '<div class="actions" style="margin-top:10px">' +
        '<button class="btn ghost small" type="button" onclick="App.addLine()">+ بند جديد</button>' +
      '</div>' +
      '<div class="hr"></div>' +
      '<div class="form-grid">' +
        field('الشحن', '<input type="number" step="0.01" min="0" inputmode="decimal" name="shipping" value="0" oninput="App.recalcSale()">') +
        field('خصم', '<input type="number" step="0.01" min="0" inputmode="decimal" name="discount" value="0" oninput="App.recalcSale()">') +
        field('ملاحظات', '<input type="text" name="note" placeholder="اختياري">', 'wide') +
      '</div>' +
      '<div class="rows narrow" style="margin-top:12px">' +
        line('إجمالي البنود', '<span class="num" id="linesTotal">0.00</span>') +
        line('الشحن', '<span class="num" id="shipView">0.00</span>') +
        line('خصم', '<span class="num" id="discView">0.00</span>') +
        line('الإجمالي', '<span class="num" id="grandTotal">0.00</span>', 'total') +
      '</div>' +
      '<div class="card-foot">' +
        '<span class="small-note" id="stockHint"></span>' +
        '<div class="actions">' +
          '<button class="btn" type="button" onclick="App.saveInvoice()">حفظ الفاتورة</button>' +
          '<button class="btn ghost" type="button" onclick="App.go(\'sales\')">رجوع</button>' +
        '</div>' +
      '</div>',
      'رقم الفاتورة <span class="num">' + esc(nextInvoiceNo()) + '</span>');

    return html;
  },

  after() {
    App.initSale();
  },
};

/* ---------- screen-customers.js ---------- */
/*
  customers.js — العملاء: الأرصدة، حساب كل عميل، كشف الحساب، والتحصيل.
*/
window.Screens = window.Screens || {};

// ---------- قايمة العملاء ----------
window.Screens.customers = {
  title: 'العملاء',
  group: 'الحسابات',

  render() {
    const customers = DB.customers
      .slice()
      .sort((a, b) => customerBalance(b.id) - customerBalance(a.id));

    const owed = totalCustomerDebt();
    const withDebt = customers.filter((customer) => customerBalance(customer.id) > 0).length;

    let html = '';

    html += '<div class="kpis">' +
      kpi('إجمالي اللي عند العملاء', money(owed), 'آجل لسه ما اتحصلش', 'brand') +
      kpi('عملاء عليهم فلوس', String(withDebt), 'من ' + DB.customers.length + ' عميل') +
    '</div>';

    html += card('العملاء',
      '<div class="between" style="margin-bottom:10px">' +
        '<div class="searchbar" style="flex:1 1 180px"><input type="search" placeholder="دور على عميل" oninput="App.filterRows(this)"></div>' +
        '<button class="btn" type="button" onclick="App.openCustomerForm()">عميل جديد</button>' +
      '</div>' +
      table(
        ['الكود', 'العميل', 'التليفون', 'الرصيد', 'فواتير'],
        customers.map((customer) => {
          const balance = customerBalance(customer.id);
          return {
            click: 'customer:' + customer.id,
            cells: [
              '<span class="num muted">' + esc(customer.code) + '</span>',
              '<b>' + esc(customer.name) + '</b>',
              '<span class="num">' + esc(customer.phone || '—') + '</span>',
              balance > 0
                ? '<span class="num neg">' + money(balance) + '</span>'
                : '<span class="num muted">' + money(balance) + '</span>',
              '<span class="num">' + customerInvoices(customer.id).length + '</span>',
            ],
          };
        }),
        { hideOnPhone: [0, 2], empty: 'مفيش عملاء لسه — اضغط «عميل جديد»' }
      ),
      DB.customers.length + ' عميل');

    return html;
  },
};

// ---------- حساب عميل ----------
window.Screens.customer = {
  title: 'حساب عميل',
  group: 'الحسابات',

  render(id) {
    const customer = custById(id);
    if (!customer) return card('العميل مش موجود', notice('يمكن اتمسح. ارجع لقايمة العملاء.', 'bad'));

    const invoices = customerInvoices(customer.id);
    const payments = customerPayments(customer.id);
    const balance = customerBalance(customer.id);
    const sales = round2(sum(invoices.map(invoiceTotal)));
    const cash = round2(sum(invoices.filter((invoice) => invoice.kind === 'cash').map(invoiceTotal)));
    const credit = round2(sales - cash);
    const collected = round2(sum(payments.map((payment) => payment.amount)));

    let html = '';

    html += '<div class="kpis">' +
      kpi('الرصيد عليه', money(balance), balance > 0 ? 'آجل لسه ما اتحصلش' : 'مفيش عليه حاجة', 'brand') +
      kpi('إجمالي المبيعات', money(sales), invoices.length + ' فاتورة') +
      kpi('كاش', money(cash), 'اتحصل وقت البيع') +
      kpi('آجل', money(credit), 'محصّل منه ' + money(collected)) +
    '</div>';

    html += card(customer.name,
      '<div class="strip">' +
        '<div><div class="k">الكود</div><div class="v num">' + esc(customer.code) + '</div></div>' +
        '<div><div class="k">التليفون</div><div class="v num">' + esc(customer.phone || '—') + '</div></div>' +
        '<div><div class="k">المنطقة</div><div class="v">' + esc(customer.area || '—') + '</div></div>' +
        '<div><div class="k">رصيد افتتاحي</div><div class="v num">' + money(customer.opening) + '</div></div>' +
      '</div>' +
      '<div class="card-foot">' +
        '<div class="actions">' +
          '<button class="btn" type="button" onclick="App.openPayment(\'' + customer.id + '\')">تحصيل</button>' +
          '<button class="btn ghost" type="button" onclick="App.go(\'statement\', \'' + customer.id + '\')">كشف حساب</button>' +
          '<button class="btn ghost" type="button" onclick="App.printStatement(\'' + customer.id + '\')">طباعة الكشف</button>' +
          '<button class="btn ghost" type="button" onclick="App.openCustomerForm(\'' + customer.id + '\')">تعديل</button>' +
        '</div>' +
      '</div>');

    html += card('فواتير العميل',
      table(
        ['الفاتورة', 'التاريخ', 'النوع', 'الإجمالي', 'المسدد', 'المتبقي'],
        invoices.map((invoice) => {
          const remaining = invoiceRemaining(invoice);
          return {
            click: 'invoice:' + invoice.id,
            cells: [
              '<span class="num">' + esc(invoice.no) + '</span>',
              esc(invoice.date),
              invoice.kind === 'cash' ? '<span class="tag ok">كاش</span>' : '<span class="tag warn">آجل</span>',
              '<span class="num">' + money(invoiceTotal(invoice)) + '</span>',
              '<span class="num">' + money(invoicePaid(invoice)) + '</span>',
              remaining > 0 ? '<span class="num neg">' + money(remaining) + '</span>' : '<span class="tag ok">مسددة</span>',
            ],
          };
        }),
        { hideOnPhone: [1], empty: 'مفيش فواتير للعميل ده' }
      ),
      invoices.length + ' فاتورة');

    html += card('التحصيلات',
      table(
        ['التاريخ', 'الطريقة', 'على فاتورة', 'المبلغ'],
        payments.map((payment) => {
          const invoice = payment.invoiceId ? DB.invoices.find((entry) => entry.id === payment.invoiceId) : null;
          return {
            cells: [
              esc(payment.date),
              esc(payment.method || ''),
              invoice ? '<span class="num">' + esc(invoice.no) + '</span>' : 'على الحساب',
              '<span class="num">' + money(payment.amount) + '</span>',
            ],
          };
        }),
        { empty: 'مفيش تحصيلات من العميل ده' }
      ),
      'المحصّل ' + money(collected));

    return html;
  },
};

// ---------- كشف الحساب على الشاشة ----------
window.Screens.statement = {
  title: 'كشف حساب',
  group: 'الحسابات',

  render(id) {
    const customer = custById(id);
    if (!customer) return card('العميل مش موجود', notice('ارجع لقايمة العملاء.', 'bad'));

    const sheet = statementOf(customer.id);

    const rows = sheet.rows.map((row) => ({
      cells: [
        esc(row.date),
        esc(row.label),
        esc(row.detail),
        row.debit ? '<span class="num">' + money(row.debit) + '</span>' : '<span class="muted">—</span>',
        row.credit ? '<span class="num">' + money(row.credit) + '</span>' : '<span class="muted">—</span>',
        '<span class="num">' + money(row.balance) + '</span>',
      ],
    }));

    return card('كشف حساب — ' + customer.name,
      '<div class="strip">' +
        '<div><div class="k">رصيد افتتاحي</div><div class="v num">' + money(sheet.opening) + '</div></div>' +
        '<div><div class="k">عدد الحركات</div><div class="v num">' + sheet.rows.length + '</div></div>' +
        '<div><div class="k">الرصيد الحالي</div><div class="v num">' + money(sheet.closing) + '</div></div>' +
        '<div><div class="k">الحالة</div><div class="v">' + (sheet.closing > 0 ? 'عليه آجل' : 'مسدد') + '</div></div>' +
      '</div>' +
      '<div style="margin-top:12px">' +
      table(
        ['التاريخ', 'البيان', 'تفاصيل', 'عليه', 'له', 'الرصيد'],
        rows,
        { hideOnPhone: [2], empty: 'مفيش حركات على العميل ده' }
      ) + '</div>' +
      '<div class="card-foot">' +
        '<div class="actions">' +
          '<button class="btn" type="button" onclick="App.printStatement(\'' + customer.id + '\')">طباعة / PDF</button>' +
          '<button class="btn ghost" type="button" onclick="App.openPayment(\'' + customer.id + '\')">تحصيل</button>' +
          '<button class="btn ghost" type="button" onclick="App.go(\'customer\', \'' + customer.id + '\')">رجوع</button>' +
        '</div>' +
      '</div>');
  },
};

// ---------- سجل التحصيل ----------
window.Screens.payments = {
  title: 'التحصيل',
  group: 'الحسابات',

  render() {
    const payments = DB.payments.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const todayTotal = round2(sum(payments.filter((payment) => payment.date === today()).map((payment) => payment.amount)));

    let html = '';

    html += '<div class="kpis">' +
      kpi('تحصيلات النهاردة', money(todayTotal), '', 'brand') +
      kpi('كل التحصيلات', money(sum(payments.map((payment) => payment.amount))), payments.length + ' حركة') +
    '</div>';

    html += card('تحصيل جديد',
      '<div class="actions">' +
        '<button class="btn" type="button" onclick="App.openPayment()">سجّل تحصيل</button>' +
      '</div>' +
      '<p class="small-note" style="margin-top:10px">التحصيل بينزل من رصيد العميل، ولو ربطته بفاتورة بينزل من متبقيها كمان.</p>');

    html += card('كل التحصيلات',
      table(
        ['التاريخ', 'العميل', 'الطريقة', 'على فاتورة', 'المبلغ'],
        payments.map((payment) => {
          const invoice = payment.invoiceId ? DB.invoices.find((entry) => entry.id === payment.invoiceId) : null;
          return {
            click: 'customer:' + payment.customerId,
            cells: [
              esc(payment.date),
              esc(custName(payment.customerId)),
              esc(payment.method || ''),
              invoice ? '<span class="num">' + esc(invoice.no) + '</span>' : 'على الحساب',
              '<span class="num">' + money(payment.amount) + '</span>',
            ],
          };
        }),
        { hideOnPhone: [2], empty: 'مفيش تحصيلات لسه' }
      ),
      payments.length + ' حركة');

    return html;
  },
};

/* ---------- screen-reports.js ---------- */
/*
  reports.js — التقارير اليومية: تقرير يوم كامل يتقرأ ويتطبع في آخر اليوم.
*/
window.Screens = window.Screens || {};

window.Screens.reports = {
  title: 'التقارير',
  group: 'الحسابات',

  render(date) {
    const day = date || today();
    const report = dayReport(day);
    const low = lowStockItems();

    let html = '';

    html += card('تقرير يوم',
      '<div class="between">' +
        '<div class="field" style="flex:1 1 160px"><label>اليوم</label>' +
          '<input type="date" value="' + esc(day) + '" onchange="App.go(\'reports\', this.value)"></div>' +
        '<div class="actions">' +
          '<button class="btn" type="button" onclick="App.printReport(\'' + esc(day) + '\')">طباعة التقرير</button>' +
          '<button class="btn ghost" type="button" onclick="App.go(\'reports\', \'' + today() + '\')">النهاردة</button>' +
        '</div>' +
      '</div>' +
      '<p class="small-note" style="margin-top:10px">' + esc(longDate(day)) + '</p>');

    html += '<div class="kpis">' +
      kpi('إجمالي المبيعات', money(report.sales), report.invoices.length + ' فاتورة', 'brand') +
      kpi('كاش', money(report.cash), 'دخل فورًا') +
      kpi('آجل', money(report.credit), 'على العملاء') +
      kpi('تحصيلات', money(report.collected), report.payments.length + ' حركة') +
    '</div>';

    html += card('فواتير اليوم',
      table(
        ['الفاتورة', 'العميل', 'النوع', 'الإجمالي', 'المتبقي'],
        report.invoices.map((invoice) => ({
          click: 'invoice:' + invoice.id,
          cells: [
            '<span class="num">' + esc(invoice.no) + '</span>',
            esc(custName(invoice.customerId)),
            invoice.kind === 'cash' ? '<span class="tag ok">كاش</span>' : '<span class="tag warn">آجل</span>',
            '<span class="num">' + money(invoiceTotal(invoice)) + '</span>',
            invoiceRemaining(invoice) > 0
              ? '<span class="num neg">' + money(invoiceRemaining(invoice)) + '</span>'
              : '<span class="tag ok">مسددة</span>',
          ],
        })),
        { hideOnPhone: [2], empty: 'مفيش فواتير في اليوم ده' }
      ),
      report.invoices.length + ' فاتورة');

    html += card('الأصناف اللي اتباعت',
      table(
        ['الصنف', 'الكمية', 'بالكيلو', 'القيمة'],
        report.items.map((row) => ({
          cells: [
            esc(row.name),
            '<span class="num">' + qty(row.qty) + '</span>',
            row.kg ? '<span class="num">' + qty(row.kg) + '</span> كجم' : '<span class="muted">—</span>',
            '<span class="num">' + money(row.value) + '</span>',
          ],
        })),
        { hideOnPhone: [2], empty: 'مفيش حركة بيع في اليوم ده' }
      ),
      report.items.length + ' صنف');

    const methods = Object.keys(report.methods || {});
    html += card('التحصيلات حسب الطريقة',
      methods.length
        ? '<div class="rows narrow">' + methods.map((method) => line(method, money(report.methods[method]))).join('') +
          line('الإجمالي', money(report.collected), 'total') + '</div>'
        : empty('مفيش تحصيلات في اليوم ده'));

    html += card('بضاعة داخلة المخزن',
      report.moves.length
        ? table(
            ['الصنف', 'الكمية', 'الوحدة', 'المرجع'],
            report.moves.map((move) => {
              const item = itemById(move.itemId);
              return {
                cells: [
                  esc(itemName(move.itemId)),
                  '<span class="num">' + qty(move.qty) + '</span>',
                  esc(item ? item.unit : ''),
                  esc(move.ref || '—'),
                ],
              };
            }),
            { empty: 'مفيش بضاعة دخلت اليوم ده' }
          )
        : empty('مفيش بضاعة دخلت اليوم ده'));

    if (low.length) {
      html += card('أصناف تحت حد الطلب',
        low.map((item) =>
          '<div class="row-line"><span class="k">' + esc(item.name) + '</span>' +
          '<span class="v num neg">' + qty(stockOf(item.id)) + ' ' + esc(item.unit) + '</span></div>'
        ).join(''),
        'لازم طلب');
    }

    return html;
  },
};

/* ---------- screen-settings.js ---------- */
/*
  settings.js — الإعدادات: بيانات الشركة، والنسخة الاحتياطية، ومسح البيانات.
*/
window.Screens = window.Screens || {};

window.Screens.settings = {
  title: 'الإعدادات',
  group: 'النظام',

  render() {
    const settings = DB.settings;

    let html = '';

    html += card('بيانات الشركة',
      '<div class="form-grid">' +
        field('اسم الشركة', '<input type="text" name="company" value="' + esc(settings.company) + '">', 'wide') +
        field('التليفون', '<input type="text" name="phone" value="' + esc(settings.phone) + '">') +
        field('العملة', '<input type="text" name="currency" value="' + esc(settings.currency) + '">') +
        field('العنوان', '<input type="text" name="address" value="' + esc(settings.address) + '">', 'wide') +
      '</div>' +
      '<div class="card-foot"><span class="small-note">الاسم ده بيطلع على الفواتير وكشوف الحساب.</span>' +
      '<button class="btn" type="button" onclick="App.saveSettings()">حفظ</button></div>');

    html += card('النسخة الاحتياطية',
      notice('البيانات كلها متخزنة على الجهاز ده بس. اعمل نسخة احتياطية كل يوم بعد الشغل، وخليها على الواتساب أو على الإيميل بتاعك.', 'warn') +
      '<div class="actions" style="margin-top:12px">' +
        '<button class="btn" type="button" onclick="App.backup()">نزّل نسخة احتياطية</button>' +
        '<button class="btn ghost" type="button" onclick="App.shareBackup()">ابعت النسخة</button>' +
      '</div>' +
      '<div class="hr"></div>' +
      '<div class="field"><label>رجّع نسخة احتياطية</label>' +
        '<input type="file" accept="application/json,.json" onchange="App.restore(this)"></div>' +
      '<p class="small-note" style="margin-top:8px">الاسترجاع بيمسح البيانات الحالية ويحط اللي في الملف مكانها.</p>' +
      '<div class="strip" style="margin-top:12px">' +
        '<div><div class="k">آخر حفظ</div><div class="v num">' + esc(settings.savedAt || '—') + '</div></div>' +
        '<div><div class="k">حجم البيانات</div><div class="v num">' + storageSize() + '</div></div>' +
        '<div><div class="k">فواتير</div><div class="v num">' + DB.invoices.length + '</div></div>' +
        '<div><div class="k">حركات مخزن</div><div class="v num">' + DB.moves.length + '</div></div>' +
      '</div>');

    html += card('إزاي تستخدمه على التليفون',
      '<div class="stack small-note">' +
        '<div>1) افتح اللينك من متصفح التليفون (سفاري أو كروم).</div>' +
        '<div>2) من قايمة المتصفح اختار «إضافة إلى الشاشة الرئيسية» — هيبقى زي أي تطبيق.</div>' +
        '<div>3) البيانات بتتحفظ لوحدها مع كل حركة، مفيش زرار حفظ.</div>' +
        '<div>4) لو غيّرت التليفون أو المتصفح، نزّل نسخة احتياطية الأول وارجّعها على الجديد.</div>' +
      '</div>');

    html += card('مسح البيانات',
      '<p class="small-note">يمسح كل الأصناف والعملاء والفواتير والتحصيلات من الجهاز ده. مفيش رجوع بعد المسح غير بنسخة احتياطية.</p>' +
      (IS_DEMO ? '<div class="actions" style="margin-top:10px"><button class="btn ghost" type="button" onclick="App.resetDemo()">رجّع بيانات العرض من الأول</button></div>' : '') +
      '<div class="actions" style="margin-top:10px">' +
        '<button class="btn ghost" type="button" style="color:var(--bad);border-color:var(--bad)" onclick="App.clearAll()">امسح كل البيانات</button>' +
      '</div>');

    html += card('تثبيت على الشاشة الرئيسية',
      '<p class="small-note">تقدر تثبّت النظام على شاشة التليفون زي أي تطبيق، ويفتح بعدها من غير شريط المتصفح وبيشتغل أوفلاين.</p>' +
      '<div class="actions" style="margin-top:10px"><button class="btn" type="button" onclick="App.installApp()">ثبّت التطبيق</button></div>');

    html += card('عن النظام',
      '<div class="rows narrow">' +
        line('الإصدار', '1.0') +
        line('النوع', 'تطبيق ويب بيشتغل في المتصفح') +
        line('التخزين', 'على الجهاز — مفيش سيرفر') +
        line('الطباعة', 'فواتير وكشوف وتقارير A4') +
      '</div>');

    return html;
  },
};

/* ---------- المشتريات ---------- */
window.Screens.purchases = {
  title: 'المشتريات',
  group: 'المشتريات',

  render() {
    const month = today().slice(0, 7);
    const purchases = DB.purchases.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const monthRows = purchases.filter((purchase) => String(purchase.date).slice(0, 7) === month);
    const monthValue = round2(sum(monthRows.map(purchaseTotal)));

    let html = '';

    html += '<div class="kpis">' +
      kpi('مشتريات الشهر', money(monthValue), monthRows.length + ' فاتورة', 'brand') +
      kpi('مستحق للموردين', money(totalSupplierDebt()), 'لسه ما اتدفعش') +
    '</div>';

    html += card('فواتير المشتريات',
      '<div class="between" style="margin-bottom:10px">' +
        '<div class="searchbar" style="flex:1 1 180px"><input type="search" placeholder="رقم الفاتورة أو اسم المورد" oninput="App.filterRows(this)"></div>' +
        '<button class="btn" type="button" onclick="App.go(\'purchase\')">فاتورة مشتريات</button>' +
      '</div>' +
      table(
        ['الفاتورة', 'التاريخ', 'المورد', 'الإجمالي', 'المدفوع', 'المتبقي'],
        purchases.map((purchase) => ({
          click: 'purchase:' + purchase.id,
          cells: [
            '<span class="num">' + esc(purchase.no) + '</span>',
            esc(purchase.date),
            esc(supplierName(purchase.supplierId)),
            '<span class="num">' + money(purchaseTotal(purchase)) + '</span>',
            '<span class="num">' + money(purchasePaid(purchase)) + '</span>',
            purchaseRemaining(purchase) > 0
              ? '<span class="num neg">' + money(purchaseRemaining(purchase)) + '</span>'
              : '<span class="tag ok">مسددة</span>',
          ],
        })),
        { hideOnPhone: [1, 4], empty: 'مفيش مشتريات لسه — اضغط «فاتورة مشتريات»' }
      ),
      purchases.length + ' فاتورة');

    return html;
  },
};

/* ---------- فاتورة مشتريات جديدة ---------- */
window.Screens.purchase = {
  title: 'فاتورة مشتريات',
  group: 'المشتريات',
  hidden: true,

  render() {
    if (!DB.items.length) {
      return card('محتاج أصناف الأول',
        notice('قبل ما تسجل مشتريات، لازم يكون عندك أصناف.', 'warn') +
        '<div class="actions" style="margin-top:10px"><button class="btn" type="button" onclick="App.openItemForm()">أضف صنف</button></div>');
    }

    const suppliers = DB.suppliers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    return card('فاتورة مشتريات جديدة',
      '<div class="form-grid">' +
        field('المورد',
          '<select name="supplierId">' +
          options(suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name + ' — ' + supplier.code })), '', 'اختار المورد') +
          '</select>', 'wide') +
        field('التاريخ', '<input type="date" name="date" value="' + today() + '">') +
        field('طريقة الدفع', '<select name="method">' + options(paymentMethods().map((method) => ({ value: method, label: method }))) + '</select>') +
      '</div>' +
      '<div class="card-sub">البنود</div>' +
      '<div class="lines" id="purLines"></div>' +
      '<div class="actions" style="margin-top:10px"><button class="btn ghost small" type="button" onclick="App.addPurchaseLine()">+ بند جديد</button></div>' +
      '<div class="hr"></div>' +
      '<div class="form-grid">' +
        field('الشحن', '<input type="number" step="0.01" min="0" inputmode="decimal" name="shipping" value="0" oninput="App.recalcPurchase()">') +
        field('خصم', '<input type="number" step="0.01" min="0" inputmode="decimal" name="discount" value="0" oninput="App.recalcPurchase()">') +
        field('مدفوع للمورد دلوقتي', '<input type="number" step="0.01" min="0" inputmode="decimal" name="paid" value="0" oninput="App.recalcPurchase()">') +
        field('ملاحظات', '<input type="text" name="note" placeholder="رقم فاتورة المورد مثلًا">') +
      '</div>' +
      '<div class="rows narrow" style="margin-top:12px">' +
        line('إجمالي البنود', '<span class="num" id="purLinesTotal">0.00</span>') +
        line('الشحن', '<span class="num" id="purShip">0.00</span>') +
        line('خصم', '<span class="num" id="purDisc">0.00</span>') +
        line('الإجمالي', '<span class="num" id="purTotal">0.00</span>', 'total') +
        line('المدفوع', '<span class="num" id="purPaidView">0.00</span>') +
        line('الباقي على المورد', '<span class="num" id="purRemaining">0.00</span>') +
      '</div>' +
      '<div class="card-foot"><span class="small-note">الكمية بالوحدة الأساسية للصنف، وبتزود المخزن أول ما تحفظ.</span>' +
      '<div class="actions">' +
        '<button class="btn" type="button" onclick="App.savePurchaseDoc()">حفظ الفاتورة</button>' +
        '<button class="btn ghost" type="button" onclick="App.go(\'purchases\')">رجوع</button>' +
      '</div></div>',
      'رقم الفاتورة <span class="num">' + esc(nextPurchaseNo()) + '</span>');
  },

  after() { App.initPurchase(); },
};

/* ---------- الموردين ---------- */
window.Screens.suppliers = {
  title: 'الموردين',
  group: 'المشتريات',

  render() {
    const suppliers = DB.suppliers.slice().sort((a, b) => supplierBalance(b.id) - supplierBalance(a.id));
    const withDebt = suppliers.filter((supplier) => supplierBalance(supplier.id) > 0).length;

    let html = '';

    html += '<div class="kpis">' +
      kpi('إجمالي اللي للموردين', money(totalSupplierDebt()), 'مستحق لسه ما اتدفعش', 'brand') +
      kpi('موردين عليهم فلوس', String(withDebt), 'من ' + DB.suppliers.length + ' مورد') +
    '</div>';

    html += card('الموردين',
      '<div class="between" style="margin-bottom:10px">' +
        '<div class="searchbar" style="flex:1 1 180px"><input type="search" placeholder="دور على مورد" oninput="App.filterRows(this)"></div>' +
        '<button class="btn" type="button" onclick="App.openSupplierForm()">مورد جديد</button>' +
      '</div>' +
      table(
        ['الكود', 'المورد', 'التليفون', 'الرصيد'],
        suppliers.map((supplier) => {
          const balance = supplierBalance(supplier.id);
          return {
            click: 'supplier:' + supplier.id,
            cells: [
              '<span class="num muted">' + esc(supplier.code) + '</span>',
              '<b>' + esc(supplier.name) + '</b>',
              '<span class="num">' + esc(supplier.phone || '—') + '</span>',
              balance > 0
                ? '<span class="num neg">' + money(balance) + '</span>'
                : '<span class="num muted">' + money(balance) + '</span>',
            ],
          };
        }),
        { hideOnPhone: [0, 2], empty: 'مفيش موردين لسه — اضغط «مورد جديد»' }
      ),
      DB.suppliers.length + ' مورد');

    return html;
  },
};

/* ---------- حساب مورد ---------- */
window.Screens.supplier = {
  title: 'حساب مورد',
  group: 'المشتريات',
  hidden: true,

  render(id) {
    const supplier = supplierById(id);
    if (!supplier) return card('المورد مش موجود', notice('ارجع لقايمة الموردين.', 'bad'));

    const purchases = DB.purchases
      .filter((purchase) => purchase.supplierId === id)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    const payments = DB.supplierPayments
      .filter((payment) => payment.supplierId === id)
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    const bought = round2(sum(purchases.map(purchaseTotal)));
    const paid = round2(sum(purchases.map((purchase) => n(purchase.paid))) + sum(payments.map((payment) => n(payment.amount))));
    const balance = supplierBalance(id);

    let html = '';

    html += '<div class="kpis">' +
      kpi('الرصيد له', money(balance), balance > 0 ? 'لسه ما اتدفعش' : 'مسدد', 'brand') +
      kpi('إجمالي المشتريات', money(bought), purchases.length + ' فاتورة') +
      kpi('إجمالي المدفوع', money(paid), 'منهم ' + payments.length + ' دفعة') +
    '</div>';

    html += card(supplier.name,
      '<div class="strip">' +
        '<div><div class="k">الكود</div><div class="v num">' + esc(supplier.code) + '</div></div>' +
        '<div><div class="k">التليفون</div><div class="v num">' + esc(supplier.phone || '—') + '</div></div>' +
        '<div><div class="k">المنطقة</div><div class="v">' + esc(supplier.area || '—') + '</div></div>' +
        '<div><div class="k">رصيد افتتاحي</div><div class="v num">' + money(supplier.opening) + '</div></div>' +
      '</div>' +
      '<div class="card-foot"><div class="actions">' +
        '<button class="btn" type="button" onclick="App.openSupplierPayment(\'' + supplier.id + '\')">دفعة للمورد</button>' +
        '<button class="btn ghost" type="button" onclick="App.go(\'supplierStatement\', \'' + supplier.id + '\')">كشف حساب</button>' +
        '<button class="btn ghost" type="button" onclick="App.printSupplierStatement(\'' + supplier.id + '\')">طباعة الكشف</button>' +
        '<button class="btn ghost" type="button" onclick="App.openSupplierForm(\'' + supplier.id + '\')">تعديل</button>' +
      '</div></div>');

    html += card('فواتير المشتريات',
      table(
        ['الفاتورة', 'التاريخ', 'الإجمالي', 'المدفوع', 'المتبقي'],
        purchases.map((purchase) => ({
          click: 'purchase:' + purchase.id,
          cells: [
            '<span class="num">' + esc(purchase.no) + '</span>',
            esc(purchase.date),
            '<span class="num">' + money(purchaseTotal(purchase)) + '</span>',
            '<span class="num">' + money(purchasePaid(purchase)) + '</span>',
            purchaseRemaining(purchase) > 0
              ? '<span class="num neg">' + money(purchaseRemaining(purchase)) + '</span>'
              : '<span class="tag ok">مسددة</span>',
          ],
        })),
        { hideOnPhone: [1], empty: 'مفيش مشتريات من المورد ده' }
      ),
      purchases.length + ' فاتورة');

    html += card('الدفعات',
      table(
        ['التاريخ', 'الطريقة', 'على فاتورة', 'المبلغ'],
        payments.map((payment) => {
          const purchase = payment.purchaseId ? DB.purchases.find((entry) => entry.id === payment.purchaseId) : null;
          return [
            esc(payment.date),
            esc(payment.method || ''),
            purchase ? '<span class="num">' + esc(purchase.no) + '</span>' : 'على الحساب',
            '<span class="num">' + money(payment.amount) + '</span>',
          ];
        }),
        { empty: 'مفيش دفعات للمورد ده' }
      ),
      'المدفوع ' + money(paid));

    return html;
  },
};

/* ---------- كشف حساب مورد ---------- */
window.Screens.supplierStatement = {
  title: 'كشف حساب مورد',
  group: 'المشتريات',
  hidden: true,

  render(id) {
    const supplier = supplierById(id);
    if (!supplier) return card('المورد مش موجود', notice('ارجع لقايمة الموردين.', 'bad'));

    const sheet = supplierStatement(id);

    return card('كشف حساب — ' + supplier.name,
      '<div class="strip">' +
        '<div><div class="k">رصيد افتتاحي</div><div class="v num">' + money(sheet.opening) + '</div></div>' +
        '<div><div class="k">عدد الحركات</div><div class="v num">' + sheet.rows.length + '</div></div>' +
        '<div><div class="k">الرصيد الحالي</div><div class="v num">' + money(sheet.closing) + '</div></div>' +
        '<div><div class="k">الحالة</div><div class="v">' + (sheet.closing > 0 ? 'ليه عندنا' : 'مسدد') + '</div></div>' +
      '</div>' +
      '<div style="margin-top:12px">' +
      table(['التاريخ', 'البيان', 'تفاصيل', 'عليه', 'له', 'الرصيد'],
        sheet.rows.map((row) => [
          esc(row.date),
          esc(row.label),
          esc(row.detail || ''),
          row.debit ? '<span class="num">' + money(row.debit) + '</span>' : '<span class="muted">—</span>',
          row.credit ? '<span class="num">' + money(row.credit) + '</span>' : '<span class="muted">—</span>',
          '<span class="num">' + money(row.balance) + '</span>',
        ]),
        { hideOnPhone: [2], empty: 'مفيش حركات على المورد ده' }) +
      '</div>' +
      '<div class="card-foot"><div class="actions">' +
        '<button class="btn" type="button" onclick="App.printSupplierStatement(\'' + supplier.id + '\')">طباعة / PDF</button>' +
        '<button class="btn ghost" type="button" onclick="App.openSupplierPayment(\'' + supplier.id + '\')">دفعة</button>' +
        '<button class="btn ghost" type="button" onclick="App.go(\'supplier\', \'' + supplier.id + '\')">رجوع</button>' +
      '</div></div>');
  },
};

/* ---------- المصاريف ---------- */
window.Screens.expenses = {
  title: 'المصاريف',
  group: 'الحسابات',

  render() {
    const month = today().slice(0, 7);
    const rows = DB.expenses.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const monthRows = rows.filter((expense) => String(expense.date).slice(0, 7) === month);
    const monthTotal = round2(sum(monthRows.map((expense) => n(expense.amount))));

    const byCategory = {};
    monthRows.forEach((expense) => {
      const key = expense.category || 'أخرى';
      byCategory[key] = round2((byCategory[key] || 0) + n(expense.amount));
    });

    let html = '';

    html += '<div class="kpis">' +
      kpi('مصاريف الشهر', money(monthTotal), monthRows.length + ' بند', 'brand') +
      kpi('كل المصاريف', money(round2(sum(rows.map((expense) => n(expense.amount))))), rows.length + ' بند') +
    '</div>';

    html += card('مصروف جديد',
      '<div class="actions"><button class="btn" type="button" onclick="App.openExpense()">سجّل مصروف</button></div>' +
      '<p class="small-note" style="margin-top:10px">المصروف بينزل من الخزنة على طريقة الدفع اللي تختارها، وبيتخصم من ربح الشهر.</p>');

    const categories = Object.keys(byCategory);
    if (categories.length) {
      html += card('مصاريف الشهر بالبند',
        '<div class="rows narrow">' +
        categories.map((category) => line(category, money(byCategory[category]))).join('') +
        line('الإجمالي', money(monthTotal), 'total') + '</div>');
    }

    html += card('كل المصاريف',
      table(
        ['التاريخ', 'البند', 'الطريقة', 'المبلغ', 'ملاحظات'],
        rows.map((expense) => ({
          cells: [
            esc(expense.date),
            esc(expense.category || ''),
            esc(expense.method || ''),
            '<span class="num">' + money(expense.amount) + '</span>',
            esc(expense.note || ''),
          ],
        })),
        { hideOnPhone: [2, 4], empty: 'مفيش مصاريف لسه' }
      ),
      rows.length + ' بند');

    return html;
  },
};

/* ---------- الخزنة ---------- */
window.Screens.cash = {
  title: 'الخزنة',
  group: 'الحسابات',

  render() {
    const methods = paymentMethods();
    const total = totalCash();

    let html = '';

    html += '<div class="kpis">' +
      kpi('إجمالي الفلوس', money(total), 'في كل الطرق', 'brand') +
      kpi('عدد الطرق', String(methods.filter((method) => methodBalance(method) !== 0).length), 'طرق فيها رصيد') +
    '</div>';

    html += card('فلوسك فين',
      '<div class="table-wrap"><table class="table"><thead><tr>' +
        '<th>الطريقة</th><th class="hide-sm">رصيد افتتاحي</th><th>داخل</th><th>خارج</th><th>الرصيد</th>' +
      '</tr></thead><tbody>' +
      methods.map((method) => {
        const flow = methodFlow(method, null, null);
        return '<tr><td>' + esc(method) + '</td>' +
          '<td class="hide-sm"><span class="num">' + money(cashOpening(method)) + '</span></td>' +
          '<td><span class="num pos">' + money(flow.inflow) + '</span></td>' +
          '<td><span class="num neg">' + money(flow.outflow) + '</span></td>' +
          '<td><b class="num">' + money(methodBalance(method)) + '</b></td></tr>';
      }).join('') +
      '</tbody><tfoot><tr><td>الإجمالي</td><td></td><td></td><td></td><td class="num">' + money(total) + '</td></tr></tfoot></table></div>' +
      '<div class="card-foot"><span class="small-note">الرصيد الافتتاحي بتكتبه مرة واحدة من الإعدادات.</span>' +
      '<button class="btn ghost small" type="button" onclick="App.openCashOpening()">ظبط الأرصدة الافتتاحية</button></div>');

    // آخر الحركات المالية
    const movements = [];
    DB.invoices.forEach((invoice) => {
      if (invoice.kind !== 'cash') return;
      movements.push({ date: invoice.date, label: 'فاتورة بيع ' + invoice.no, method: invoice.method || 'كاش', in: invoiceTotal(invoice), out: 0 });
    });
    DB.payments.forEach((payment) => {
      movements.push({ date: payment.date, label: 'تحصيل من ' + custName(payment.customerId), method: payment.method || 'كاش', in: n(payment.amount), out: 0 });
    });
    DB.purchases.forEach((purchase) => {
      if (n(purchase.paid) <= 0) return;
      movements.push({ date: purchase.date, label: 'مشتريات ' + purchase.no, method: purchase.method || 'كاش', in: 0, out: n(purchase.paid) });
    });
    DB.supplierPayments.forEach((payment) => {
      movements.push({ date: payment.date, label: 'دفعة لمورد ' + supplierName(payment.supplierId), method: payment.method || 'كاش', in: 0, out: n(payment.amount) });
    });
    DB.expenses.forEach((expense) => {
      movements.push({ date: expense.date, label: 'مصروف ' + (expense.category || ''), method: expense.method || 'كاش', in: 0, out: n(expense.amount) });
    });

    movements.sort((a, b) => (a.date < b.date ? 1 : -1));

    html += card('آخر الحركات',
      table(
        ['التاريخ', 'الحركة', 'الطريقة', 'داخل', 'خارج'],
        movements.slice(0, 40).map((movement) => ({
          cells: [
            esc(movement.date),
            esc(movement.label),
            esc(movement.method),
            movement.in ? '<span class="num pos">' + money(movement.in) + '</span>' : '<span class="muted">—</span>',
            movement.out ? '<span class="num neg">' + money(movement.out) + '</span>' : '<span class="muted">—</span>',
          ],
        })),
        { hideOnPhone: [2], empty: 'مفيش حركات فلوس لسه' }
      ),
      'آخر 40 حركة');

    return html;
  },
};

/* ---------- الأرباح ---------- */
window.Screens.profit = {
  title: 'الأرباح',
  group: 'الحسابات',

  render(month) {
    const current = month || today().slice(0, 7);
    const stats = monthStats(current);
    const months = recentMonths(6);

    let html = '';

    html += card('تقرير شهر',
      '<div class="between">' +
        '<div class="field" style="flex:1 1 160px"><label>الشهر</label>' +
          '<input type="month" value="' + esc(current) + '" onchange="App.go(\'profit\', this.value)"></div>' +
        '<div class="actions"><button class="btn" type="button" onclick="App.printProfit(\'' + esc(current) + '\')">طباعة التقرير</button></div>' +
      '</div>');

    html += '<div class="kpis">' +
      kpi('المبيعات', money(stats.sales), stats.invoices.length + ' فاتورة', 'brand') +
      kpi('تكلفة البضاعة', money(stats.cogs), 'بمتوسط التكلفة') +
      kpi('الربح الإجمالي', money(stats.gross), 'مبيعات − تكلفة') +
      kpi('صافي الربح', money(stats.net), 'بعد المصاريف ' + money(stats.expenses)) +
    '</div>';

    html += card('من المبيعات للصافي',
      '<div class="rows narrow">' +
        line('المبيعات', money(stats.sales)) +
        line('تكلفة البضاعة المباعة', '− ' + money(stats.cogs)) +
        line('الربح الإجمالي', money(stats.gross), 'total') +
        line('المصاريف', '− ' + money(stats.expenses)) +
        line('صافي الربح', money(stats.net), 'total') +
      '</div>',
      'نسبة الربح ' + (stats.sales > 0 ? Math.round((stats.gross / stats.sales) * 100) + '%' : '—'));

    html += card('آخر ٦ شهور',
      table(
        ['الشهر', 'المبيعات', 'التكلفة', 'الربح الإجمالي', 'المصاريف', 'الصافي'],
        months.map((entry) => {
          const row = monthStats(entry);
          return {
            cells: [
              '<span class="num">' + esc(entry) + '</span>',
              '<span class="num">' + money(row.sales) + '</span>',
              '<span class="num">' + money(row.cogs) + '</span>',
              '<span class="num">' + money(row.gross) + '</span>',
              '<span class="num">' + money(row.expenses) + '</span>',
              row.net >= 0
                ? '<span class="num pos">' + money(row.net) + '</span>'
                : '<span class="num neg">' + money(row.net) + '</span>',
            ],
          };
        }),
        { hideOnPhone: [2, 3, 4] }
      ));

    return html;
  },
};

/* ---------- app.js ---------- */
/*
  app.js — التنقل، والأزرار، وكل الأوامر.

  العنوان في المتصفح هو اللي بيحدد الشاشة: #/sales يعني المبيعات،
  و#/customer/cus-123 يعني حساب عميل. عشان كده الريفريش بيفضل في نفس المكان.
*/

const NAV = [
  { id: 'dashboard', title: 'الرئيسية', group: 'الشغل اليومي' },
  { id: 'sales', title: 'المبيعات', group: 'الشغل اليومي' },
  { id: 'sale', title: 'فاتورة بيع', group: 'الشغل اليومي', hidden: true },
  { id: 'warehouse', title: 'المخزن', group: 'الشغل اليومي' },
  { id: 'customers', title: 'العملاء', group: 'الحسابات' },
  { id: 'purchases', title: 'المشتريات', group: 'المشتريات' },
  { id: 'purchase', title: 'فاتورة مشتريات', group: 'المشتريات', hidden: true },
  { id: 'suppliers', title: 'الموردين', group: 'المشتريات' },
  { id: 'supplier', title: 'حساب مورد', group: 'المشتريات', hidden: true },
  { id: 'supplierStatement', title: 'كشف حساب مورد', group: 'المشتريات', hidden: true },
  { id: 'customer', title: 'حساب عميل', group: 'الحسابات', hidden: true },
  { id: 'statement', title: 'كشف حساب', group: 'الحسابات', hidden: true },
  { id: 'payments', title: 'التحصيل', group: 'الحسابات' },
  { id: 'expenses', title: 'المصاريف', group: 'الحسابات' },
  { id: 'cash', title: 'الخزنة', group: 'الحسابات' },
  { id: 'profit', title: 'الأرباح', group: 'الحسابات' },
  { id: 'reports', title: 'التقارير', group: 'الحسابات' },
  { id: 'settings', title: 'الإعدادات', group: 'النظام' },
];

// اللي بيظهر في شريط الموبايل تحت، والباقي في «المزيد»
const PRIMARY = ['dashboard', 'sales', 'warehouse', 'customers'];

let SALE_KIND = 'cash';

function screenOf(id) {
  return (window.Screens && window.Screens[id]) || window.Screens.dashboard;
}

function currentRoute() {
  const raw = String(location.hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/');
  return { id: parts[0] || 'dashboard', param: parts.slice(1).join('/') };
}

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

// ---------- فتح الشاشة ----------
function route() {
  const info = currentRoute();
  const known = NAV.some((entry) => entry.id === info.id);
  const id = known ? info.id : 'dashboard';
  const screen = screenOf(id);

  setText('pageTitle', screen.title || 'جاينت');
  setText('pageDate', longDate(today()));

  const view = document.getElementById('view');
  view.innerHTML = screen.render(info.param);
  if (typeof screen.after === 'function') screen.after(info.param);

  markActive(id);
  window.scrollTo(0, 0);
}

// ---------- القايمة الجانبية (لابتوب) ----------
function buildSidebar() {
  const sidebar = document.getElementById('sidebar');
  const groups = [];

  for (const entry of NAV) {
    if (entry.hidden) continue;
    let group = groups.find((item) => item.name === entry.group);
    if (!group) {
      group = { name: entry.group, items: [] };
      groups.push(group);
    }
    group.items.push(entry);
  }

  let html = '<div class="side-brand"><span class="mark">G</span>' +
    '<div><div class="brand-name">جاينت</div>' +
    '<div class="muted" style="font-size:11.5px">المخزن والمبيعات</div></div></div>';

  for (const group of groups) {
    html += '<div class="side-group"><span>' + esc(group.name) + '</span>';
    for (const entry of group.items) {
      html += '<button class="side-link" type="button" data-go="' + entry.id + '">' + esc(entry.title) + '</button>';
    }
    html += '</div>';
  }

  sidebar.innerHTML = html;
}

// ---------- شريط الموبايل ----------
function buildBottomNav() {
  const nav = document.getElementById('bottomnav');
  let html = '';

  for (const id of PRIMARY) {
    const entry = NAV.find((item) => item.id === id);
    html += '<button type="button" data-go="' + id + '"><span class="dot"></span><span>' + esc(entry.title) + '</span></button>';
  }

  html += '<button type="button" data-more="1"><span class="dot"></span><span>المزيد</span></button>';
  nav.innerHTML = html;
}

function buildSheet() {
  const body = document.getElementById('sheetBody');
  let html = '';
  for (const entry of NAV) {
    if (entry.hidden || PRIMARY.indexOf(entry.id) !== -1) continue;
    html += '<button type="button" data-go="' + entry.id + '">' + esc(entry.title) + '</button>';
  }
  body.innerHTML = html;
}

function openSheet() {
  const sheet = document.getElementById('sheet');
  if (sheet) sheet.hidden = false;
}

function closeSheet() {
  const sheet = document.getElementById('sheet');
  if (sheet) sheet.hidden = true;
}

function markActive(id) {
  document.querySelectorAll('[data-go]').forEach((button) => {
    button.classList.toggle('active', button.dataset.go === id);
  });
  const moreButton = document.querySelector('[data-more]');
  if (moreButton) moreButton.classList.toggle('active', PRIMARY.indexOf(id) === -1);
}

// ============================================================
//  الأوامر
// ============================================================
const App = {
  go(id, param) {
    closeSheet();
    const hash = '#/' + id + (param ? '/' + param : '');
    if (location.hash === hash) route();
    else location.hash = hash;
  },

  refresh() { route(); },
  closeModal() { closeModal(); },
  printNow() { printNow(); },
  closePrint() { closePrint(); },

  // ---------- بحث في الجدول ----------
  filterRows(input) {
    const text = String(input.value || '').trim().toLowerCase();
    const card = input.closest('.card') || document;
    card.querySelectorAll('tbody tr').forEach((row) => {
      const show = !text || row.textContent.toLowerCase().indexOf(text) !== -1;
      row.style.display = show ? '' : 'none';
    });
  },

  // ---------- الأصناف ----------
  openItemForm(id) {
    const item = id ? itemById(id) : null;
    const units = ['بانت', 'كجم', 'علبة', 'كرتونة', 'شيكارة', 'قطعة', 'طبق'];

    openModal(item ? 'تعديل صنف' : 'صنف جديد',
      '<div class="form-grid">' +
        field('اسم الصنف', '<input type="text" name="name" value="' + esc(item ? item.name : '') + '">', 'wide') +
        field('الكود', '<input type="text" name="code" value="' + esc(item ? item.code : nextItemCode()) + '">') +
        field('الوحدة', '<select name="unit">' + options(units.map((unit) => ({ value: unit, label: unit })), item ? item.unit : 'كجم') + '</select>') +
        field('كام كجم في الوحدة', '<input type="number" step="0.01" min="0" inputmode="decimal" name="kgPerUnit" value="' + (item && n(item.kgPerUnit) ? item.kgPerUnit : '') + '" placeholder="اختياري">') +
        field('سعر البيع للوحدة', '<input type="number" step="0.01" min="0" inputmode="decimal" name="price" value="' + (item ? item.price : '') + '">') +
        field('سعر الكيلو', '<input type="number" step="0.01" min="0" inputmode="decimal" name="priceKg" value="' + (item && n(item.priceKg) ? item.priceKg : '') + '" placeholder="اختياري">') +
        field('التكلفة للوحدة', '<input type="number" step="0.01" min="0" inputmode="decimal" name="cost" value="' + (item ? item.cost : '') + '">') +
        field('حد الطلب', '<input type="number" step="0.01" min="0" inputmode="decimal" name="reorder" value="' + (item ? item.reorder : '') + '">') +
        (item ? '' : field('رصيد افتتاحي', '<input type="number" step="0.01" min="0" inputmode="decimal" name="opening" value="0">')) +
      '</div>' +
      (item ? '<div class="hr"></div><button class="btn ghost small" type="button" onclick="App.deleteItem(\'' + item.id + '\')">امسح الصنف</button>' : ''),
      '<button class="btn" type="button" onclick="App.saveItem(\'' + (item ? item.id : '') + '\')">حفظ</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  saveItem(id) {
    const box = document.getElementById('modal');
    const name = inputValue(box, 'name');
    if (!name) { toast('اكتب اسم الصنف', 'bad'); return; }

    saveItem({
      name: name,
      code: inputValue(box, 'code'),
      unit: inputValue(box, 'unit'),
      kgPerUnit: inputNumber(box, 'kgPerUnit'),
      price: inputNumber(box, 'price'),
      priceKg: inputNumber(box, 'priceKg'),
      cost: inputNumber(box, 'cost'),
      reorder: inputNumber(box, 'reorder'),
      opening: inputNumber(box, 'opening'),
    }, id || null);

    App.closeModal();
    toast('اتحفظ الصنف');
    route();
  },

  deleteItem(id) {
    const result = deleteItem(id);
    if (!result.ok) { toast(result.reason, 'bad'); return; }
    App.closeModal();
    toast('اتمسح الصنف');
    route();
  },

  openItemMoves(id) {
    const item = itemById(id);
    if (!item) return;
    const stock = stockOf(id);
    const rows = [];

    DB.moves.filter((move) => move.itemId === id).forEach((move) => {
      rows.push({
        date: move.date,
        label: move.kind === 'adjust' ? 'تسوية جرد' : 'بضاعة داخلة',
        qty: n(move.qty),
        ref: move.ref || '',
      });
    });

    DB.invoices.forEach((invoice) => {
      invoice.lines.filter((row) => row.itemId === id).forEach((row) => {
        rows.push({
          date: invoice.date,
          label: 'فاتورة ' + invoice.no + ' — ' + custName(invoice.customerId),
          qty: -n(row.base),
          ref: '',
        });
      });
    });

    rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

    openModal(item.name,
      '<div class="strip">' +
        '<div><div class="k">الرصيد</div><div class="v num">' + qty(stock) + ' ' + esc(item.unit) + '</div></div>' +
        '<div><div class="k">بالكيلو</div><div class="v num">' + (n(item.kgPerUnit) ? qty(stock * n(item.kgPerUnit)) : '—') + '</div></div>' +
        '<div><div class="k">سعر البيع</div><div class="v num">' + money(item.price) + '</div></div>' +
        '<div><div class="k">حد الطلب</div><div class="v num">' + qty(item.reorder) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:12px">' +
      table(['التاريخ', 'الحركة', 'الكمية'],
        rows.map((row) => [
          esc(row.date),
          esc(row.label),
          row.qty >= 0
            ? '<span class="num pos">+' + qty(row.qty) + '</span>'
            : '<span class="num neg">' + qty(row.qty) + '</span>',
        ]),
        { empty: 'مفيش حركة على الصنف ده لسه' }) +
      '</div>',
      '<button class="btn" type="button" onclick="App.closeModal();App.openItemForm(\'' + id + '\')">تعديل الصنف</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal();App.openPurchase()">بضاعة داخلة</button>');
  },

  // ---------- بضاعة داخلة ----------
  openPurchase() {
    if (!DB.items.length) { toast('ضيف صنف الأول', 'bad'); return; }
    const items = DB.items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    openModal('بضاعة داخلة المخزن',
      '<div class="form-grid">' +
        field('الصنف', '<select name="itemId">' + options(items.map((item) => ({ value: item.id, label: item.name + ' — رصيد ' + qty(stockOf(item.id)) + ' ' + item.unit }))) + '</select>', 'wide') +
        field('الكمية', '<input type="number" step="0.01" min="0" inputmode="decimal" name="qty" value="">') +
        field('سعر الوحدة', '<input type="number" step="0.01" min="0" inputmode="decimal" name="price" value="" placeholder="اختياري">') +
        field('التاريخ', '<input type="date" name="date" value="' + today() + '">') +
        field('المورد / رقم الفاتورة', '<input type="text" name="ref" value="">') +
      '</div>' +
      '<p class="small-note">الكمية بالوحدة الأساسية للصنف زي ما هو مسجل في المخزن.</p>',
      '<button class="btn" type="button" onclick="App.savePurchase()">حفظ</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  savePurchase() {
    const box = document.getElementById('modal');
    const itemId = inputValue(box, 'itemId');
    const qtyIn = inputNumber(box, 'qty');
    if (!itemId) { toast('اختار الصنف', 'bad'); return; }
    if (qtyIn <= 0) { toast('اكتب كمية أكبر من صفر', 'bad'); return; }

    addMove({ itemId: itemId, qty: qtyIn, kind: 'in', price: inputNumber(box, 'price'), date: inputValue(box, 'date'), ref: inputValue(box, 'ref') });
    App.closeModal();
    toast('دخلت ' + qty(qtyIn) + ' ' + itemById(itemId).unit + ' المخزن');
    route();
  },

  // ---------- تسوية جرد ----------
  openAdjust() {
    if (!DB.items.length) { toast('ضيف صنف الأول', 'bad'); return; }
    const items = DB.items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    openModal('تسوية جرد',
      '<div class="form-grid">' +
        field('الصنف', '<select name="itemId" onchange="App.adjustHint(this.value)">' +
          options(items.map((item) => ({ value: item.id, label: item.name + ' — رصيد النظام ' + qty(stockOf(item.id)) + ' ' + item.unit }))) +
          '</select>', 'wide') +
        field('الكمية اللي عدّيتها', '<input type="number" step="0.01" min="0" inputmode="decimal" name="counted" value="">') +
        field('التاريخ', '<input type="date" name="date" value="' + today() + '">') +
      '</div>' +
      '<p class="small-note" id="adjustHint">اكتب الكمية الفعلية اللي في المخزن، والنظام هيظبط الفرق لوحده.</p>',
      '<button class="btn" type="button" onclick="App.saveAdjust()">حفظ التسوية</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  adjustHint(itemId) {
    const item = itemById(itemId);
    const node = document.getElementById('adjustHint');
    if (!item || !node) return;
    node.textContent = 'رصيد النظام للصنف ده ' + qty(stockOf(itemId)) + ' ' + item.unit + '.';
  },

  saveAdjust() {
    const box = document.getElementById('modal');
    const itemId = inputValue(box, 'itemId');
    const counted = inputNumber(box, 'counted');
    if (!itemId) { toast('اختار الصنف', 'bad'); return; }
    if (!inputValue(box, 'counted')) { toast('اكتب الكمية اللي عدّيتها', 'bad'); return; }

    const diff = round3(counted - stockOf(itemId));
    if (diff === 0) { App.closeModal(); toast('الرصيد مطابق، مفيش فرق'); return; }

    addMove({ itemId: itemId, qty: diff, kind: 'adjust', date: inputValue(box, 'date'), note: 'تسوية جرد' });
    App.closeModal();
    toast(diff > 0 ? 'زيادة ' + qty(diff) + ' اتسجلت' : 'عجز ' + qty(Math.abs(diff)) + ' اتسجل', diff > 0 ? '' : 'bad');
    route();
  },

  // ---------- العملاء ----------
  openCustomerForm(id) {
    const customer = id ? custById(id) : null;

    openModal(customer ? 'تعديل عميل' : 'عميل جديد',
      '<div class="form-grid">' +
        field('اسم العميل', '<input type="text" name="name" value="' + esc(customer ? customer.name : '') + '">', 'wide') +
        field('الكود', '<input type="text" name="code" value="' + esc(customer ? customer.code : nextCustomerCode()) + '">') +
        field('التليفون', '<input type="tel" name="phone" value="' + esc(customer ? customer.phone : '') + '">') +
        field('المنطقة', '<input type="text" name="area" value="' + esc(customer ? customer.area : '') + '">') +
        (customer ? '' : field('رصيد افتتاحي', '<input type="number" step="0.01" inputmode="decimal" name="opening" value="0">')) +
        field('ملاحظات', '<input type="text" name="note" value="' + esc(customer ? customer.note : '') + '">', 'wide') +
      '</div>' +
      (customer ? '<div class="hr"></div><button class="btn ghost small" type="button" onclick="App.deleteCustomer(\'' + customer.id + '\')">امسح العميل</button>' : ''),
      '<button class="btn" type="button" onclick="App.saveCustomer(\'' + (customer ? customer.id : '') + '\')">حفظ</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  saveCustomer(id) {
    const box = document.getElementById('modal');
    const name = inputValue(box, 'name');
    if (!name) { toast('اكتب اسم العميل', 'bad'); return; }

    const customer = saveCustomer({
      name: name,
      code: inputValue(box, 'code'),
      phone: inputValue(box, 'phone'),
      area: inputValue(box, 'area'),
      opening: inputNumber(box, 'opening'),
      note: inputValue(box, 'note'),
    }, id || null);

    App.closeModal();
    toast('اتحفظ العميل');
    if (id) route();
    else App.go('customer', customer.id);
  },

  deleteCustomer(id) {
    const result = deleteCustomer(id);
    if (!result.ok) { toast(result.reason, 'bad'); return; }
    App.closeModal();
    toast('اتمسح العميل');
    App.go('customers');
  },

  // ---------- التحصيل ----------
  openPayment(customerId, invoiceId) {
    if (!DB.customers.length) { toast('ضيف عميل الأول', 'bad'); return; }
    const customers = DB.customers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    openModal('تحصيل من عميل',
      '<div class="form-grid">' +
        field('العميل', '<select name="customerId" onchange="App.paymentInvoices(this.value)">' +
          options(customers.map((customer) => ({ value: customer.id, label: customer.name + ' — عليه ' + money(customerBalance(customer.id)) })), customerId || '', 'اختار العميل') +
          '</select>', 'wide') +
        field('المبلغ', '<input type="number" step="0.01" min="0" inputmode="decimal" name="amount" value="">') +
        field('طريقة الدفع', '<select name="method">' + options(paymentMethods().map((method) => ({ value: method, label: method }))) + '</select>') +
        field('التاريخ', '<input type="date" name="date" value="' + today() + '">') +
        field('على فاتورة', '<select name="invoiceId"></select>', 'wide') +
        field('ملاحظات', '<input type="text" name="note" value="">', 'wide') +
      '</div>' +
      '<p class="small-note">لو ربطت التحصيل بفاتورة، بينزل من متبقيها. لو سيبته «على الحساب» بينزل من رصيد العميل بس.</p>',
      '<button class="btn" type="button" onclick="App.savePayment()">حفظ التحصيل</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');

    App.paymentInvoices(customerId || '', invoiceId || '');
  },

  paymentInvoices(customerId, keepInvoiceId) {
    const box = document.getElementById('modal');
    const select = box ? box.querySelector('[name="invoiceId"]') : null;
    if (!select) return;

    const open = customerId
      ? DB.invoices.filter((invoice) => invoice.customerId === customerId && invoice.kind === 'credit' && invoiceRemaining(invoice) > 0)
      : [];

    select.innerHTML = '<option value="">على الحساب</option>' +
      open.map((invoice) => '<option value="' + invoice.id + '"' + (invoice.id === keepInvoiceId ? ' selected' : '') + '>' +
        esc(invoice.no + ' — متبقي ' + money(invoiceRemaining(invoice))) + '</option>').join('');
  },

  savePayment() {
    const box = document.getElementById('modal');
    const customerId = inputValue(box, 'customerId');
    const amount = inputNumber(box, 'amount');
    if (!customerId) { toast('اختار العميل', 'bad'); return; }
    if (amount <= 0) { toast('اكتب مبلغ أكبر من صفر', 'bad'); return; }

    const before = customerBalance(customerId);
    addPayment({
      customerId: customerId,
      amount: amount,
      invoiceId: inputValue(box, 'invoiceId'),
      method: inputValue(box, 'method'),
      date: inputValue(box, 'date'),
      note: inputValue(box, 'note'),
    });

    App.closeModal();
    if (amount > before) toast('اتسجل التحصيل — خد بالك: المبلغ أكبر من اللي عليه', 'bad');
    else toast('اتسجل تحصيل ' + money(amount));
    route();
  },

  deletePayment(id) {
    if (!window.confirm('تمسح التحصيل ده؟')) return;
    deletePayment(id);
    toast('اتمسح التحصيل');
    route();
  },

  // ---------- الفواتير ----------
  openInvoice(id) {
    const invoice = DB.invoices.find((entry) => entry.id === id);
    if (!invoice) return;

    const customer = custById(invoice.customerId);
    const total = invoiceTotal(invoice);
    const paid = invoicePaid(invoice);
    const remaining = invoiceRemaining(invoice);

    const lines = table(
      ['الصنف', 'الوحدة', 'الكمية', 'السعر', 'الإجمالي'],
      invoice.lines.map((row) => {
        const item = itemById(row.itemId);
        return [
          esc(row.name),
          esc(row.unit === 'kg' ? 'كجم' : (item ? item.unit : '')),
          '<span class="num">' + qty(row.qty) + '</span>',
          '<span class="num">' + money(row.price) + '</span>',
          '<span class="num">' + money(row.total) + '</span>',
        ];
      })
    );

    openModal('فاتورة ' + invoice.no,
      '<div class="strip">' +
        '<div><div class="k">العميل</div><div class="v">' + esc(customer ? customer.name : '—') + '</div></div>' +
        '<div><div class="k">التاريخ</div><div class="v num">' + esc(invoice.date) + '</div></div>' +
        '<div><div class="k">النوع</div><div class="v">' + (invoice.kind === 'cash' ? 'كاش' : 'آجل') + '</div></div>' +
        '<div><div class="k">الإجمالي</div><div class="v num">' + money(total) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:12px">' + lines + '</div>' +
      '<div class="rows narrow" style="margin-top:10px">' +
        line('البنود', money(invoiceLinesTotal(invoice))) +
        line('الشحن', money(invoice.shipping)) +
        (n(invoice.discount) ? line('خصم', money(invoice.discount)) : '') +
        line('الإجمالي', money(total), 'total') +
        line('المدفوع', money(paid)) +
        line('المتبقي', money(remaining)) +
      '</div>' +
      (invoice.note ? '<p class="small-note" style="margin-top:8px">' + esc(invoice.note) + '</p>' : ''),
      '<button class="btn" type="button" onclick="App.printInvoice(\'' + invoice.id + '\')">طباعة</button>' +
      (remaining > 0 ? '<button class="btn ghost" type="button" onclick="App.closeModal();App.openPayment(\'' + invoice.customerId + '\',\'' + invoice.id + '\')">تحصيل</button>' : '') +
      '<button class="btn ghost" type="button" onclick="App.deleteInvoice(\'' + invoice.id + '\')">حذف</button>');
  },

  deleteInvoice(id) {
    if (!window.confirm('تمسح الفاتورة؟ الكميات هترجع للمخزن والتحصيلات المرتبطة بيها هتفضل على الحساب.')) return;
    deleteInvoice(id);
    App.closeModal();
    toast('اتمسحت الفاتورة');
    route();
  },

  // ---------- شاشة فاتورة بيع ----------
  initSale() {
    const wrap = document.getElementById('saleLines');
    if (!wrap) return;
    wrap.innerHTML = '';
    SALE_KIND = 'cash';
    App.addLine();
  },

  setKind(kind) {
    SALE_KIND = kind === 'credit' ? 'credit' : 'cash';
    document.querySelectorAll('#kindSeg button').forEach((button) => {
      button.classList.toggle('active', button.dataset.kind === SALE_KIND);
    });
  },

  unitOptions(item) {
    let html = '<option value="base">' + esc(item.unit) + '</option>';
    if (n(item.kgPerUnit)) html += '<option value="kg">كجم</option>';
    return html;
  },

  addLine(itemId) {
    const wrap = document.getElementById('saleLines');
    if (!wrap) return;
    const items = DB.items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    const row = document.createElement('div');
    row.className = 'line-row sale';

    const itemField = document.createElement('div');
    itemField.className = 'field f-name';
    itemField.innerHTML = '<label>الصنف</label><select data-f="item">' +
      options(items.map((item) => ({ value: item.id, label: item.name + ' (' + item.unit + ')' })), itemId || '', 'اختار الصنف') +
      '</select>';

    const qtyField = document.createElement('div');
    qtyField.className = 'field f-qty';
    qtyField.innerHTML = '<label>الكمية</label><input data-f="qty" type="number" step="0.01" min="0" inputmode="decimal" value="">';

    const unitField = document.createElement('div');
    unitField.className = 'field f-unit';
    unitField.innerHTML = '<label>الوحدة</label><select data-f="unit"></select>';

    const priceField = document.createElement('div');
    priceField.className = 'field f-price';
    priceField.innerHTML = '<label>السعر</label><input data-f="price" type="number" step="0.01" min="0" inputmode="decimal" value="">';

    const sumField = document.createElement('div');
    sumField.className = 'field f-sum';
    sumField.innerHTML = '<label>الإجمالي</label><div class="line-sum num">0.00</div>';

    const delField = document.createElement('div');
    delField.className = 'f-del';
    const delButton = document.createElement('button');
    delButton.type = 'button';
    delButton.className = 'icon-btn';
    delButton.textContent = '×';
    delButton.onclick = function () { row.remove(); App.recalcSale(); };
    delField.appendChild(delButton);

    row.appendChild(itemField);
    row.appendChild(qtyField);
    row.appendChild(unitField);
    row.appendChild(priceField);
    row.appendChild(sumField);
    row.appendChild(delField);
    wrap.appendChild(row);

    const itemSelect = row.querySelector('[data-f="item"]');
    const unitSelect = row.querySelector('[data-f="unit"]');
    const priceInput = row.querySelector('[data-f="price"]');

    const syncItem = function () {
      const item = itemById(itemSelect.value);
      unitSelect.innerHTML = item ? App.unitOptions(item) : '';
      unitSelect.value = 'base';
      priceInput.value = item ? item.price : '';
      App.recalcSale();
    };

    itemSelect.addEventListener('change', syncItem);
    unitSelect.addEventListener('change', function () {
      const item = itemById(itemSelect.value);
      if (!item) return;
      priceInput.value = unitSelect.value === 'kg'
        ? (n(item.priceKg) || round2(n(item.price) / (n(item.kgPerUnit) || 1)))
        : item.price;
      App.recalcSale();
    });
    row.querySelector('[data-f="qty"]').addEventListener('input', function () { App.recalcSale(); });
    priceInput.addEventListener('input', function () { App.recalcSale(); });

    if (itemId) { itemSelect.value = itemId; syncItem(); }
    App.recalcSale();
    return row;
  },

  recalcSale() {
    const wrap = document.getElementById('saleLines');
    if (!wrap) return;

    let total = 0;
    const warnings = [];

    wrap.querySelectorAll('.line-row').forEach((row) => {
      const itemId = row.querySelector('[data-f="item"]').value;
      const quantity = n(row.querySelector('[data-f="qty"]').value);
      const unit = row.querySelector('[data-f="unit"]').value;
      const price = n(row.querySelector('[data-f="price"]').value);
      const lineTotal = round2(quantity * price);

      row.querySelector('.line-sum').textContent = money(lineTotal);
      total += lineTotal;

      const item = itemById(itemId);
      if (item && quantity > 0) {
        const base = unit === 'kg' ? quantity / (n(item.kgPerUnit) || 1) : quantity;
        const available = stockOf(itemId);
        if (base > available + 0.0001) {
          warnings.push(item.name + ': المخزون ' + qty(available) + ' ' + item.unit);
        }
      }
    });

    const root = document.getElementById('view');
    const shipping = inputNumber(root, 'shipping');
    const discount = inputNumber(root, 'discount');
    const grand = round2(total + shipping - discount);

    setText('linesTotal', money(total));
    setText('shipView', money(shipping));
    setText('discView', money(discount));
    setText('grandTotal', money(grand));

    const hint = document.getElementById('stockHint');
    if (hint) {
      hint.innerHTML = warnings.length ? '<span class="neg">' + esc(warnings.join(' · ')) + '</span>' : '';
    }
  },

  saveInvoice() {
    const root = document.getElementById('view');
    const customerId = inputValue(root, 'customerId');
    const lines = [];

    document.querySelectorAll('#saleLines .line-row').forEach((row) => {
      const itemId = row.querySelector('[data-f="item"]').value;
      const quantity = n(row.querySelector('[data-f="qty"]').value);
      const unit = row.querySelector('[data-f="unit"]').value;
      const price = n(row.querySelector('[data-f="price"]').value);
      const item = itemById(itemId);
      if (!itemId || !item || quantity <= 0) return;

      lines.push({
        itemId: itemId,
        name: item.name,
        qty: quantity,
        unit: unit,
        base: unit === 'kg' ? round3(quantity / (n(item.kgPerUnit) || 1)) : quantity,
        price: price,
      });
    });

    if (!customerId) { toast('اختار العميل الأول', 'bad'); return; }
    if (!lines.length) { toast('ضيف بند واحد على الأقل', 'bad'); return; }

    const invoice = addInvoice({
      customerId: customerId,
      date: inputValue(root, 'date') || today(),
      kind: SALE_KIND,
      lines: lines,
      shipping: inputNumber(root, 'shipping'),
      discount: inputNumber(root, 'discount'),
      note: inputValue(root, 'note'),
    });

    toast('اتحفظت الفاتورة ' + invoice.no);
    App.go('sales');
    setTimeout(function () { App.openInvoice(invoice.id); }, 120);
  },

  // ---------- الطباعة ----------
  printInvoice(id) {
    const invoice = DB.invoices.find((entry) => entry.id === id);
    if (!invoice) return;
    const customer = custById(invoice.customerId);
    const total = invoiceTotal(invoice);
    const paid = invoicePaid(invoice);
    const remaining = invoiceRemaining(invoice);

    const rows = invoice.lines.map((row, index) => {
      const item = itemById(row.itemId);
      return '<tr>' +
        '<td>' + (index + 1) + '</td>' +
        '<td>' + esc(row.name) + '</td>' +
        '<td>' + esc(row.unit === 'kg' ? 'كجم' : (item ? item.unit : '')) + '</td>' +
        '<td class="num">' + qty(row.qty) + '</td>' +
        '<td class="num">' + money(row.price) + '</td>' +
        '<td class="num">' + money(row.total) + '</td>' +
        '</tr>';
    }).join('');

    const body =
      '<div class="print-section">' +
        '<table class="print-table"><thead><tr>' +
          '<th class="c-idx">#</th><th>الصنف</th><th class="c-unit">الوحدة</th>' +
          '<th class="c-qty">الكمية</th><th class="c-price">السعر</th><th class="c-total">الإجمالي</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '</div>' +
      '<div class="print-bottom">' +
        '<div class="print-side">' +
          '<div class="print-label">ملاحظات</div>' +
          '<div class="print-notes">' + esc(invoice.note || '') + '</div>' +
          '<div class="print-signs">' +
            '<div class="sign"><span>توقيع المستلم</span><i></i></div>' +
            '<div class="sign"><span>توقيع البائع</span><i></i></div>' +
          '</div>' +
        '</div>' +
        '<div class="print-totals">' +
          line('إجمالي البنود', money(invoiceLinesTotal(invoice))) +
          line('الشحن', money(invoice.shipping)) +
          (n(invoice.discount) ? line('خصم', money(invoice.discount)) : '') +
          line('الإجمالي', money(total), 'total') +
          line('المدفوع', money(paid)) +
          line('المتبقي', money(remaining)) +
        '</div>' +
      '</div>';

    openPrint(paper({
      docAr: 'فاتورة بيع',
      docEn: 'SALES INVOICE',
      company: DB.settings.company,
      meta: [
        { label: 'رقم الفاتورة', value: invoice.no },
        { label: 'التاريخ', value: invoice.date },
        { label: 'العميل', value: customer ? customer.name : '' },
        { label: 'نوع البيع', value: invoice.kind === 'cash' ? 'كاش' : 'آجل' },
      ],
      body: body,
      footNote: DB.settings.phone ? DB.settings.phone + ' · ' + DB.settings.company : DB.settings.company,
      footerMark: 'GIANT',
    }));
  },

  printStatement(customerId) {
    const customer = custById(customerId);
    if (!customer) return;
    const sheet = statementOf(customerId);

    const rows = sheet.rows.map((row) =>
      '<tr>' +
        '<td>' + esc(row.date) + '</td>' +
        '<td>' + esc(row.label) + '</td>' +
        '<td>' + esc(row.detail || '') + '</td>' +
        '<td class="num">' + (row.debit ? money(row.debit) : '') + '</td>' +
        '<td class="num">' + (row.credit ? money(row.credit) : '') + '</td>' +
        '<td class="num">' + money(row.balance) + '</td>' +
      '</tr>').join('');

    const body =
      '<div class="print-section">' +
        '<table class="print-table"><thead><tr>' +
          '<th>التاريخ</th><th>البيان</th><th>تفاصيل</th>' +
          '<th class="c-price">عليه</th><th class="c-price">له</th><th class="c-total">الرصيد</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '</div>' +
      '<div class="print-bottom">' +
        '<div class="print-side">' +
          '<div class="print-label">ملاحظات</div>' +
          '<div class="print-notes"></div>' +
          '<div class="print-signs"><div class="sign"><span>توقيع العميل</span><i></i></div></div>' +
        '</div>' +
        '<div class="print-totals">' +
          line('رصيد افتتاحي', money(sheet.opening)) +
          line('عدد الحركات', String(sheet.rows.length)) +
          line('الرصيد الحالي', money(sheet.closing), 'total') +
        '</div>' +
      '</div>';

    openPrint(paper({
      docAr: 'كشف حساب',
      docEn: 'STATEMENT',
      company: DB.settings.company,
      meta: [
        { label: 'العميل', value: customer.name },
        { label: 'الكود', value: customer.code },
        { label: 'التليفون', value: customer.phone || '—' },
        { label: 'تاريخ الطباعة', value: today() },
      ],
      body: body,
      footNote: 'رصيد ' + customer.name + ' حتى ' + today() + ' هو ' + money(sheet.closing) + ' ' + CURRENCY,
      footerMark: 'GIANT',
    }));
  },

  printReport(date) {
    const day = date || today();
    const report = dayReport(day);

    const invoiceRows = report.invoices.map((invoice) =>
      '<tr>' +
        '<td>' + esc(invoice.no) + '</td>' +
        '<td>' + esc(custName(invoice.customerId)) + '</td>' +
        '<td>' + (invoice.kind === 'cash' ? 'كاش' : 'آجل') + '</td>' +
        '<td class="num">' + money(invoiceTotal(invoice)) + '</td>' +
        '<td class="num">' + money(invoiceRemaining(invoice)) + '</td>' +
      '</tr>').join('');

    const itemRows = report.items.map((row) =>
      '<tr>' +
        '<td>' + esc(row.name) + '</td>' +
        '<td class="num">' + qty(row.qty) + '</td>' +
        '<td class="num">' + (row.kg ? qty(row.kg) : '—') + '</td>' +
        '<td class="num">' + money(row.value) + '</td>' +
      '</tr>').join('');

    const methods = Object.keys(report.methods || {});
    const methodRows = methods.map((method) =>
      '<div class="row-line"><span class="k">' + esc(method) + '</span><span class="v num">' + money(report.methods[method]) + '</span></div>').join('');

    const body =
      '<div class="print-section">' +
        '<div class="print-section-title">ملخص اليوم</div>' +
        '<div class="print-lines">' +
          line('إجمالي المبيعات', money(report.sales)) +
          line('كاش', money(report.cash)) +
          line('آجل', money(report.credit)) +
          line('تحصيلات', money(report.collected)) +
          line('عدد الفواتير', String(report.invoices.length)) +
        '</div>' +
      '</div>' +
      (report.invoices.length
        ? '<div class="print-section"><div class="print-section-title">الفواتير</div>' +
          '<table class="print-table"><thead><tr><th>الفاتورة</th><th>العميل</th><th>النوع</th>' +
          '<th class="c-price">الإجمالي</th><th class="c-price">المتبقي</th></tr></thead><tbody>' + invoiceRows + '</tbody></table></div>'
        : '') +
      (report.items.length
        ? '<div class="print-section"><div class="print-section-title">الأصناف اللي اتباعت</div>' +
          '<table class="print-table"><thead><tr><th>الصنف</th><th class="c-qty">الكمية</th>' +
          '<th class="c-qty">كجم</th><th class="c-total">القيمة</th></tr></thead><tbody>' + itemRows + '</tbody></table></div>'
        : '') +
      (methods.length
        ? '<div class="print-section"><div class="print-section-title">التحصيلات حسب الطريقة</div>' +
          '<div class="print-lines">' + methodRows + '</div></div>'
        : '');

    openPrint(paper({
      docAr: 'تقرير يوم',
      docEn: 'DAILY REPORT',
      company: DB.settings.company,
      meta: [
        { label: 'اليوم', value: day },
        { label: 'عدد الفواتير', value: String(report.invoices.length) },
        { label: 'إجمالي المبيعات', value: money(report.sales) },
        { label: 'تحصيلات', value: money(report.collected) },
      ],
      body: body,
      footNote: 'اتطبع ' + nowText(),
      footerMark: 'GIANT',
    }));
  },

  // ---------- الموردين ----------
  openSupplierForm(id) {
    const supplier = id ? supplierById(id) : null;

    openModal(supplier ? 'تعديل مورد' : 'مورد جديد',
      '<div class="form-grid">' +
        field('اسم المورد', '<input type="text" name="name" value="' + esc(supplier ? supplier.name : '') + '">', 'wide') +
        field('الكود', '<input type="text" name="code" value="' + esc(supplier ? supplier.code : nextSupplierCode()) + '">') +
        field('التليفون', '<input type="tel" name="phone" value="' + esc(supplier ? supplier.phone : '') + '">') +
        field('المنطقة', '<input type="text" name="area" value="' + esc(supplier ? supplier.area : '') + '">') +
        (supplier ? '' : field('رصيد افتتاحي', '<input type="number" step="0.01" inputmode="decimal" name="opening" value="0">')) +
        field('ملاحظات', '<input type="text" name="note" value="' + esc(supplier ? supplier.note : '') + '">', 'wide') +
      '</div>' +
      (supplier ? '<div class="hr"></div><button class="btn ghost small" type="button" onclick="App.deleteSupplier(\'' + supplier.id + '\')">امسح المورد</button>' : ''),
      '<button class="btn" type="button" onclick="App.saveSupplier(\'' + (supplier ? supplier.id : '') + '\')">حفظ</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  saveSupplier(id) {
    const box = document.getElementById('modal');
    const name = inputValue(box, 'name');
    if (!name) { toast('اكتب اسم المورد', 'bad'); return; }

    const supplier = saveSupplier({
      name: name,
      code: inputValue(box, 'code'),
      phone: inputValue(box, 'phone'),
      area: inputValue(box, 'area'),
      opening: inputNumber(box, 'opening'),
      note: inputValue(box, 'note'),
    }, id || null);

    App.closeModal();
    toast('اتحفظ المورد');
    if (id) route();
    else App.go('supplier', supplier.id);
  },

  deleteSupplier(id) {
    const result = deleteSupplier(id);
    if (!result.ok) { toast(result.reason, 'bad'); return; }
    App.closeModal();
    toast('اتمسح المورد');
    App.go('suppliers');
  },

  openSupplierPayment(supplierId, purchaseId) {
    if (!DB.suppliers.length) { toast('ضيف مورد الأول', 'bad'); return; }
    const suppliers = DB.suppliers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    openModal('دفعة لمورد',
      '<div class="form-grid">' +
        field('المورد', '<select name="supplierId" onchange="App.supplierPurchases(this.value)">' +
          options(suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name + ' — له ' + money(supplierBalance(supplier.id)) })), supplierId || '', 'اختار المورد') +
          '</select>', 'wide') +
        field('المبلغ', '<input type="number" step="0.01" min="0" inputmode="decimal" name="amount" value="">') +
        field('طريقة الدفع', '<select name="method">' + options(paymentMethods().map((method) => ({ value: method, label: method }))) + '</select>') +
        field('التاريخ', '<input type="date" name="date" value="' + today() + '">') +
        field('على فاتورة', '<select name="purchaseId"></select>', 'wide') +
        field('ملاحظات', '<input type="text" name="note" value="">', 'wide') +
      '</div>',
      '<button class="btn" type="button" onclick="App.saveSupplierPayment()">حفظ الدفعة</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');

    App.supplierPurchases(supplierId || '', purchaseId || '');
  },

  supplierPurchases(supplierId, keepId) {
    const box = document.getElementById('modal');
    const select = box ? box.querySelector('[name="purchaseId"]') : null;
    if (!select) return;

    const open = supplierId
      ? DB.purchases.filter((purchase) => purchase.supplierId === supplierId && purchaseRemaining(purchase) > 0)
      : [];

    select.innerHTML = '<option value="">على الحساب</option>' +
      open.map((purchase) => '<option value="' + purchase.id + '"' + (purchase.id === keepId ? ' selected' : '') + '>' +
        esc(purchase.no + ' — متبقي ' + money(purchaseRemaining(purchase))) + '</option>').join('');
  },

  saveSupplierPayment() {
    const box = document.getElementById('modal');
    const supplierId = inputValue(box, 'supplierId');
    const amount = inputNumber(box, 'amount');
    if (!supplierId) { toast('اختار المورد', 'bad'); return; }
    if (amount <= 0) { toast('اكتب مبلغ أكبر من صفر', 'bad'); return; }

    addSupplierPayment({
      supplierId: supplierId,
      amount: amount,
      purchaseId: inputValue(box, 'purchaseId'),
      method: inputValue(box, 'method'),
      date: inputValue(box, 'date'),
      note: inputValue(box, 'note'),
    });

    App.closeModal();
    toast('اتسجلت دفعة ' + money(amount));
    route();
  },

  // ---------- المشتريات ----------
  openPurchase() { App.go('purchase'); },

  initPurchase() {
    const wrap = document.getElementById('purLines');
    if (!wrap) return;
    wrap.innerHTML = '';
    App.addPurchaseLine();
  },

  addPurchaseLine(itemId) {
    const wrap = document.getElementById('purLines');
    if (!wrap) return;
    const items = DB.items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

    const row = document.createElement('div');
    row.className = 'line-row pur';

    const nameField = document.createElement('div');
    nameField.className = 'field f-name';
    nameField.innerHTML = '<label>الصنف</label><select data-f="item">' +
      options(items.map((item) => ({ value: item.id, label: item.name + ' (' + item.unit + ')' })), itemId || '', 'اختار الصنف') +
      '</select>';

    const qtyField = document.createElement('div');
    qtyField.className = 'field f-qty';
    qtyField.innerHTML = '<label>الكمية</label><input data-f="qty" type="number" step="0.01" min="0" inputmode="decimal" value="">';

    const priceField = document.createElement('div');
    priceField.className = 'field f-price';
    priceField.innerHTML = '<label>سعر الوحدة</label><input data-f="price" type="number" step="0.01" min="0" inputmode="decimal" value="">';

    const sumField = document.createElement('div');
    sumField.className = 'field f-sum';
    sumField.innerHTML = '<label>الإجمالي</label><div class="line-sum num">0.00</div>';

    const delField = document.createElement('div');
    delField.className = 'f-del';
    const delButton = document.createElement('button');
    delButton.type = 'button';
    delButton.className = 'icon-btn';
    delButton.textContent = '×';
    delButton.onclick = function () { row.remove(); App.recalcPurchase(); };
    delField.appendChild(delButton);

    row.appendChild(nameField);
    row.appendChild(qtyField);
    row.appendChild(priceField);
    row.appendChild(sumField);
    row.appendChild(delField);
    wrap.appendChild(row);

    const itemSelect = row.querySelector('[data-f="item"]');
    const priceInput = row.querySelector('[data-f="price"]');

    itemSelect.addEventListener('change', function () {
      const item = itemById(itemSelect.value);
      priceInput.value = item ? (n(item.cost) || '') : '';
      App.recalcPurchase();
    });
    row.querySelector('[data-f="qty"]').addEventListener('input', function () { App.recalcPurchase(); });
    priceInput.addEventListener('input', function () { App.recalcPurchase(); });

    if (itemId) {
      itemSelect.value = itemId;
      const item = itemById(itemId);
      priceInput.value = item ? (n(item.cost) || '') : '';
    }

    App.recalcPurchase();
    return row;
  },

  recalcPurchase() {
    const wrap = document.getElementById('purLines');
    if (!wrap) return;

    let linesTotal = 0;
    wrap.querySelectorAll('.line-row').forEach((row) => {
      const quantity = n(row.querySelector('[data-f="qty"]').value);
      const price = n(row.querySelector('[data-f="price"]').value);
      const lineTotal = round2(quantity * price);
      row.querySelector('.line-sum').textContent = money(lineTotal);
      linesTotal += lineTotal;
    });

    const root = document.getElementById('view');
    const shipping = inputNumber(root, 'shipping');
    const discount = inputNumber(root, 'discount');
    const paid = inputNumber(root, 'paid');
    const total = round2(linesTotal + shipping - discount);

    setText('purLinesTotal', money(linesTotal));
    setText('purShip', money(shipping));
    setText('purDisc', money(discount));
    setText('purTotal', money(total));
    setText('purPaidView', money(paid));
    setText('purRemaining', money(round2(total - paid)));
  },

  savePurchaseDoc() {
    const root = document.getElementById('view');
    const supplierId = inputValue(root, 'supplierId');
    const lines = [];

    document.querySelectorAll('#purLines .line-row').forEach((row) => {
      const itemId = row.querySelector('[data-f="item"]').value;
      const quantity = n(row.querySelector('[data-f="qty"]').value);
      const price = n(row.querySelector('[data-f="price"]').value);
      const item = itemById(itemId);
      if (!itemId || !item || quantity <= 0) return;
      lines.push({ itemId: itemId, name: item.name, qty: quantity, unit: 'base', base: quantity, price: price });
    });

    if (!supplierId) { toast('اختار المورد الأول', 'bad'); return; }
    if (!lines.length) { toast('ضيف بند واحد على الأقل', 'bad'); return; }

    const purchase = addPurchase({
      supplierId: supplierId,
      date: inputValue(root, 'date') || today(),
      method: inputValue(root, 'method'),
      lines: lines,
      shipping: inputNumber(root, 'shipping'),
      discount: inputNumber(root, 'discount'),
      paid: inputNumber(root, 'paid'),
      note: inputValue(root, 'note'),
    });

    toast('اتحفظت فاتورة المشتريات ' + purchase.no);
    App.go('purchases');
    setTimeout(function () { App.openPurchaseDoc(purchase.id); }, 120);
  },

  openPurchaseDoc(id) {
    const purchase = DB.purchases.find((entry) => entry.id === id);
    if (!purchase) return;

    const lines = table(
      ['الصنف', 'الكمية', 'السعر', 'الإجمالي'],
      purchase.lines.map((row) => [
        esc(row.name),
        '<span class="num">' + qty(row.qty) + '</span>',
        '<span class="num">' + money(row.price) + '</span>',
        '<span class="num">' + money(row.total) + '</span>',
      ])
    );

    openModal('مشتريات ' + purchase.no,
      '<div class="strip">' +
        '<div><div class="k">المورد</div><div class="v">' + esc(supplierName(purchase.supplierId)) + '</div></div>' +
        '<div><div class="k">التاريخ</div><div class="v num">' + esc(purchase.date) + '</div></div>' +
        '<div><div class="k">الإجمالي</div><div class="v num">' + money(purchaseTotal(purchase)) + '</div></div>' +
        '<div><div class="k">المتبقي</div><div class="v num">' + money(purchaseRemaining(purchase)) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:12px">' + lines + '</div>' +
      '<div class="rows narrow" style="margin-top:10px">' +
        line('البنود', money(sum(purchase.lines.map((row) => n(row.total))))) +
        line('الشحن', money(purchase.shipping)) +
        (n(purchase.discount) ? line('خصم', money(purchase.discount)) : '') +
        line('الإجمالي', money(purchaseTotal(purchase)), 'total') +
        line('المدفوع', money(purchasePaid(purchase))) +
        line('المتبقي', money(purchaseRemaining(purchase))) +
      '</div>',
      '<button class="btn" type="button" onclick="App.printPurchase(\'' + purchase.id + '\')">طباعة</button>' +
      (purchaseRemaining(purchase) > 0 ? '<button class="btn ghost" type="button" onclick="App.closeModal();App.openSupplierPayment(\'' + purchase.supplierId + '\',\'' + purchase.id + '\')">دفعة</button>' : '') +
      '<button class="btn ghost" type="button" onclick="App.deletePurchase(\'' + purchase.id + '\')">حذف</button>');
  },

  deletePurchase(id) {
    if (!window.confirm('تمسح فاتورة المشتريات؟ الكميات هتخرج من المخزن تاني.')) return;
    deletePurchase(id);
    App.closeModal();
    toast('اتمسحت فاتورة المشتريات');
    route();
  },

  printPurchase(id) {
    const purchase = DB.purchases.find((entry) => entry.id === id);
    if (!purchase) return;
    const supplier = supplierById(purchase.supplierId);

    const rows = purchase.lines.map((row, index) =>
      '<tr><td>' + (index + 1) + '</td><td>' + esc(row.name) + '</td>' +
      '<td class="num">' + qty(row.qty) + '</td>' +
      '<td class="num">' + money(row.price) + '</td>' +
      '<td class="num">' + money(row.total) + '</td></tr>').join('');

    const body =
      '<div class="print-section">' +
        '<table class="print-table"><thead><tr><th class="c-idx">#</th><th>الصنف</th>' +
          '<th class="c-qty">الكمية</th><th class="c-price">السعر</th><th class="c-total">الإجمالي</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '</div>' +
      '<div class="print-bottom">' +
        '<div class="print-side">' +
          '<div class="print-label">ملاحظات</div>' +
          '<div class="print-notes">' + esc(purchase.note || '') + '</div>' +
          '<div class="print-signs"><div class="sign"><span>توقيع المورد</span><i></i></div><div class="sign"><span>توقيع المستلم</span><i></i></div></div>' +
        '</div>' +
        '<div class="print-totals">' +
          line('إجمالي البنود', money(sum(purchase.lines.map((row) => n(row.total))))) +
          line('الشحن', money(purchase.shipping)) +
          (n(purchase.discount) ? line('خصم', money(purchase.discount)) : '') +
          line('الإجمالي', money(purchaseTotal(purchase)), 'total') +
          line('المدفوع', money(purchasePaid(purchase))) +
          line('المتبقي', money(purchaseRemaining(purchase))) +
        '</div>' +
      '</div>';

    openPrint(paper({
      docAr: 'فاتورة مشتريات',
      docEn: 'PURCHASE INVOICE',
      company: DB.settings.company,
      meta: [
        { label: 'رقم الفاتورة', value: purchase.no },
        { label: 'التاريخ', value: purchase.date },
        { label: 'المورد', value: supplier ? supplier.name : '' },
        { label: 'طريقة الدفع', value: purchase.method || 'كاش' },
      ],
      body: body,
      footNote: DB.settings.company,
      footerMark: 'GIANT',
    }));
  },

  printSupplierStatement(id) {
    const supplier = supplierById(id);
    if (!supplier) return;
    const sheet = supplierStatement(id);

    const rows = sheet.rows.map((row) =>
      '<tr><td>' + esc(row.date) + '</td><td>' + esc(row.label) + '</td>' +
      '<td class="num">' + (row.debit ? money(row.debit) : '') + '</td>' +
      '<td class="num">' + (row.credit ? money(row.credit) : '') + '</td>' +
      '<td class="num">' + money(row.balance) + '</td></tr>').join('');

    const body =
      '<div class="print-section">' +
        '<table class="print-table"><thead><tr><th>التاريخ</th><th>البيان</th>' +
          '<th class="c-price">عليه</th><th class="c-price">له</th><th class="c-total">الرصيد</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '</div>' +
      '<div class="print-bottom">' +
        '<div class="print-side"><div class="print-label">ملاحظات</div><div class="print-notes"></div>' +
          '<div class="print-signs"><div class="sign"><span>توقيع المورد</span><i></i></div></div></div>' +
        '<div class="print-totals">' +
          line('رصيد افتتاحي', money(sheet.opening)) +
          line('عدد الحركات', String(sheet.rows.length)) +
          line('الرصيد الحالي', money(sheet.closing), 'total') +
        '</div>' +
      '</div>';

    openPrint(paper({
      docAr: 'كشف حساب مورد',
      docEn: 'SUPPLIER STATEMENT',
      company: DB.settings.company,
      meta: [
        { label: 'المورد', value: supplier.name },
        { label: 'الكود', value: supplier.code },
        { label: 'التليفون', value: supplier.phone || '—' },
        { label: 'تاريخ الطباعة', value: today() },
      ],
      body: body,
      footNote: 'رصيد ' + supplier.name + ' حتى ' + today() + ' هو ' + money(sheet.closing) + ' ' + CURRENCY,
      footerMark: 'GIANT',
    }));
  },

  // ---------- المصاريف ----------
  openExpense() {
    openModal('مصروف جديد',
      '<div class="form-grid">' +
        field('البند', '<select name="category">' + options(expenseCategories().map((category) => ({ value: category, label: category }))) + '</select>') +
        field('المبلغ', '<input type="number" step="0.01" min="0" inputmode="decimal" name="amount" value="">') +
        field('طريقة الدفع', '<select name="method">' + options(paymentMethods().map((method) => ({ value: method, label: method }))) + '</select>') +
        field('التاريخ', '<input type="date" name="date" value="' + today() + '">') +
        field('ملاحظات', '<input type="text" name="note" value="">', 'wide') +
      '</div>',
      '<button class="btn" type="button" onclick="App.saveExpense()">حفظ</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  saveExpense() {
    const box = document.getElementById('modal');
    const amount = inputNumber(box, 'amount');
    if (amount <= 0) { toast('اكتب مبلغ أكبر من صفر', 'bad'); return; }

    addExpense({
      category: inputValue(box, 'category'),
      amount: amount,
      method: inputValue(box, 'method'),
      date: inputValue(box, 'date'),
      note: inputValue(box, 'note'),
    });

    App.closeModal();
    toast('اتسجل المصروف');
    route();
  },

  deleteExpense(id) {
    if (!window.confirm('تمسح المصروف ده؟')) return;
    deleteExpense(id);
    toast('اتمسح المصروف');
    route();
  },

  // ---------- الخزنة ----------
  openCashOpening() {
    const methods = paymentMethods();

    openModal('الأرصدة الافتتاحية للخزنة',
      '<p class="small-note">اكتب اللي كان موجود معاك في كل طريقة دفع قبل ما تبدأ تستخدم النظام.</p>' +
      '<div class="form-grid" style="margin-top:10px">' +
        methods.map((method) =>
          field(method, '<input type="number" step="0.01" inputmode="decimal" name="open-' + methods.indexOf(method) + '" value="' + cashOpening(method) + '">')
        ).join('') +
      '</div>',
      '<button class="btn" type="button" onclick="App.saveCashOpening()">حفظ</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  saveCashOpening() {
    const box = document.getElementById('modal');
    const methods = paymentMethods();
    DB.settings.cashOpening = DB.settings.cashOpening || {};
    methods.forEach((method, index) => {
      DB.settings.cashOpening[method] = inputNumber(box, 'open-' + index);
    });
    saveDB();
    App.closeModal();
    toast('اتحفظت الأرصدة الافتتاحية');
    route();
  },

  // ---------- الأرباح ----------
  printProfit(month) {
    const stats = monthStats(month);

    const months = recentMonths(6);
    const rows = months.map((entry) => {
      const row = monthStats(entry);
      return '<tr><td>' + esc(entry) + '</td>' +
        '<td class="num">' + money(row.sales) + '</td>' +
        '<td class="num">' + money(row.cogs) + '</td>' +
        '<td class="num">' + money(row.gross) + '</td>' +
        '<td class="num">' + money(row.expenses) + '</td>' +
        '<td class="num">' + money(row.net) + '</td></tr>';
    }).join('');

    const body =
      '<div class="print-section">' +
        '<div class="print-section-title">الشهر</div>' +
        '<div class="print-lines">' +
          line('المبيعات', money(stats.sales)) +
          line('تكلفة البضاعة المباعة', money(stats.cogs)) +
          line('الربح الإجمالي', money(stats.gross)) +
          line('المصاريف', money(stats.expenses)) +
          line('صافي الربح', money(stats.net)) +
        '</div>' +
      '</div>' +
      '<div class="print-section">' +
        '<div class="print-section-title">آخر ٦ شهور</div>' +
        '<table class="print-table"><thead><tr><th>الشهر</th><th class="c-price">المبيعات</th>' +
        '<th class="c-price">التكلفة</th><th class="c-price">الربح الإجمالي</th><th class="c-price">المصاريف</th>' +
        '<th class="c-total">الصافي</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '</div>';

    openPrint(paper({
      docAr: 'تقرير أرباح',
      docEn: 'PROFIT REPORT',
      company: DB.settings.company,
      meta: [
        { label: 'الشهر', value: month },
        { label: 'الفواتير', value: String(stats.invoices.length) },
        { label: 'المبيعات', value: money(stats.sales) },
        { label: 'الصافي', value: money(stats.net) },
      ],
      body: body,
      footNote: 'اتطبع ' + nowText(),
      footerMark: 'GIANT',
    }));
  },

  // ---------- الإعدادات ----------
  saveSettings() {
    const root = document.getElementById('view');
    DB.settings.company = inputValue(root, 'company') || 'جاينت';
    DB.settings.phone = inputValue(root, 'phone');
    DB.settings.address = inputValue(root, 'address');
    DB.settings.currency = inputValue(root, 'currency') || 'ج.م';
    setCurrency(DB.settings.currency);
    saveDB();
    toast('اتحفظت الإعدادات');
    route();
  },

  backup() {
    const blob = new Blob([backupText()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = backupName();
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast('نزلت النسخة الاحتياطية');
  },

  shareBackup() {
    const text = backupText();
    const file = new File([text], backupName(), { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'نسخة احتياطية — ' + DB.settings.company }).catch(function () {});
    } else {
      App.backup();
    }
  },

  restore(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        restoreText(String(reader.result));
        toast('رجعت النسخة الاحتياطية');
        App.go('dashboard');
      } catch (error) {
        toast('الملف مش مقروء: ' + (error.message || error), 'bad');
      }
    };
    reader.readAsText(file);
  },

  clearAll() {
    openModal('مسح كل البيانات',
      notice('ده هيمسح كل الأصناف والعملاء والفواتير والتحصيلات من الجهاز ده. مفيش رجوع.', 'bad') +
      '<div class="field" style="margin-top:12px"><label>اكتب كلمة «امسح» للتأكيد</label>' +
      '<input type="text" name="confirmWord" value="" autocomplete="off"></div>',
      '<button class="btn" type="button" style="background:var(--bad);border-color:var(--bad)" onclick="App.confirmClear()">امسح</button>' +
      '<button class="btn ghost" type="button" onclick="App.closeModal()">إلغاء</button>');
  },

  confirmClear() {
    const box = document.getElementById('modal');
    if (inputValue(box, 'confirmWord') !== 'امسح') { toast('اكتب كلمة «امسح» بالظبط', 'bad'); return; }
    resetAll();
    App.closeModal();
    toast('اتمسحت كل البيانات');
    App.go('dashboard');
  },

  installApp() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(function () { deferredInstallPrompt = null; });
      return;
    }
    toast('افتح قايمة المتصفح واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»');
  },

  resetDemo() {
    resetDemo();
    toast('رجعت بيانات العرض');
    App.go('dashboard');
  },
};

window.App = App;

// ---------- تثبيت التطبيق والتحديثات ----------
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', function (event) {
  event.preventDefault();
  deferredInstallPrompt = event;
});

function showUpdateBar(worker) {
  const bar = document.getElementById('updateBar');
  if (!bar) return;
  bar.hidden = false;
  const button = bar.querySelector('button');
  button.onclick = function () {
    button.textContent = 'جاري التحديث…';
    worker.postMessage('skip-waiting');
  };
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;

  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (reloading) return;
    reloading = true;
    location.reload();
  });

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (registration) {
      registration.addEventListener('updatefound', function () {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', function () {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdateBar(worker);
        });
      });

      // كل ساعة بنسأل لو فيه نسخة جديدة
      setInterval(function () { registration.update().catch(function () {}); }, 60 * 60 * 1000);
    }).catch(function (error) {
      console.warn('service worker', error);
    });
  });
}

// ---------- التشغيل ----------
function boot() {
  bootDB();
  buildSidebar();
  buildBottomNav();
  buildSheet();

  window.addEventListener('hashchange', route);
  document.addEventListener('click', function (event) {
    const row = event.target.closest('[data-click]');
    if (row) {
      const parts = row.dataset.click.split(':');
      if (parts[0] === 'invoice') App.openInvoice(parts[1]);
      if (parts[0] === 'customer') App.go('customer', parts[1]);
      if (parts[0] === 'item') App.openItemMoves(parts[1]);
      if (parts[0] === 'purchase') App.openPurchaseDoc(parts[1]);
      if (parts[0] === 'supplier') App.go('supplier', parts[1]);
      return;
    }

    const nav = event.target.closest('[data-go]');
    if (nav) { App.go(nav.dataset.go); return; }

    const more = event.target.closest('[data-more]');
    if (more) { openSheet(); return; }

    if (event.target.id === 'sheet') closeSheet();

    const modal = document.getElementById('modal');
    if (modal && event.target === modal) App.closeModal();
  });

  route();
  registerServiceWorker();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
