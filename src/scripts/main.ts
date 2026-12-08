// Kromly — site interactions. Vanilla TS, no dependencies.
type Lead = { mode: 'cf7' | 'json'; endpoint: string; cf7: { id: number; nameField: string; phoneField: string } };

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const body = document.body;
const I18N = JSON.parse(body.dataset.i18n || '{}');
const LEAD: Lead = JSON.parse(body.dataset.lead || '{}');
const AN = JSON.parse(body.dataset.analytics || '{}');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Analytics (deferred, preserves original GTM + Meta Pixel) ---------------- */
declare global { interface Window { dataLayer: unknown[]; fbq?: (...a: unknown[]) => void; _fbq?: unknown } }
window.dataLayer = window.dataLayer || [];
function track(event: string, data: Record<string, unknown> = {}) {
  window.dataLayer.push({ event, ...data });
  if (event === 'lead_submit' && window.fbq) window.fbq('track', 'Lead');
  if (event === 'contact_click' && window.fbq) window.fbq('track', 'Contact');
}
let analyticsLoaded = false;
function loadAnalytics() {
  if (analyticsLoaded || !/(^|\.)kromly\.com\.ua$/.test(location.hostname)) return;
  analyticsLoaded = true;
  if (AN.gtm) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${AN.gtm}`;
    document.head.appendChild(s);
  }
  if (AN.fbPixel && !window.fbq) {
    const n: any = function (...args: unknown[]) { n.callMethod ? n.callMethod(...args) : n.queue.push(args); };
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    window.fbq = n; window._fbq = n;
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    window.fbq('init', AN.fbPixel); window.fbq('track', 'PageView');
  }
}
['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, loadAnalytics, { once: true, passive: true }));
setTimeout(loadAnalytics, 3500);

document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLElement>('[data-track]');
  if (a) track('contact_click', { method: a.dataset.track });
});

/* ---------------- Header ---------------- */
const header = $('[data-header]');
const overlay = header?.classList.contains('is-over');
const mbar = $('[data-mbar]');
function onScroll() {
  const y = scrollY;
  if (header) header.classList.toggle('is-scrolled', y > 24 || !overlay);
  if (mbar) mbar.classList.toggle('is-visible', y > 420);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Dropdown (keyboard/touch)
$$('[data-dropdown]').forEach((item) => {
  const btn = $('button', item)!;
  btn.addEventListener('click', () => {
    const open = !item.classList.contains('is-open');
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  });
  item.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Escape') { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!item.contains(e.target as Node)) { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
});

/* ---------------- Focus trap helper ---------------- */
let lastFocus: HTMLElement | null = null;
function trap(container: HTMLElement, e: KeyboardEvent) {
  if (e.key !== 'Tab') return;
  const f = $$<HTMLElement>('a[href],button:not([disabled]),input:not([type=hidden]):not([tabindex="-1"]),textarea,select,[tabindex]:not([tabindex="-1"])', container).filter((el) => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
function lock(on: boolean) { body.classList.toggle('is-locked', on); }

/* ---------------- Mobile menu ---------------- */
const mnav = $('[data-mnav]');
const burger = $('[data-burger]');
function openMenu(open: boolean) {
  if (!mnav) return;
  if (open) {
    lastFocus = document.activeElement as HTMLElement;
    mnav.hidden = false;
    requestAnimationFrame(() => mnav.classList.add('is-open'));
    lock(true);
    burger?.setAttribute('aria-expanded', 'true');
    setTimeout(() => $<HTMLElement>('[data-mnav-close]', mnav)?.focus(), 50);
  } else {
    mnav.classList.remove('is-open');
    lock(false);
    burger?.setAttribute('aria-expanded', 'false');
    setTimeout(() => { mnav.hidden = true; }, 300);
    lastFocus?.focus();
  }
}
burger?.addEventListener('click', () => openMenu(true));
$('[data-mnav-close]')?.addEventListener('click', () => openMenu(false));
mnav?.addEventListener('keydown', (e) => { if (e.key === 'Escape') openMenu(false); trap(mnav, e); });
mnav?.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) openMenu(false); });

/* ---------------- Lead modal ---------------- */
const modal = $('[data-modal]');
function openModal(source = 'button', title?: string) {
  if (!modal) return;
  if (mnav?.classList.contains('is-open')) openMenu(false);
  lastFocus = document.activeElement as HTMLElement;
  const form = $<HTMLFormElement>('[data-lead-form]', modal);
  if (form) form.dataset.source = 'modal:' + source;
  const tEl = $('[data-modal-title]', modal);
  if (tEl) { tEl.dataset.default ??= tEl.textContent || ''; tEl.textContent = title || tEl.dataset.default; }
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('is-open'));
  lock(true);
  setTimeout(() => $<HTMLInputElement>('input[name=name]', modal)?.focus(), 80);
  track('lead_open', { source });
}
function closeModal() {
  if (!modal) return;
  modal.classList.remove('is-open');
  lock(false);
  setTimeout(() => { modal.hidden = true; }, 350);
  lastFocus?.focus();
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-open-lead]');
  if (b) { e.preventDefault(); openModal(b.dataset.openLead, b.dataset.leadTitle); }
});
$$('[data-modal-close]').forEach((b) => b.addEventListener('click', closeModal));
modal?.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); trap($('.modal__box', modal)!, e); });

/* ---------------- Floating contacts ---------------- */
const fab = $('[data-fab]');
$('[data-fab-toggle]')?.addEventListener('click', (e) => {
  const open = !fab!.classList.contains('is-open');
  fab!.classList.toggle('is-open', open);
  (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', (e) => { if (fab && !fab.contains(e.target as Node)) { fab.classList.remove('is-open'); $('[data-fab-toggle]')?.setAttribute('aria-expanded', 'false'); } });

/* ---------------- Reveal on scroll ---------------- */
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach((el) => io.observe(el));
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
}

/* ---------------- Hero video ---------------- */
const video = $<HTMLVideoElement>('[data-hero-video]');
if (video) {
  const conn = (navigator as any).connection;
  const save = conn && (conn.saveData || /2g/.test(conn.effectiveType || ''));
  if (!reduced && !save) {
    const src = video.dataset.src!;
    video.src = src;
    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
    video.play().catch(() => {});
  }
}

/* ---------------- Phone input mask (UA-friendly, permissive) ---------------- */
function formatPhone(v: string) {
  let d = v.replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0')) d = '38' + d;
  if (d.startsWith('380380')) d = d.slice(3);      // pasted full number after "+380 " prefix
  if (d.startsWith('38038')) d = d.slice(3);       // pasted "+38 0..." after prefix
  if (d.startsWith('3800')) d = '380' + d.slice(4); // typed "0XX…" after prefix
  if (d.startsWith('380')) {
    d = d.slice(0, 12);
    const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
    return '+' + p.join(' ');
  }
  return '+' + d.slice(0, 15);
}
function phoneOk(v: string) {
  const d = v.replace(/\D/g, '');
  return d.startsWith('380') ? d.length === 12 : d.length >= 10 && d.length <= 15;
}
$$<HTMLInputElement>('[data-phone]').forEach((inp) => {
  inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+380 '; });
  inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '') === '380') inp.value = ''; });
  inp.addEventListener('paste', (e) => {
    const txt = e.clipboardData?.getData('text') || '';
    if (txt.replace(/\D/g, '').length >= 9) { e.preventDefault(); inp.value = formatPhone(txt); inp.dispatchEvent(new Event('input')); }
  });
  inp.addEventListener('input', () => {
    const atEnd = inp.selectionStart === inp.value.length;
    inp.value = formatPhone(inp.value);
    if (atEnd) inp.setSelectionRange(inp.value.length, inp.value.length);
    inp.closest('.field')?.classList.remove('is-invalid');
  });
});
$$<HTMLInputElement>('input[name=name]').forEach((i) => i.addEventListener('input', () => i.closest('.field')?.classList.remove('is-invalid')));

/* ---------------- Lead submission ---------------- */
function validate(form: HTMLFormElement) {
  let ok = true;
  const name = $<HTMLInputElement>('input[name=name]', form)!;
  const phone = $<HTMLInputElement>('input[name=phone]', form)!;
  const nOk = name.value.trim().length >= 2;
  const pOk = phoneOk(phone.value);
  name.closest('.field')!.classList.toggle('is-invalid', !nOk);
  phone.closest('.field')!.classList.toggle('is-invalid', !pOk);
  name.setAttribute('aria-invalid', String(!nOk));
  phone.setAttribute('aria-invalid', String(!pOk));
  if (!nOk) { name.focus(); ok = false; } else if (!pOk) { phone.focus(); ok = false; }
  return ok;
}
function collect(form: HTMLFormElement) {
  const fd = new FormData(form);
  const items = fd.getAll('items').map(String);
  const data: Record<string, string> = {
    name: String(fd.get('name') || '').trim(),
    phone: String(fd.get('phone') || '').trim(),
    message: String(fd.get('message') || '').trim(),
    object: String(fd.get('object') || ''),
    items: items.join(', '),
    design: String(fd.get('design') || ''),
    via: String(fd.get('via') || ''),
    source: form.dataset.source || '',
    page: location.pathname,
    lang: body.dataset.lang || 'uk',
  };
  return data;
}
async function send(data: Record<string, string>) {
  if (LEAD.mode === 'cf7') {
    // CF7 form #761 has only "name" and "phone" fields → pack the brief into the name field so nothing is lost.
    const extra = [data.object, data.items, data.design, data.via && `зв'язок: ${data.via}`, data.message, `сторінка: ${data.page}`]
      .filter(Boolean).join(' | ');
    const fd = new FormData();
    fd.append('_wpcf7', String(LEAD.cf7.id));
    fd.append('_wpcf7_version', '5.8.7');
    fd.append('_wpcf7_locale', 'uk');
    fd.append('_wpcf7_unit_tag', `wpcf7-f${LEAD.cf7.id}-o1`);
    fd.append('_wpcf7_container_post', '0');
    fd.append(LEAD.cf7.nameField, extra ? `${data.name} — ${extra}` : data.name);
    fd.append(LEAD.cf7.phoneField, data.phone.replace(/\s/g, ''));
    const r = await fetch(LEAD.endpoint, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.status !== 'mail_sent') throw new Error(j.message || 'send failed');
    return;
  }
  const r = await fetch(LEAD.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  if (!r.ok) throw new Error('send failed');
}
function show(wrap: HTMLElement, state: 'form' | 'ok' | 'fail') {
  const form = $<HTMLFormElement>('[data-lead-form]', wrap)!;
  const ok = $('[data-ok]', wrap)!, fail = $('[data-fail]', wrap)!;
  form.hidden = state !== 'form'; ok.hidden = state !== 'ok'; fail.hidden = state !== 'fail';
  if (state !== 'form') (state === 'ok' ? ok : fail).focus();
}
$$<HTMLFormElement>('[data-lead-form]').forEach((form) => {
  const wrap = form.closest<HTMLElement>('[data-lead-wrap]')!;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    const hp = $<HTMLInputElement>('input[name=website]', form);
    if (hp && hp.value) { show(wrap, 'ok'); return; }
    const btn = $<HTMLButtonElement>('button[type=submit]:not([hidden])', form) || $<HTMLButtonElement>('button[type=submit]', form)!;
    const label = btn.innerHTML;
    btn.classList.add('is-loading'); btn.disabled = true;
    btn.firstChild && (btn.firstChild.textContent = btn.dataset.sending || I18N.form?.sending || '…');
    const data = collect(form);
    try {
      await send(data);
      show(wrap, 'ok');
      track('lead_submit', { form_source: data.source, object: data.object });
      form.reset();
    } catch {
      show(wrap, 'fail');
      track('lead_error', { form_source: data.source });
    } finally {
      btn.classList.remove('is-loading'); btn.disabled = false; btn.innerHTML = label;
    }
  });
  $$('[data-again]', wrap).forEach((b) => b.addEventListener('click', () => {
    show(wrap, 'form');
    if (form.matches('[data-quiz-form]')) quizGo(form, 4);
    $<HTMLInputElement>('input[name=name]', form)?.focus();
  }));
});

/* ---------------- Quiz ---------------- */
function quizGo(form: HTMLFormElement, n: number) {
  const steps = $$<HTMLFieldSetElement>('[data-step]', form);
  const total = steps.length;
  steps.forEach((s) => (s.hidden = Number(s.dataset.step) !== n));
  form.dataset.cur = String(n);
  $('[data-quiz-n]', form)!.textContent = String(n);
  const pct = Math.round((n / total) * 100);
  $('[data-quiz-pct]', form)!.textContent = pct + '%';
  ($('[data-quiz-bar]', form) as HTMLElement).style.width = pct + '%';
  $('[data-quiz-back]', form)!.hidden = n === 1;
  $('[data-quiz-next]', form)!.hidden = n === total;
  $('[data-quiz-submit]', form)!.hidden = n !== total;
  if (n === total) {
    const d = collect(form);
    const sum = $('[data-quiz-summary]', form)!;
    sum.innerHTML = '';
    [d.object, ...d.items.split(', '), d.design].filter(Boolean).forEach((v) => {
      const s = document.createElement('span'); s.textContent = v; sum.appendChild(s);
    });
  }
}
$$<HTMLFormElement>('[data-quiz-form]').forEach((form) => {
  quizGo(form, 1);
  const cur = () => Number(form.dataset.cur || 1);
  const focusStep = () => $<HTMLInputElement>(`[data-step="${cur()}"] input`, form)?.focus({ preventScroll: true });
  $('[data-quiz-next]', form)!.addEventListener('click', () => { quizGo(form, cur() + 1); focusStep(); track('quiz_step', { step: cur() }); });
  $('[data-quiz-back]', form)!.addEventListener('click', () => { quizGo(form, cur() - 1); focusStep(); });
  // Auto-advance on single-choice answers
  $$<HTMLInputElement>('input[type=radio][name=object], input[type=radio][name=design]', form).forEach((r) =>
    r.addEventListener('change', () => setTimeout(() => { quizGo(form, cur() + 1); focusStep(); track('quiz_step', { step: cur() }); }, 260)),
  );
});
// Pre-select quiz object from direction buttons: <a data-quiz-preset="1" href="#quiz">
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLElement>('[data-quiz-preset]');
  if (!a) return;
  const form = $<HTMLFormElement>('[data-quiz-form]');
  if (!form) return;
  const r = $$<HTMLInputElement>('input[name=object]', form)[Number(a.dataset.quizPreset)];
  if (r) { r.checked = true; quizGo(form, 2); }
});

/* ---------------- Portfolio filter ---------------- */
$$('[data-filter-group]').forEach((g) => {
  const grid = $(g.dataset.filterGroup!)!;
  $$<HTMLButtonElement>('button[data-filter]', g).forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter!;
    $$('button[data-filter]', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$<HTMLElement>('[data-cat]', grid).forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
    const url = new URL(location.href); f === 'all' ? url.searchParams.delete('c') : url.searchParams.set('c', f);
    history.replaceState(null, '', url);
  }));
  const pre = new URL(location.href).searchParams.get('c');
  if (pre) $<HTMLButtonElement>(`button[data-filter="${CSS.escape(pre)}"]`, g)?.click();
});

/* ---------------- "Read more" SEO text ---------------- */
$$('[data-more]').forEach((box) => {
  const btn = $<HTMLButtonElement>('[data-more-toggle]', box)!;
  btn.addEventListener('click', () => {
    const open = !box.classList.contains('is-open');
    box.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('span')!.textContent = open ? btn.dataset.lLess! : btn.dataset.lMore!;
  });
});

/* ---------------- Lazy map ---------------- */
$$<HTMLElement>('[data-map]').forEach((m) => {
  const load = () => {
    if (m.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = m.dataset.map!; f.loading = 'lazy'; f.title = m.dataset.title || 'Map';
    f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
    m.appendChild(f);
    m.querySelector('.map__pin')?.remove();
  };
  m.querySelector('button')?.addEventListener('click', load);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { setTimeout(load, 600); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(m);
  }
});

/* ---------------- Lightbox ---------------- */
const galleries = $$('[data-gallery]');
if (galleries.length) {
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Gallery');
  const ico = (p: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  lb.innerHTML = `
    <div class="lb__top"><span data-lb-count></span><button type="button" data-lb-close aria-label="${I18N.lb?.close || 'Close'}">${ico('<path d="M18 6L6 18M6 6l12 12"/>')}</button></div>
    <div class="lb__stage"><img alt="" data-lb-img /><button class="lb__prev" type="button" data-lb-prev aria-label="${I18N.lb?.prev || 'Prev'}">${ico('<path d="M15 18l-6-6 6-6"/>')}</button><button class="lb__next" type="button" data-lb-next aria-label="${I18N.lb?.next || 'Next'}">${ico('<path d="M9 6l6 6-6 6"/>')}</button></div>
    <div class="lb__bottom"></div>`;
  body.appendChild(lb);
  const img = $<HTMLImageElement>('[data-lb-img]', lb)!;
  let items: HTMLAnchorElement[] = [];
  let i = 0;
  const showI = (n: number) => {
    i = (n + items.length) % items.length;
    const a = items[i];
    img.classList.add('is-loading');
    img.onload = () => img.classList.remove('is-loading');
    img.src = a.href; img.alt = a.querySelector('img')?.alt || '';
    $('[data-lb-count]', lb)!.textContent = `${i + 1} / ${items.length}`;
    const pre = new Image(); pre.src = items[(i + 1) % items.length].href;
  };
  const open = (g: HTMLElement, a: HTMLAnchorElement) => {
    items = $$<HTMLAnchorElement>('a[data-lb]', g);
    lastFocus = document.activeElement as HTMLElement;
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add('is-open'));
    lock(true); showI(items.indexOf(a));
    document.addEventListener('keydown', onKey);
    setTimeout(() => $<HTMLElement>('[data-lb-close]', lb)!.focus(), 60);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') showI(i - 1);
    else if (e.key === 'ArrowRight') showI(i + 1);
    else trap(lb, e);
  };
  const close = () => { document.removeEventListener('keydown', onKey); lb.classList.remove('is-open'); lock(false); setTimeout(() => (lb.hidden = true), 300); lastFocus?.focus(); };
  galleries.forEach((g) => g.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-lb]');
    if (a) { e.preventDefault(); open(g, a); }
  }));
  $$('[data-open-gallery]').forEach((b) => b.addEventListener('click', () => {
    const g = $<HTMLElement>(b.dataset.openGallery!)!; const first = $<HTMLAnchorElement>('a[data-lb]', g); if (first) open(g, first);
  }));
  $('[data-lb-close]', lb)!.addEventListener('click', close);
  $('[data-lb-prev]', lb)!.addEventListener('click', () => showI(i - 1));
  $('[data-lb-next]', lb)!.addEventListener('click', () => showI(i + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb || (e.target as Element).classList.contains('lb__stage')) close(); });
  let sx = 0;
  lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) showI(i + (dx < 0 ? 1 : -1)); });
}

export {};
