(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (a, b) => (en ? b : a);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const catalog = JSON.parse($('#catalog').textContent);
  const find = id => catalog.find(p => p.id === id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };

  /* Datos corporativos: contacto-config.js */
  const raw = window.JETFAR || {};
  const email = /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(raw.correo || '') ? raw.correo : '';
  const phone = /^\d{9,15}$/.test(raw.whatsapp || '') ? raw.whatsapp : '';
  $$('[data-config]').forEach(n => { const v = raw[n.dataset.config]; if (v) { n.textContent = v; n.classList.remove('pending'); } });

  /* Variantes de color, solo para revisión: ?tema=cielo, ?tema=verde, ?tema=turquesa */
  try {
    const q = new URLSearchParams(location.search).get('tema');
    if (['turquesa', 'cielo', 'verde'].includes(q)) sessionStorage.setItem('jetfar_tema', q);
    document.documentElement.dataset.tema = sessionStorage.getItem('jetfar_tema') || 'turquesa';
  } catch {}

  /* Menú */
  const menu = $('.menu'), nav = $('#nav');
  const toggle = open => { menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); };
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); } });

  /* Lista: solo productos, y solo mientras la pestaña está abierta */
  const KEY = 'jetfar_items_v1';
  let items = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    if (Array.isArray(saved)) items = saved.filter(i => i && (i.id === 'otro' || find(i.id)) && Array.isArray(i.spec)).map(i => ({ id: i.id, name: String(i.name || ''), qty: String(i.qty || 1), unit: Number(i.unit) || 0, spec: i.spec.map(String) }));
  } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(items)); } catch {} count(); };
  const count = () => {
    $$('[data-count]').forEach(n => { n.textContent = items.length; });
    $$('[data-add]').forEach(b => { const on = items.some(i => i.id === b.dataset.add); b.classList.toggle('on', on); b.textContent = on ? t('Agregado', 'Added') : t('Agregar', 'Add'); if (find(b.dataset.add)) b.setAttribute('aria-label', b.textContent + ': ' + find(b.dataset.add).name); });
  };
  const add = id => { const p = find(id); items.push({ id, name: '', qty: '1', unit: 0, spec: p ? [...(p.fill || p.spec.map(() => ''))] : [''] }); save(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    if (items.some(i => i.id === b.dataset.add)) location.href = $('.cart').href; else add(b.dataset.add);
    $$('.add.on').forEach(x => { x.title = t('Ver mi requerimiento', 'View my request'); });
  });
  count();
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  /* Sala interactiva */
  const spots = $$('[data-spot]');
  spots.forEach(g => {
    const choose = () => {
      const p = find(g.dataset.spot);
      spots.forEach(s => s.setAttribute('aria-pressed', String(s === g)));
      $('[data-pick-name]').textContent = p.name;
      $('[data-pick-text]').textContent = t('Define: ', 'Define: ') + p.spec.join(', ').toLowerCase() + '.';
      $('[data-pick-add]').dataset.add = p.id; count();
    };
    g.addEventListener('click', choose);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
  });

  /* Catálogo */
  const search = $('#search');
  if (search) {
    const cards = $$('[data-family]'), filters = $$('[data-filter]');
    const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let family = filters.some(b => b.dataset.filter && '#' + b.dataset.filter === location.hash) ? location.hash.slice(1) : '';
    const areaBox = $('#areas'), areaButtons = $$('[data-area]'); let area = '';
    const apply = () => {
      if (family !== 'equipos') area = '';
      areaBox.hidden = family !== 'equipos';
      areaButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.area === area)));
      const words = plain(search.value).split(/\s+/).filter(Boolean); let seen = 0;
      cards.forEach(c => { const p = find(c.id.slice(2)); const text = plain(c.textContent + ' ' + p.family); const ok = (!family || c.dataset.family === family) && (!area || c.dataset.group === area) && words.every(w => text.includes(w)); c.hidden = !ok; if (ok) seen++; });
      $('#codigos').hidden = $$('#codigos tr[data-family]').every(r => r.hidden);
      filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === family)));
      $('#none').hidden = seen > 0;
      $('#found').textContent = seen + ' ' + t('productos', 'products');
    };
    search.addEventListener('input', () => { if (search.value) family = ''; apply(); });
    filters.forEach(b => b.addEventListener('click', () => { family = b.dataset.filter; search.value = ''; history.replaceState(null, '', family ? '#' + family : location.pathname); apply(); }));
    areaButtons.forEach(b => b.addEventListener('click', () => { area = b.dataset.area; apply(); }));
    addEventListener('hashchange', () => { const h = location.hash.slice(1); if (filters.some(b => b.dataset.filter === h)) { family = h; apply(); } });
    apply();
  }

  /* Documentos */
  const paper = $('#paper'), form = $('#request') || $('#offer');
  if (!form) return;
  const status = $('#status');
  const val = id => $('#' + id).value.trim();
  const blank = t('Por definir', 'To be defined');
  const today = new Intl.DateTimeFormat(en ? 'en-GB' : 'es-PE', { dateStyle: 'long' }).format(new Date());
  const unitOf = i => +i.qty === 1 ? [t('unidad', 'unit'), t('caja', 'box'), t('set', 'set')][i.unit] : units[i.unit];
  const units = [t('unidades', 'units'), t('cajas', 'boxes'), t('sets', 'sets')];
  const qtyOk = q => /^\d{1,6}$/.test(q) && +q >= 1 && +q <= 100000;
  const head = title => el('header', {}, el('div', {}, el('strong', { textContent: title }), el('span', { textContent: 'Jet Farm, JETFAR E.I.R.L.' })), el('time', { textContent: today }));
  const table = rows => el('dl', {}, ...rows.map(([k, v]) => el('div', { className: v ? '' : 'todo' }, el('dt', { textContent: k }), el('dd', { textContent: v || blank }))));
  const lines = rows => rows.map(([k, v]) => k + ': ' + (v || blank)).join('\n');
  let text = () => '', render = () => {}, ready = () => '';

  if (form.id === 'request') {
    const list = $('#items');
    const nameOf = i => i.id === 'otro' ? i.name.trim() || t('Otro producto', 'Other product') : find(i.id).name;
    const specOf = i => i.id === 'otro' ? [t('Especificaciones', 'Specifications')] : find(i.id).spec;
    const org = () => [[t('Establecimiento', 'Facility'), val('org')], ['RUC', val('ruc')], [t('Área', 'Department'), val('area')], [t('Ciudad de entrega', 'Delivery city'), val('city')], [t('Plazo esperado', 'Expected lead time'), val('when')], [t('Instalación y capacitación', 'Installation and training'), val('service')]];
    const input = (label, value, on, props = {}) => { const n = el('input', { value, maxLength: 120, ...props }); n.addEventListener('input', () => { on(n.value); save(); render(); }); return el('label', { className: 'f' }, el('span', { textContent: label }), n); };
    const drawItems = () => {
      list.replaceChildren(...items.map((i, k) => {
        const unit = el('select', {}, ...units.map((u, x) => el('option', { value: x, textContent: u, selected: x === i.unit })));
        unit.addEventListener('change', () => { i.unit = +unit.value; save(); render(); });
        const del = el('button', { type: 'button', className: 'remove', textContent: t('Quitar', 'Remove') });
        del.setAttribute('aria-label', t('Quitar', 'Remove') + ' ' + nameOf(i));
        del.addEventListener('click', () => { items.splice(k, 1); save(); drawItems(); render(); $('#pick').focus(); });
        const qty = input(t('Cantidad', 'Quantity'), i.qty, v => { i.qty = v; qty.classList.toggle('bad', !qtyOk(v)); }, { type: 'number', min: 1, max: 100000, required: true });
        qty.classList.toggle('bad', !qtyOk(i.qty));
        return el('fieldset', { className: 'item' }, el('legend', { textContent: i.id === 'otro' ? t('Otro producto', 'Other product') : nameOf(i) }), del,
          i.id === 'otro' ? input(t('Nombre del producto', 'Product name'), i.name, v => { i.name = v; }) : null,
          el('div', { className: 'fields three' }, qty, el('label', { className: 'f' }, el('span', { textContent: t('Unidad', 'Unit') }), unit)),
          el('div', { className: 'fields' }, ...specOf(i).map((s, x) => input(s, i.spec[x] || '', v => { i.spec[x] = v; }))));
      }));
      $('#empty').hidden = items.length > 0;
    };
    render = () => {
      paper.replaceChildren(...[head(t('Requerimiento de cotización', 'Request for quotation')),
        items.length ? el('ol', { className: 'lines' }, ...items.map(i => el('li', {}, el('div', { className: 'line' }, el('strong', { textContent: nameOf(i) }), el('b', { textContent: qtyOk(i.qty) ? Number(i.qty).toLocaleString('es-PE') + ' ' + unitOf(i) : t('Revisar cantidad', 'Check quantity') })), table(specOf(i).map((s, x) => [s, (i.spec[x] || '').trim()]))))) : el('p', { className: 'paper-empty', textContent: t('Aquí aparecerán los productos que agregues.', 'The products you add will appear here.') }),
        el('h3', { textContent: t('Establecimiento', 'Facility') }), table(org()),
        val('notes') ? el('p', { className: 'notes', textContent: val('notes') }) : null,
        el('footer', { textContent: t('Solicitamos indicar precio total, impuestos, moneda, vigencia, plazo de entrega, garantía, condiciones de devolución y número de registro sanitario cuando corresponda. Este documento no es una orden de compra.', 'Please state total price, taxes, currency, validity, lead time, warranty, return conditions and health registration number where applicable. This document is not a purchase order.') })].filter(Boolean));
    };
    ready = () => {
      if (!items.length) return t('Agrega al menos un producto.', 'Add at least one product.');
      if (items.some(i => !qtyOk(i.qty))) return t('Revisa las cantidades: deben ser números enteros entre 1 y 100 000.', 'Check quantities: they must be whole numbers between 1 and 100,000.');
      if (items.some(i => i.id === 'otro' && !i.name.trim())) return t('Escribe el nombre del otro producto.', 'Enter the name of the other product.');
      if (!val('org')) return t('Escribe el nombre del establecimiento.', 'Enter the facility name.');
      if (val('ruc') && !/^\d{11}$/.test(val('ruc'))) return t('El RUC debe tener 11 dígitos.', 'The RUC must have 11 digits.');
      return '';
    };
    text = () => t('REQUERIMIENTO DE COTIZACIÓN', 'REQUEST FOR QUOTATION') + '\n' + today + '\n\n' + items.map((i, k) => (k + 1) + '. ' + nameOf(i) + ' (' + i.qty + ' ' + unitOf(i) + ')\n' + lines(specOf(i).map((s, x) => ['   ' + s, (i.spec[x] || '').trim()]))).join('\n\n') + '\n\n' + lines(org()) + (val('notes') ? '\n\n' + val('notes') : '');
    $('#pick-add').addEventListener('click', () => { add($('#pick').value); drawItems(); render(); $('fieldset:last-child input', list).focus(); });
    $('[data-csv]').addEventListener('click', () => {
      if (!check()) return;
      const cell = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      const rows = [[t('Producto', 'Product'), t('Cantidad', 'Quantity'), t('Unidad', 'Unit'), t('Especificaciones', 'Specifications'), ...org().map(o => o[0]), t('Observaciones', 'Notes')],
        ...items.map(i => [nameOf(i), i.qty, unitOf(i), specOf(i).map((s, x) => s + ': ' + ((i.spec[x] || '').trim() || blank)).join(' | '), ...org().map(o => o[1] || blank), val('notes')])];
      const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      el('a', { href: url, download: t('requerimiento-jet-farm.csv', 'jet-farm-request.csv') }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      status.textContent = t('CSV descargado.', 'CSV downloaded.');
    });
    drawItems();
  } else {
    const device = [t('Ficha técnica del fabricante', 'Manufacturer’s data sheet'), t('Certificado de libre comercialización', 'Certificate of free sale'), t('Certificado ISO 13485 o de buenas prácticas de manufactura', 'ISO 13485 or good manufacturing practice certificate'), t('Manual de uso en español', 'User manual in Spanish'), t('Carta de autorización del fabricante', 'Manufacturer’s authorisation letter'), t('Registro sanitario peruano, si ya existe', 'Peruvian health registration, if one exists'), t('Plan de repuestos y servicio técnico', 'Spare parts and technical service plan')];
    const pharma = [t('Ficha técnica del producto', 'Product data sheet'), t('Certificado de producto farmacéutico o de libre comercialización', 'Certificate of pharmaceutical product or free sale'), t('Certificado de buenas prácticas de manufactura', 'Good manufacturing practice certificate'), t('Certificado de análisis por lote', 'Certificate of analysis by batch'), t('Estudios de estabilidad', 'Stability studies'), t('Condiciones de almacenamiento y transporte', 'Storage and transport conditions'), t('Registro sanitario peruano, si ya existe', 'Peruvian health registration, if one exists')];
    const have = new Set();
    const docs = () => ['medicamentos', 'vacunas'].includes($('#family').value) ? pharma : device;
    const drawDocs = () => $('#docs').replaceChildren(...docs().map(d => { const c = el('input', { type: 'checkbox', checked: have.has(d) }); c.addEventListener('change', () => { c.checked ? have.add(d) : have.delete(d); render(); }); return el('label', {}, c, el('span', { textContent: d })); }));
    const supplier = () => [[t('Empresa', 'Company'), val('company')], [t('Tipo', 'Type'), val('role')], [t('País', 'Country'), val('country')], [t('Contacto', 'Contact'), val('contact')]];
    const product = () => [[t('Categoría', 'Category'), $('#family').selectedOptions[0].textContent], [t('Producto', 'Product'), val('product')], [t('Código del requerimiento', 'Request code'), val('code')], [t('Marca y modelo', 'Brand and model'), val('model')], [t('País de fabricación', 'Country of manufacture'), val('origin')], [t('Cantidad mínima', 'Minimum quantity'), qtyOk(val('qty')) ? val('qty') : ''], [t('Precio unitario', 'Unit price'), +val('price') > 0 ? val('currency') + ' ' + Number(val('price')).toLocaleString('es-PE', { minimumFractionDigits: 2 }) : ''], [t('Válida hasta', 'Valid until'), val('valid').split('-').reverse().join('/')], ['Incoterm', val('term')], [t('Plazo de entrega', 'Lead time'), val('lead')], [t('Garantía', 'Warranty'), val('warranty')]];
    render = () => {
      const all = docs(), ok = all.filter(d => have.has(d));
      paper.replaceChildren(head(t('Ficha de oferta', 'Offer sheet')), table(supplier()), el('h3', { textContent: t('Producto', 'Product') }), table(product()),
        el('h3', { textContent: t('Documentos', 'Documents') + ' (' + ok.length + '/' + all.length + ')' }),
        el('ul', { className: 'doclist' }, ...all.map(d => el('li', { className: have.has(d) ? 'yes' : '' }, d, el('span', { textContent: have.has(d) ? t('Disponible', 'Available') : t('Pendiente', 'Pending') })))),
        el('footer', { textContent: t('La recepción de esta ficha no constituye aprobación sanitaria ni orden de compra.', 'Receipt of this sheet does not constitute health approval or a purchase order.') }));
    };
    ready = () => !val('company') ? t('Escribe el nombre de la empresa.', 'Enter the company name.') : !val('product') ? t('Escribe el producto que ofreces.', 'Enter the product you offer.') : !qtyOk(val('qty')) ? t('Revisa la cantidad mínima.', 'Check the minimum quantity.') : '';
    text = () => t('FICHA DE OFERTA', 'OFFER SHEET') + '\n' + today + '\n\n' + lines(supplier()) + '\n' + lines(product()) + '\n\n' + t('Documentos', 'Documents') + '\n' + docs().map(d => (have.has(d) ? '[x] ' : '[ ] ') + d).join('\n');
    $('#family').addEventListener('change', () => { drawDocs(); render(); });
    drawDocs();
  }

  function check() { const m = ready(); status.textContent = m; status.classList.toggle('error', !!m); return !m; }
  form.addEventListener('input', () => { status.textContent = ''; render(); });
  form.addEventListener('submit', e => e.preventDefault());
  $('[data-print]').addEventListener('click', () => { if (check()) print(); });
  $('[data-copy]').addEventListener('click', async () => {
    if (!check()) return;
    try { await navigator.clipboard.writeText(text()); status.textContent = t('Texto copiado.', 'Text copied.'); } catch { status.classList.add('error'); status.textContent = t('El navegador no permitió copiar. Usa la opción de imprimir.', 'The browser did not allow copying. Use the print option.'); }
  });
  const send = $('[data-send]');
  const sender = (label, url) => { const b = el('button', { type: 'button', className: 'btn ghost', textContent: label }); b.addEventListener('click', () => { if (check()) open(url(), '_blank', 'noopener'); }); send.append(b); };
  if (email) sender(t('Enviar por correo', 'Send by email'), () => 'mailto:' + email + '?subject=' + encodeURIComponent(paper.querySelector('strong').textContent) + '&body=' + encodeURIComponent(text()));
  if (phone) sender(t('Enviar por WhatsApp', 'Send by WhatsApp'), () => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text()));
  if (!email && !phone) send.append(el('small', { textContent: t('El envío directo se habilitará cuando se confirme el canal comercial.', 'Direct sending will be enabled once the sales channel is confirmed.') }));
  render();
})();
