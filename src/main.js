import './style.css';
import raw from './data/products.json';

// Highest price first (soaps with the same price keep their order in products.json)
const products = [...raw].sort((a, b) => b.price - a.price);

const PHONE = '917550136164';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rupee = (n) => '₹' + n.toLocaleString('en-IN');
const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
const byId = Object.fromEntries(products.map((p) => [p.id, p]));
const wa = (text = '') => `https://wa.me/${PHONE}${text ? '?text=' + encodeURIComponent(text) : ''}`;

/* ---------- cart state ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem('sns-cart')) || {}; } catch { cart = {}; }
cart = Object.fromEntries(Object.entries(cart).filter(([id, q]) => byId[id] && q > 0));
const save = () => { try { localStorage.setItem('sns-cart', JSON.stringify(cart)); } catch {} };
const lines = () => Object.entries(cart).map(([id, qty]) => ({ ...byId[id], qty }));
const subtotal = () => lines().reduce((s, l) => s + l.price * l.qty, 0);
const count = () => lines().reduce((s, l) => s + l.qty, 0);
const change = (id, d) => {
  cart[id] = Math.max(0, (cart[id] || 0) + d);
  if (!cart[id]) delete cart[id];
  save(); renderCart();
};

/* ---------- motion helpers ---------- */
function bump() {
  const c = $('#cart-count');
  c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
function fly(from) {
  if (reduce) { bump(); return; }
  const f = from.getBoundingClientRect(), t = $('#open-cart').getBoundingClientRect();
  const b = el('span', 'fly');
  b.style.left = f.left + f.width / 2 - 12 + 'px';
  b.style.top = f.top + f.height / 2 - 12 + 'px';
  document.body.append(b);
  const dx = t.left + t.width / 2 - (f.left + f.width / 2), dy = t.top + t.height / 2 - (f.top + f.height / 2);
  b.animate(
    [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 60}px) scale(1.2)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0.5 }],
    { duration: 700, easing: 'ease-in-out' }
  ).onfinish = () => { b.remove(); bump(); };
}
function burst(rect) {
  if (reduce) return;
  for (let k = 0; k < 8; k++) {
    const s = el('span', 'pop');
    const size = 10 + Math.random() * 26;
    s.style.cssText = `width:${size}px;height:${size}px;left:${rect.left + Math.random() * rect.width}px;top:${rect.top + rect.height / 2}px;--dx:${(Math.random() - 0.5) * 90}px;animation-delay:${k * 55}ms`;
    s.addEventListener('animationend', () => s.remove());
    document.body.append(s);
  }
}
const io = !reduce && 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 })
  : null;
function reveal(node, i) {
  if (!io) return;
  node.classList.add('rv');
  node.style.setProperty('--d', (i % 4) * 80 + 'ms');
  io.observe(node);
}

/* ---------- soap bar + cards ---------- */
function bar(p, cls = '') {
  const b = el('div', 'bar ' + cls);
  b.style.setProperty('--tint', p.tint);
  b.append(el('span', 'bar-mark', 'Soap n Shine'));
  return b;
}
function card(p) {
  const c = el('article', 'card');
  c.append(bar(p));
  const body = el('div', 'card-body');
  body.append(el('h3', '', p.name), el('p', 'group', p.group));
  const row = el('div', 'card-row');
  row.append(el('span', 'price', rupee(p.price)));
  const add = el('button', 'btn small', 'Add to cart');
  add.type = 'button';
  add.addEventListener('click', () => {
    change(p.id, 1);
    fly(add);
    add.textContent = 'Added';
    setTimeout(() => (add.textContent = 'Add to cart'), 900);
  });
  row.append(add);
  body.append(row);
  c.append(body);
  return c;
}
const groups = ['All', ...new Set(products.map((p) => p.group))];
let active = 'All';
function renderGrid() {
  const cards = products.filter((p) => active === 'All' || p.group === active).map(card);
  $('#grid').replaceChildren(...cards);
  cards.forEach(reveal);
}
function renderChips() {
  $('#chips').replaceChildren(...groups.map((g) => {
    const b = el('button', 'chip' + (g === active ? ' on' : ''), g);
    b.type = 'button';
    b.setAttribute('aria-pressed', g === active);
    b.addEventListener('click', () => { active = g; renderChips(); renderGrid(); });
    return b;
  }));
}
renderChips(); renderGrid();
$('#trending').replaceChildren(...products.filter((p) => p.featured).map(card));

/* ---------- marquee ---------- */
const fill = (sel, items) => $(sel).replaceChildren(...[...items, ...items].map((t) => el('span', 'mq-item', t)));
fill('#marquee', products.map((p) => `${p.name} ${rupee(p.price)}`));
fill('#marquee2', ['Handmade always', 'Small batch', 'Gift ready', 'Cleanse · Care · Glow', 'Made with love']);
document.querySelectorAll('.rv-block').forEach(reveal);
if (io) document.querySelectorAll('h2').forEach((h2) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { h2.classList.add('in'); o.disconnect(); } }, { threshold: 0.6 }); o.observe(h2); });
else document.querySelectorAll('h2').forEach((h2) => h2.classList.add('in'));

/* ---------- hero carousel ---------- */
const minPrice = Math.min(...products.map((p) => p.price));
const HAMPER_MSG = "Hi Soap N Shine! I'd like a customised gift hamper.\nOccasion: \nBudget: \nFavourite scents: ";
const slides = [
  { h: 'Cleanse.', t: 'Handmade organic soap, made in small batches. Real ingredients, no shortcuts.', cta: ['Shop soaps', '#soaps'], bg: '#3a1f2b', fg: '#f7dde0', bars: ['rose'], badge: true },
  { h: 'Care.', t: 'Coconut, neem, coffee and saffron. Scents your skin already knows.', cta: ['See trending', '#trending-h'], bg: '#efb4bd', fg: '#3a1f2b', bars: ['sandal-saffron', 'coffee-coco'] },
  { h: 'Glow.', t: `${products.length} scents, from ${rupee(minPrice)} a piece. Order in two taps on WhatsApp.`, cta: ['Browse all', '#soaps'], bg: '#fff8f9', fg: '#8e3b4e', bars: ['blueberry', 'green-apple'], badge: true },
  { h: 'Gift it.', t: 'Hampers for birthdays, weddings, housewarmings and return gifts, made to your budget.', cta: ['Customise a hamper', wa(HAMPER_MSG)], bg: '#b76e79', fg: '#fff8f9', bars: ['vanilla', 'lavender', 'jasmine'] },
];
const car = $('#carousel'), track = $('#track'), dots = $('#dots'), BADGE = 'HANDMADE • SMALL BATCH • ORGANIC • ';
slides.forEach((s, i) => {
  const sec = el('div', 'slide');
  sec.style.cssText = `--bg:${s.bg};--fg:${s.fg}`;
  sec.setAttribute('role', 'group'); sec.setAttribute('aria-roledescription', 'slide');
  sec.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
  const copy = el('div', 'slide-copy');
  const head = el(i === 0 ? 'h1' : 'h2', 'headline');
  head.setAttribute('aria-label', s.h);
  [...s.h].forEach((ch, k) => {
    const sp = el('span', 'ch', ch === ' ' ? '\u00a0' : ch);
    sp.style.setProperty('--i', k); sp.setAttribute('aria-hidden', 'true');
    head.append(sp);
  });
  const a = el('a', 'btn ghost', s.cta[0]); a.href = s.cta[1];
  if (s.cta[1].startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
  copy.append(head, el('p', 'reveal-line', s.t), a);
  const art = el('div', 'slide-art');
  art.setAttribute('aria-hidden', 'true');
  s.bars.forEach((id, k) => {
    const b = bar(byId[id], `art-bar n${s.bars.length}-${k}`);
    b.style.setProperty('--bd', k * 120 + 'ms');
    b.addEventListener('click', () => burst(b.getBoundingClientRect()));
    art.append(b);
  });
  if (s.badge) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('class', 'badge');
    svg.innerHTML = `<defs><path id="c${i}" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs><text><textPath href="#c${i}">${BADGE}</textPath></text>`;
    art.append(svg);
  }
  sec.append(copy, art);
  track.append(sec);
  const d = el('button', 'dot'); d.type = 'button'; d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
  d.addEventListener('click', () => go(i, true));
  dots.append(d);
});
const bub = $('#bubbles');
if (!reduce) {
  for (let i = 0; i < 14; i++) {
    const s = el('span'), size = 12 + Math.random() * 38;
    s.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;--t:${9 + Math.random() * 9}s;--dl:${-Math.random() * 14}s;--dx:${(Math.random() - 0.5) * 120}px`;
    bub.append(s);
  }
}
let cur = 0, timer;
function go(i, user) {
  cur = (i + slides.length) % slides.length;
  track.style.transform = `translateX(-${cur * 100}%)`;
  car.style.setProperty('--cfg', slides[cur].fg);
  [...track.children].forEach((s, k) => { s.inert = k !== cur; s.classList.toggle('on', k === cur); s.setAttribute('aria-hidden', k !== cur); });
  [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === cur));
  if (user) restart();
}
function restart() { clearInterval(timer); if (!reduce) timer = setInterval(() => go(cur + 1), 6500); }
$('#next').addEventListener('click', () => go(cur + 1, true));
car.addEventListener('mouseenter', () => clearInterval(timer));
car.addEventListener('mouseleave', restart);
car.addEventListener('focusin', () => clearInterval(timer));
car.addEventListener('focusout', restart);
let x0 = null;
car.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
car.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), true); x0 = null; });
go(0); restart();

/* ---------- header ---------- */
const bar0 = $('#top-bar');
addEventListener('scroll', () => bar0.classList.toggle('scrolled', scrollY > 8), { passive: true });
const menu = $('#menu'), nav = $('#nav');
menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
nav.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); });

/* ---------- cart UI ---------- */
const dlg = $('#cart');
function renderCart() {
  $('#cart-count').textContent = count();
  $('#subtotal').textContent = rupee(subtotal());
  const box = $('#cart-items');
  if (!count()) { box.replaceChildren(el('p', 'empty', 'Your cart is empty. Add a soap to start your order.')); return; }
  box.replaceChildren(...lines().map((l) => {
    const r = el('div', 'line');
    const info = el('div');
    info.append(el('strong', '', l.name), el('span', 'muted', ` ${rupee(l.price)} each`));
    const qty = el('div', 'qty');
    const minus = el('button', 'icon-btn', '−'); minus.type = 'button'; minus.setAttribute('aria-label', 'Remove one ' + l.name);
    const plus = el('button', 'icon-btn', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'Add one ' + l.name);
    minus.addEventListener('click', () => change(l.id, -1));
    plus.addEventListener('click', () => change(l.id, 1));
    qty.append(minus, el('span', '', String(l.qty)), plus);
    r.append(info, qty, el('span', 'line-total', rupee(l.price * l.qty)));
    return r;
  }));
}
renderCart();
$('#open-cart').addEventListener('click', () => dlg.showModal());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

/* ---------- WhatsApp ---------- */
$('#contact-wa').href = wa();
$('#hamper-wa').href = wa(HAMPER_MSG);
$('#order-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target), err = $('#form-error');
  const phone = String(f.get('phone')).replace(/\D/g, '');
  if (!count()) { err.textContent = 'Add at least one soap to your cart.'; return; }
  if (!f.get('name').trim()) { err.textContent = 'Enter your name.'; return; }
  if (phone.length < 10) { err.textContent = 'Enter a 10-digit phone number.'; return; }
  if (!f.get('address').trim()) { err.textContent = 'Enter your delivery address.'; return; }
  err.textContent = '';
  const msg = [
    "Hi Soap N Shine! I'd like to order:",
    ...lines().map((l) => `• ${l.name} × ${l.qty} = ${rupee(l.price * l.qty)}`),
    '',
    `Subtotal: ${rupee(subtotal())} (excl. delivery)`,
    `Payment: ${f.get('pay')}`,
    '',
    `Name: ${f.get('name').trim()}`,
    `Phone: ${phone}`,
    `Address: ${f.get('address').trim()}`,
    f.get('notes').trim() ? `Notes: ${f.get('notes').trim()}` : '',
  ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
  window.open(wa(msg), '_blank', 'noopener');
});