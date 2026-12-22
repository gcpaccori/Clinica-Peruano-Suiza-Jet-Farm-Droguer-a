// Genera las páginas en español e inglés:  node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { art } from './art.mjs';
import { families, areas, products } from './data.mjs';
import { photos } from './photos.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
/* Productos con código: datos/productos.csv */
function readCsv(name) {
  const text = fs.readFileSync(path.join(root, name), 'utf8').replace(/^\ufeff/, '');
  const rows = [[]]; let cell = '', quoted = false;
  const push = () => { rows.at(-1).push(cell.trim()); cell = ''; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted && c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
    else if (c === '"') quoted = !quoted;
    else if (quoted) cell += c;
    else if (c === ',') push();
    else if (c === '\n') { push(); rows.push([]); }
    else cell += c;
  }
  push();
  const [head, ...body] = rows.filter(x => x.some(Boolean));
  return body.map(x => Object.fromEntries(head.map((h, i) => [h, x[i] || ''])));
}
const coded = readCsv('datos/productos.csv');
coded.forEach((c, i) => {
  if (!/^[\w-]+$/.test(c.codigo)) throw new Error(`productos.csv, fila ${i + 2}: el código falta o tiene caracteres no válidos`);
  if (coded.findIndex(x => x.codigo === c.codigo) !== i) throw new Error(`productos.csv: el código ${c.codigo} está repetido`);
  if (!families.some(f => f.id === c.categoria)) throw new Error(`productos.csv: ${c.codigo} tiene una categoría desconocida`);
});
const samples = coded.some(c => c.ejemplo === 'si');

let en = false;
const t = (a, b) => (en ? b : a);
const n = pair => pair[en ? 1 : 0];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const codedSpec = () => [t('Código', 'Code'), t('Principio activo', 'Active ingredient'), t('Concentración o medida', 'Strength or size'), t('Presentación', 'Pack'), t('Genérico o marca', 'Generic or brand')];
const file = id => id === 'index' ? (en ? 'en.html' : 'index.html') : id + (en ? '-en' : '') + '.html';
const icon = {
  arrow: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  out: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L17 7M9 7h8v8"/></svg>',
  globe: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  down: '<svg class="i small" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
};
const out = (href, label) => `<a class="ext" href="${href}" target="_blank" rel="noopener noreferrer">${label}${icon.out}</a>`;

const area = p => p.a ? n(areas.find(a => a.id === p.a).name) : '';
const shot = (id, lazy = true) => `<img src="assets/fotos/${id}.webp" width="800" height="600" alt=""${lazy ? ' loading="lazy" decoding="async"' : ''}>`;

const photo = 'https://commons.wikimedia.org/wiki/File:Moderner_Hybrid_Operationssaal.jpg';

function layout(id, title, description, body, scripts = '') {
  const other = () => { en = !en; const f = file(id); en = !en; return f; };
  const nav = [['catalogo', t('Catálogo', 'Catalogue')], ['proveedores', t('Proveedores', 'Suppliers')], ['calidad', t('Calidad sanitaria', 'Health compliance')]];
  const esHref = en ? other() : file(id), enHref = en ? file(id) : other();
  return `<!doctype html>
<html lang="${t('es', 'en')}" data-tema="turquesa">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="description" content="${esc(description)}">
<title>${title}</title>
<link rel="alternate" hreflang="es" href="${esHref}">
<link rel="alternate" hreflang="en" href="${enHref}">
<link rel="icon" href="assets/icono.svg" type="image/svg+xml">
<link rel="preload" as="font" type="font/woff2" href="assets/dm-sans.woff2" crossorigin>
<link rel="stylesheet" href="design-system/tokens.css">
<link rel="stylesheet" href="assets/sitio.css">
</head>
<body data-page="${id}">
<a class="skip" href="#main">${t('Ir al contenido', 'Skip to content')}</a>
<header class="site-head">
<div class="wrap head">
<a class="brand" href="${file('index')}">Jet Farm</a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t('Menú', 'Menu')}</button>
<nav id="nav" aria-label="${t('Navegación principal', 'Main navigation')}">
${nav.map(([k, l]) => `<a href="${file(k)}"${k === id ? ' aria-current="page"' : ''}>${l}</a>`).join('\n')}
<a href="${file('index')}#empresa">${t('Empresa', 'Company')}</a>
</nav>
<details id="language-menu" class="language-menu">
<summary aria-label="${t('Idioma: Español', 'Language: English')}">${icon.globe}<span>${t('ES', 'EN')}</span>${icon.down}</summary>
<div class="language-options">
<a href="${esHref}" data-language="es" lang="es" hreflang="es"${en ? '' : ' aria-current="true"'}>Español</a>
<a href="${enHref}" data-language="en" lang="en" hreflang="en"${en ? ' aria-current="true"' : ''}>English</a>
</div>
</details>
<a class="cart" href="${file('requerimiento')}"${id === 'requerimiento' ? ' aria-current="page"' : ''}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H6v17h12V4h-3M9 3h6v4H9zM9 12h6M9 16h4"/></svg>${t('Mi requerimiento', 'My request')} <span class="count" data-count aria-live="polite">0</span></a>
</div>
</header>
<main id="main">
${body}
</main>
<footer>
<div class="wrap foot">
<div class="foot-id">
<strong>Jet Farm</strong>
<p>JETFAR E.I.R.L.<br>RUC 20616905245<br><span data-config="domicilio"></span></p>
</div>
<nav aria-label="${t('Sitio', 'Site')}">
<a href="${file('catalogo')}">${t('Catálogo', 'Catalogue')}</a>
<a href="${file('requerimiento')}">${t('Mi requerimiento', 'My request')}</a>
<a href="${file('proveedores')}">${t('Proveedores', 'Suppliers')}</a>
<a href="${file('calidad')}">${t('Calidad sanitaria', 'Health compliance')}</a>
</nav>
<nav aria-label="Legal">
<a href="${file('legal')}#privacidad">${t('Privacidad', 'Privacy')}</a>
<a href="${file('legal')}#terminos">${t('Términos de uso', 'Terms of use')}</a>
<a href="${file('legal')}#creditos">${t('Créditos', 'Credits')}</a>
<button type="button" id="cookie-settings">${t('Configurar cookies', 'Cookie settings')}</button>
</nav>
<a class="book" href="${file('libro-reclamaciones')}"><svg viewBox="0 0 48 40" aria-hidden="true"><path d="M24 8C18 3 10 3 4 5v28c6-2 14-2 20 3 6-5 14-5 20-3V5c-6-2-14-2-20 3zM24 8v28"/></svg><span>${t('Libro de Reclamaciones', 'Complaints Book')}</span></a>
</div>
<div class="wrap base">© 2026 JETFAR E.I.R.L.</div>
</footer>
<aside id="cookie-banner" class="cookie-banner" aria-label="Cookies" hidden>
<div class="wrap">
<p>${t('Usamos una cookie necesaria para recordar esta decisión. Hoy no instalamos cookies opcionales.', 'We use one necessary cookie to remember this choice. We do not currently set optional cookies.')} <a href="${file('legal')}#cookies">${t('Política de cookies', 'Cookie policy')}</a></p>
<div class="cookie-actions"><button id="cookie-reject" type="button">${t('Rechazar opcionales', 'Reject optional')}</button><button id="cookie-accept" type="button">${t('Aceptar', 'Accept')}</button></div>
</div>
</aside>
<script type="application/json" id="catalog">${JSON.stringify(products.map(p => ({ id: p.id, name: n(p.name), family: n(families.find(f => f.id === p.f).name) + (p.a ? ', ' + area(p) : ''), spec: p.spec.map(n) })).concat(coded.map(c => ({ id: c.codigo, name: c.producto, family: n(families.find(f => f.id === c.categoria).name), spec: codedSpec(), fill: [c.codigo, c.principio_activo, c.concentracion_o_medida, c.presentacion, c.tipo] })))).replace(/</g, '\\u003c')}</script>
<script src="contacto-config.js"></script>
<script src="locale.js"></script>
<script src="assets/sitio.js"></script>
${scripts}</body>
</html>
`;
}

const addBtn = p => `<button type="button" class="btn add" data-add="${p.id}" aria-label="${esc(t('Agregar', 'Add') + ' ' + n(p.name))}">${t('Agregar', 'Add')}</button>`;

/* ---------- Portada ---------- */
function home() {
  const place = [['ventilador', 6, 250, 1.35], ['lampara', 330, 0, 1.36], ['cama', 262, 172, 1.76], ['jeringa', 580, 250, 1.35], ['ecografo', 770, 236, 1.42]];
  const spot = ([id, x, y, s]) => {
    const p = products.find(q => q.id === id);
    return `<g class="spot" role="button" tabindex="0" aria-pressed="${id === 'ventilador'}" data-spot="${id}" aria-label="${esc(n(p.name))}" transform="translate(${x} ${y}) scale(${s})"><rect class="hit" x="0" y="${id === 'cama' ? 50 : 0}" width="200" height="${id === 'cama' ? 142 : id === 'lampara' ? 112 : 192}"/>${id === 'lampara' ? '<rect class="pole" x="96" y="-600" width="8" height="604" fill="#9DB6CA"/>' : ''}${art[id]}</g>`;
  };
  const steps = [
    [t('Requerimiento', 'Request'), t('El establecimiento define equipo, cantidad y especificaciones.', 'The facility defines equipment, quantity and specifications.')],
    [t('Fabricantes', 'Manufacturers'), t('Buscamos propuestas de fabricantes y distribuidores internacionales.', 'We look for proposals from international manufacturers and distributors.')],
    [t('Evaluación', 'Assessment'), t('Se revisan la ficha técnica, el registro sanitario y al proveedor.', 'The data sheet, health registration and supplier are reviewed.')],
    [t('Cotización', 'Quotation'), t('Precio total, impuestos, garantía, plazo y vigencia por escrito.', 'Total price, taxes, warranty, lead time and validity in writing.')],
    [t('Entrega', 'Delivery'), t('Importación, recepción y conformidad del establecimiento.', 'Import, receipt and sign-off by the facility.')],
  ];
  const first = products.find(p => p.id === 'ventilador');
  return layout('index', t('Jet Farm | Importación y abastecimiento biomédico', 'Jet Farm | Biomedical imports and supply'),
    t('Importación y abastecimiento de equipos biomédicos, dispositivos e insumos para clínicas, hospitales y laboratorios del Perú.', 'Import and supply of biomedical equipment, devices and consumables for clinics, hospitals and laboratories in Peru.'), `
<section class="room">
<div class="wrap room-grid">
<div class="room-copy">
<h1>${t('Importación y abastecimiento biomédico', 'Biomedical imports and supply')}</h1>
<p>${t('Equipos médicos, medicamentos, vacunas e insumos para clínicas, hospitales y laboratorios del Perú.', 'Medical equipment, medicines, vaccines and supplies for clinics, hospitals and laboratories in Peru.')}</p>
<div class="actions"><a class="btn" href="${file('catalogo')}">${t('Armar un requerimiento', 'Build a request')}</a><a class="link" href="${file('proveedores')}">${t('Quiero ofrecer productos', 'I want to offer products')}${icon.arrow}</a></div>
</div>
<div class="scene">
<svg viewBox="0 0 1060 530" role="group" aria-label="${t('Sala equipada. Elige un equipo para verlo.', 'Equipped room. Choose a device to see it.')}">${place.map(spot).join('')}</svg>
<div class="picked" aria-live="polite">
<div><strong data-pick-name>${n(first.name)}</strong><span data-pick-text>${n(first.text)}</span></div>
<button type="button" class="btn add" data-add="ventilador" data-pick-add>${t('Agregar', 'Add')}</button>
</div>
</div>
</div>
</section>
<section class="band">
<div class="wrap">
<div class="title-row"><h2>${t('Qué puedes solicitar', 'What you can request')}</h2><a class="link" href="${file('catalogo')}">${t(`Ver los ${products.length} tipos de producto`, `See all ${products.length} product types`)}${icon.arrow}</a></div>
<div class="families">
${families.map(f => `<a href="${file('catalogo')}#${f.id}"><span class="shot">${shot('cat-' + f.id)}</span><strong>${n(f.name)}</strong><span>${n(f.text)}</span></a>`).join('\n')}
</div>
</div>
</section>
<section class="band white" id="proceso">
<div class="wrap">
<h2>${t('Del requerimiento a la entrega', 'From request to delivery')}</h2>
<ol class="steps">${steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
</div>
</section>
<section class="supplier-band">
<div class="wrap">
<div><h2>${t('¿Fabricas o distribuyes equipos médicos?', 'Do you make or distribute medical equipment?')}</h2>
<p>${t('Arma tu ficha de oferta y revisa qué documentos necesitas para presentarla en el Perú.', 'Build your offer sheet and check which documents you need to present it in Peru.')}</p></div>
<a class="btn light" href="${file('proveedores')}">${t('Preparar una oferta', 'Prepare an offer')}</a>
</div>
</section>
<section class="band" id="empresa">
<div class="wrap company">
<figure><img src="assets/sala.webp" width="1280" height="789" alt="${t('Sala de operaciones híbrida con sistemas de imagen', 'Hybrid operating room with imaging systems')}" loading="lazy" decoding="async"><figcaption>${t('Imagen referencial', 'Reference image')}: <a href="${photo}" target="_blank" rel="noopener noreferrer">Keeve</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></figcaption></figure>
<div>
<h2>${t('Abastecimiento con criterio técnico', 'Supply with technical judgement')}</h2>
<p>${t('Partimos de lo que necesita el establecimiento. Comparamos fabricante, modelo, garantía, disponibilidad y condiciones de entrega, junto con la documentación que exige cada producto. La decisión final es siempre del responsable técnico del establecimiento.', 'We start from what the facility needs. We compare manufacturer, model, warranty, availability and delivery terms, along with the documentation each product requires. The final decision always rests with the facility’s technical lead.')}</p>
<dl class="facts"><div><dt>${t('Razón social', 'Legal name')}</dt><dd>JETFAR E.I.R.L.</dd></div><div><dt>RUC</dt><dd>20616905245</dd></div></dl>
<a class="link" href="${file('calidad')}">${t('Cómo trabajamos la calidad sanitaria', 'How we handle health compliance')}${icon.arrow}</a>
</div>
</div>
</section>
<section class="band white" id="preguntas">
<div class="wrap faq">
<h2>${t('Preguntas frecuentes', 'Frequently asked questions')}</h2>
<div>
${[[t('¿Los productos del catálogo están en stock?', 'Are the products in the catalogue in stock?'), t('No. El catálogo muestra tipos de producto que se pueden solicitar. La disponibilidad se confirma en cada cotización.', 'No. The catalogue shows product types you can request. Availability is confirmed in each quotation.')],
    [t('¿Puedo comprar medicamentos aquí?', 'Can I buy medicines here?'), t('No. Este sitio no vende al público ni recibe pagos. Los productos farmacéuticos se atienden solo a establecimientos autorizados.', 'No. This site does not sell to the public or take payments. Pharmaceutical products are supplied only to authorised facilities.')],
    [t('¿Qué necesito para pedir una cotización?', 'What do I need to request a quotation?'), t('El tipo de equipo, la cantidad, las especificaciones y la ciudad de entrega. Cada producto del catálogo te indica qué datos definir.', 'The type of equipment, quantity, specifications and delivery city. Each catalogue product tells you which details to define.')],
    [t('¿Qué debe incluir la cotización que reciba?', 'What should the quotation I receive include?'), t('Precio total, impuestos, moneda, vigencia, plazo de entrega, garantía y condiciones de devolución.', 'Total price, taxes, currency, validity, lead time, warranty and return conditions.')]]
      .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div>
</div>
</section>`);
}

/* ---------- Catálogo ---------- */
function catalogue() {
  return layout('catalogo', t('Catálogo | Jet Farm', 'Catalogue | Jet Farm'), t('Tipos de equipos biomédicos e insumos que se pueden solicitar, con los datos que conviene definir antes de cotizar.', 'Types of biomedical equipment and supplies you can request, with the details to define before quoting.'), `
<section class="page-title wrap"><h1>${t('Catálogo', 'Catalogue')}</h1><p>${t('Agrega lo que necesitas y completa las especificaciones en tu requerimiento. La disponibilidad se confirma al cotizar.', 'Add what you need and complete the specifications in your request. Availability is confirmed when quoting.')}</p></section>
<section class="wrap shop">
<div class="shop-bar">
<label class="search"><span class="sr">${t('Buscar en el catálogo', 'Search the catalogue')}</span><input id="search" type="search" placeholder="${t('Buscar producto o código', 'Search product or code')}" autocomplete="off"></label>
<div class="filters" role="group" aria-label="${t('Categoría', 'Category')}"><button type="button" data-filter="" aria-pressed="true">${t('Todo', 'All')}</button>${families.map(f => `<button type="button" data-filter="${f.id}" aria-pressed="false">${n(f.name)}</button>`).join('')}</div>
</div>
<div class="filters areas" id="areas" role="group" aria-label="${t('Área', 'Department')}" hidden><button type="button" data-area="" aria-pressed="true">${t('Todas las áreas', 'All departments')}</button>${areas.map(a => `<button type="button" data-area="${a.id}" aria-pressed="false">${n(a.name)}</button>`).join('')}</div>
<p class="sr" id="found" aria-live="polite"></p>
<div class="products">
${products.map(p => `<article data-family="${p.f}" data-group="${p.a || ''}" id="p-${p.id}">${shot(p.id)}<h2>${n(p.name)}</h2><p>${n(p.text)}</p><h3>${t('Define antes de cotizar', 'Define before quoting')}</h3><ul>${p.spec.map(s => `<li>${n(s)}</li>`).join('')}</ul>${addBtn(p)}</article>`).join('\n')}
</div>
<section class="coded" id="codigos"><h2>${t('Productos con código', 'Coded products')}</h2>
<p>${t('Cada producto tiene un solo código, para comparar sus cotizaciones con el tiempo.', 'Each product has a single code, so its quotations can be compared over time. Product details are listed in Spanish.')}</p>
${samples ? `<p class="sample">${t('Datos de ejemplo. Se reemplazarán con la lista real de productos.', 'Sample data. It will be replaced with the actual product list.')}</p>` : ''}
<div class="table"><table><thead><tr>${codedSpec().slice(0, 4).toSpliced(1, 0, t('Producto', 'Product')).map(h => `<th scope="col">${h}</th>`).join('')}<th scope="col"><span class="sr">${t('Agregar', 'Add')}</span></th></tr></thead><tbody>
${coded.map(c => `<tr data-family="${c.categoria}" id="p-${c.codigo}"><td>${c.codigo}</td><th scope="row">${esc(c.producto)}</th>${[c.principio_activo, c.concentracion_o_medida, c.presentacion].map((v, i) => `<td data-label="${codedSpec()[i + 1]}"${v ? '' : ' class="na"'}>${esc(v)}</td>`).join('')}<td>${addBtn({ id: c.codigo, name: [c.producto, c.producto] })}</td></tr>`).join('\n')}
</tbody></table></div></section>
<div class="none" id="none" hidden><p>${t('No encontramos ese producto en el catálogo. Puedes escribirlo tú mismo en el requerimiento.', 'We could not find that product in the catalogue. You can type it into your request yourself.')}</p><a class="btn" href="${file('requerimiento')}">${t('Escribir otro producto', 'Type another product')}</a></div>
</section>`);
}

const field = (id, label, attrs = '', hint = '') => `<label class="f"><span>${label}</span><input id="${id}" name="${id}" ${attrs}>${hint ? `<small>${hint}</small>` : ''}</label>`;
const select = (id, label, opts) => `<label class="f"><span>${label}</span><select id="${id}" name="${id}">${opts.map(o => Array.isArray(o) ? `<option value="${o[0]}">${o[1]}</option>` : `<option>${o}</option>`).join('')}</select></label>`;
const docActions = csv => `<div class="doc-actions"><button type="button" class="btn" data-print>${t('Imprimir o guardar PDF', 'Print or save as PDF')}</button>${csv ? `<button type="button" class="btn ghost" data-csv>${t('Descargar CSV', 'Download CSV')}</button>` : ''}<button type="button" class="btn ghost" data-copy>${t('Copiar texto', 'Copy text')}</button><span data-send></span></div><p class="status" id="status" role="status"></p>`;

/* ---------- Requerimiento ---------- */
function request() {
  return layout('requerimiento', t('Mi requerimiento | Jet Farm', 'My request | Jet Farm'), t('Prepara un requerimiento de equipos biomédicos listo para cotizar.', 'Prepare a biomedical equipment request ready for quotation.'), `
<section class="page-title wrap"><h1>${t('Mi requerimiento', 'My request')}</h1><p>${t('Completa los datos y obtén un documento listo para cotizar. Todo se procesa en tu navegador.', 'Fill in the details and get a document ready for quotation. Everything is processed in your browser.')}</p></section>
<section class="wrap desk">
<form id="request" class="desk-form" novalidate>
<h2>${t('Productos', 'Products')}</h2>
<div id="items"></div>
<div class="empty" id="empty"><p>${t('Tu lista está vacía. Agrega un producto aquí o elígelo en el', 'Your list is empty. Add a product here or choose one in the')} <a href="${file('catalogo')}">${t('catálogo', 'catalogue')}</a>.</p></div>
<div class="adder"><label class="f"><span>${t('Agregar producto', 'Add product')}</span><select id="pick">${families.map(f => `<optgroup label="${n(f.name)}">${products.filter(p => p.f === f.id).map(p => `<option value="${p.id}">${n(p.name)}</option>`).join('')}</optgroup>`).join('')}<option value="otro">${t('Otro producto', 'Other product')}</option></select></label><button type="button" class="btn ghost" id="pick-add">${t('Agregar', 'Add')}</button></div>
<h2>${t('Establecimiento', 'Facility')}</h2>
<div class="fields">
${field('org', t('Nombre del establecimiento', 'Facility name'), 'maxlength="120" autocomplete="organization"')}
${field('ruc', 'RUC', 'maxlength="11" inputmode="numeric"', t('11 dígitos', '11 digits'))}
${field('area', t('Área o servicio', 'Department'), 'maxlength="80"')}
${field('city', t('Ciudad de entrega', 'Delivery city'), 'maxlength="80"')}
${select('when', t('Plazo esperado', 'Expected lead time'), [t('Por definir', 'To be defined'), t('Menos de 30 días', 'Under 30 days'), t('1 a 3 meses', '1 to 3 months'), t('Más de 3 meses', 'Over 3 months')])}
${select('service', t('Instalación y capacitación', 'Installation and training'), [t('Por definir', 'To be defined'), t('Sí, incluir', 'Yes, include'), t('No se requiere', 'Not required')])}
</div>
<label class="f"><span>${t('Observaciones', 'Notes')}</span><textarea id="notes" name="notes" rows="3" maxlength="600"></textarea></label>
</form>
<div class="desk-doc"><article class="paper" id="paper" aria-label="${t('Vista del documento', 'Document preview')}"></article>${docActions(true)}</div>
</section>`);
}

/* ---------- Proveedores ---------- */
function suppliers() {
  return layout('proveedores', t('Proveedores | Jet Farm', 'Suppliers | Jet Farm'), t('Ficha de oferta para fabricantes y distribuidores de equipos médicos.', 'Offer sheet for medical equipment manufacturers and distributors.'), `
<section class="page-title wrap"><h1>${t('Ofrece tus productos', 'Offer your products')}</h1><p>${t('Para fabricantes y distribuidores. Completa la ficha y marca los documentos que ya tienes. Presentar una oferta no implica aprobación sanitaria ni orden de compra.', 'For manufacturers and distributors. Complete the sheet and tick the documents you already have. Presenting an offer does not imply health approval or a purchase order.')}</p></section>
<section class="wrap desk">
<form id="offer" class="desk-form" novalidate>
<h2>${t('Proveedor', 'Supplier')}</h2>
<div class="fields">
${field('company', t('Empresa', 'Company'), 'maxlength="120" autocomplete="organization"')}
${field('country', t('País de la empresa', 'Company country'), 'maxlength="60" autocomplete="country-name"')}
${field('contact', t('Contacto comercial', 'Sales contact'), 'maxlength="100"', t('Correo o teléfono corporativo', 'Corporate email or phone'))}
${select('role', t('Tipo de proveedor', 'Supplier type'), [t('Fabricante', 'Manufacturer'), t('Distribuidor', 'Distributor')])}
</div>
<h2>${t('Producto', 'Product')}</h2>
<div class="fields">
${select('family', t('Categoría', 'Category'), families.map(f => [f.id, n(f.name)]))}
${field('product', t('Producto', 'Product'), 'maxlength="100"')}
${field('code', t('Código del requerimiento', 'Request code'), 'maxlength="40"', t('Si respondes a un producto con código', 'If you are answering a coded product'))}
${field('model', t('Marca y modelo', 'Brand and model'), 'maxlength="100"')}
${field('origin', t('País de fabricación', 'Country of manufacture'), 'maxlength="60"')}
${field('qty', t('Cantidad mínima', 'Minimum quantity'), 'type="number" min="1" max="100000" value="1"')}
${field('price', t('Precio unitario', 'Unit price'), 'type="number" min="0" step="0.01" inputmode="decimal"')}
${select('currency', t('Moneda', 'Currency'), ['USD', 'PEN', 'EUR', 'CNY'])}
${field('valid', t('Oferta válida hasta', 'Offer valid until'), 'type="date"')}
${select('term', 'Incoterm', [t('Por definir', 'To be defined'), 'EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'CIP', 'DAP', 'DDP'])}
${field('lead', t('Plazo de entrega', 'Lead time'), 'maxlength="60"')}
${field('warranty', t('Garantía', 'Warranty'), 'maxlength="60"')}
</div>
<fieldset class="checks"><legend>${t('Documentos disponibles', 'Available documents')}</legend>
<p>${t('La lista cambia según la categoría. DIGEMID define los exigibles para cada producto.', 'The list changes by category. DIGEMID determines which are required for each product.')}</p><div id="docs"></div></fieldset>
</form>
<div class="desk-doc"><article class="paper" id="paper" aria-label="${t('Vista del documento', 'Document preview')}"></article>${docActions(false)}</div>
</section>
<section class="wrap measure"><h2>${t('Cómo comparamos las ofertas', 'How we compare offers')}</h2><ul>
<li><h3>${t('Calidad', 'Quality')}</h3><p>${t('Del producto y de los documentos que lo respaldan.', 'Of the product and the documents behind it.')}</p></li>
<li><h3>${t('Puntualidad', 'Punctuality')}</h3><p>${t('Entrega en la fecha comprometida en la orden.', 'Delivery on the date agreed in the order.')}</p></li>
<li><h3>${t('Precio', 'Price')}</h3><p>${t('Se compara con otras ofertas para la misma presentación.', 'Compared with other offers for the same pack size.')}</p></li>
</ul></section>`);
}

/* ---------- Calidad ---------- */
function quality() {
  const pend = t('Por confirmar', 'To be confirmed');
  const rows = [
    [t('El establecimiento', 'The establishment'), t('Una droguería necesita autorización sanitaria de funcionamiento para importar, almacenar, distribuir y comercializar productos farmacéuticos, dispositivos médicos y productos sanitarios.', 'A drugstore company (droguería) needs a health operating authorisation to import, store, distribute and sell pharmaceuticals, medical devices and health products.'), t('Autorización de Jet Farm', 'Jet Farm authorisation'), 'autorizacion', out('https://www.gob.pe/805', t('Trámite de autorización', 'Authorisation procedure'))],
    [t('El almacén', 'The warehouse'), t('El certificado de Buenas Prácticas de Almacenamiento acredita que los productos se conservan con áreas, temperatura y controles adecuados. Se rige por el D.S. 014-2011-SA y la R.M. 132-2015-MINSA.', 'The Good Storage Practices certificate shows that products are kept with suitable areas, temperature and controls. It is governed by D.S. 014-2011-SA and R.M. 132-2015-MINSA.'), t('Certificado BPA de Jet Farm', 'Jet Farm storage certificate'), 'bpa', out('https://www.digemid.minsa.gob.pe/', 'DIGEMID')],
    [t('El producto', 'The product'), t('Medicamentos y dispositivos médicos requieren registro sanitario según el D.S. 016-2011-SA y sus modificatorias. Pide siempre el número de registro en la cotización y verifícalo en DIGEMID.', 'Medicines and medical devices require health registration under D.S. 016-2011-SA as amended. Always ask for the registration number in the quotation and verify it with DIGEMID.'), t('Registro sanitario', 'Health registration'), '', out('https://www.digemid.minsa.gob.pe/', 'DIGEMID')],
    [t('La importación', 'The import'), t('Compramos directamente en el extranjero. Cada ingreso al país cumple los requisitos sanitarios que exige DIGEMID y los trámites de aduana, y se registra hasta la recepción.', 'We buy directly abroad. Every shipment into the country meets DIGEMID’s health requirements and customs procedures, and is recorded until receipt.'), t('Documentos aduaneros', 'Customs documents'), '', out('https://www.sunat.gob.pe/', 'SUNAT')],
  ];
  return layout('calidad', t('Calidad sanitaria | Jet Farm', 'Health compliance | Jet Farm'), t('Autorizaciones, almacenamiento, registro sanitario e importación de productos de salud en el Perú.', 'Authorisations, storage, health registration and import of health products in Peru.'), `
<section class="page-title wrap"><h1>${t('Calidad sanitaria', 'Health compliance')}</h1><p>${t('Cuatro controles que todo comprador debería verificar antes de recibir un producto de salud. La Ley 29459 es la norma que los reúne.', 'Four checks every buyer should make before receiving a health product. Law 29459 is the framework behind them.')}</p></section>
<section class="wrap controls">
${rows.map(([h, d, label, key, link]) => `<article><h2>${h}</h2><p>${d}</p><div><span>${label}</span><strong${key ? ` data-config="${key}" class="pending"` : ''}>${key ? pend : t('Se verifica por producto', 'Verified per product')}</strong>${link}</div></article>`).join('\n')}
</section>
<section class="band white"><div class="wrap receive">
<div><h2>${t('Al recibir un equipo', 'When you receive equipment')}</h2><p>${t('Lista de verificación para el área que da la conformidad.', 'Checklist for the department signing off.')}</p></div>
<ul class="ticks">${[t('Marca, modelo y número de serie coinciden con la orden.', 'Brand, model and serial number match the order.'), t('El registro sanitario corresponde al producto y al fabricante.', 'The health registration matches the product and manufacturer.'), t('Lote y vencimiento están anotados cuando corresponde.', 'Batch and expiry date are recorded where applicable.'), t('El embalaje y los indicadores de temperatura llegaron conformes.', 'Packaging and temperature indicators arrived in order.'), t('Manual, garantía y contacto de servicio técnico están entregados.', 'Manual, warranty and technical service contact have been handed over.'), t('La instalación y la capacitación quedaron en acta.', 'Installation and training are recorded in writing.')].map(x => `<li>${x}</li>`).join('')}</ul>
</div></section>`);
}

/* ---------- Legal ---------- */
function legal() {
  const S = (id, h, b) => `<section id="${id}"><h2>${h}</h2>${b}</section>`;
  return layout('legal', t('Información legal | Jet Farm', 'Legal information | Jet Farm'), t('Privacidad, cookies, términos y créditos.', 'Privacy, cookies, terms and credits.'), `
<section class="page-title wrap"><h1>${t('Información legal', 'Legal information')}</h1></section>
<div class="wrap prose">
${S('privacidad', t('Privacidad', 'Privacy'), `<p>${t('El requerimiento y la ficha de proveedor se arman en tu navegador. Este sitio no los recibe ni los almacena. Los productos de tu lista se guardan solo mientras la pestaña está abierta; los datos del establecimiento o de la empresa no se guardan.', 'The request and the supplier sheet are built in your browser. This site neither receives nor stores them. The products on your list are kept only while the tab is open; facility and company details are not saved.')}</p><p>${t('Si se habilita el envío por correo o WhatsApp, el mensaje saldrá desde tu propia aplicación y tú decidirás si enviarlo.', 'If sending by email or WhatsApp is enabled, the message will leave from your own app and you will decide whether to send it.')}</p><p>${t('El proveedor de alojamiento puede recibir información técnica de conexión. Marco de referencia: Ley 29733 y D.S. 016-2024-JUS.', 'The hosting provider may receive technical connection information. Reference framework: Law 29733 and D.S. 016-2024-JUS.')} ${out('https://www.gob.pe/anpd', t('Autoridad Nacional de Protección de Datos Personales', 'National Data Protection Authority'))}</p>`)}
${S('cookies', 'Cookies', `<p>${t('Usamos una cookie necesaria (jetfar_consent_v2) que recuerda durante 180 días si aceptaste o rechazaste las cookies opcionales. Hoy no instalamos ninguna opcional. Puedes cambiar tu decisión con «Configurar cookies», al pie de cada página.', 'We use one necessary cookie (jetfar_consent_v2) that remembers for 180 days whether you accepted or rejected optional cookies. We do not currently set any optional ones. You can change your choice with “Cookie settings” at the foot of every page.')}</p><p>${t('El idioma que eliges se guarda en el navegador. Si no eliges uno, usamos el idioma del navegador y, si hace falta, el país aproximado que informa el alojamiento. No pedimos tu ubicación.', 'The language you choose is saved in the browser. If you do not choose one, we use the browser language and, if needed, the approximate country reported by the host. We do not request your location.')}</p>`)}
${S('terminos', t('Términos de uso', 'Terms of use'), `<p>${t('Este sitio informa sobre la actividad de JETFAR E.I.R.L. El catálogo muestra tipos de producto, no existencias ni precios. Los documentos que generas aquí no son una orden de compra, una cotización ni un contrato.', 'This site describes the activity of JETFAR E.I.R.L. The catalogue shows product types, not stock or prices. The documents you generate here are not a purchase order, a quotation or a contract.')}</p><p>${t('La comercialización queda sujeta a la autorización sanitaria y al registro aplicable de cada producto. No se promocionan al público medicamentos sujetos a receta.', 'Sales are subject to health authorisation and to the registration applicable to each product. Prescription medicines are not promoted to the public.')}</p>`)}
${S('accesibilidad', t('Accesibilidad', 'Accessibility'), `<p>${t('El sitio se puede usar con teclado, respeta la preferencia de movimiento reducido y se adapta a pantallas pequeñas. No declaramos una certificación de accesibilidad.', 'The site can be used with a keyboard, respects the reduced-motion preference and adapts to small screens. We do not claim an accessibility certification.')}</p>`)}
${S('creditos', t('Créditos', 'Credits'), `<p>${t('Las fotografías son referenciales y no muestran instalaciones ni productos propios. Se recortaron y redujeron de tamaño. Las ilustraciones de la portada fueron hechas para este sitio. Tipografía DM Sans, con licencia', 'Photographs are for reference and do not show our own facilities or products. They were cropped and resized. The home page illustrations were made for this site. DM Sans typeface, licensed under the')} <a href="assets/dm-sans-license.txt">SIL OFL</a>.</p><ul class="credits"><li>${t('Sala de operaciones', 'Operating room')}: <a href="${photo}">Keeve</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>${products.map(p => { const c = photos[p.id]; return `<li>${n(p.name)}: <a href="${c.page}">${esc(c.by) || t('Autor no indicado', 'Author not stated')}</a>, ${c.url ? `<a href="${c.url}">${c.lic}</a>` : c.lic === 'Public domain' ? t('Dominio público', 'Public domain') : c.lic}</li>`; }).join('')}</ul>`)}
</div>`);
}

/* ---------- Libro de Reclamaciones ---------- */
function book() {
  const row = (...cells) => `<div class="sheet-row">${cells.map(x => `<div><span>${x}</span></div>`).join('')}</div>`;
  return layout('libro-reclamaciones', t('Libro de Reclamaciones | Jet Farm', 'Complaints Book | Jet Farm'), t('Hoja de Reclamación de JETFAR E.I.R.L.', 'JETFAR E.I.R.L. complaint form.'), `
<section class="page-title wrap"><h1>${t('Libro de Reclamaciones', 'Complaints Book')}</h1><p class="notice">${t('La recepción por internet aún no está habilitada. Esta es la vista de la hoja: aquí no se registran reclamos.', 'Online submission is not enabled yet. This is a view of the form: complaints are not registered here.')}</p></section>
<section class="wrap book-grid">
<article class="paper sheet" aria-label="${t('Vista de la Hoja de Reclamación', 'Complaint form preview')}">
<header><div><strong>${t('Hoja de Reclamación', 'Complaint form')}</strong><span>JETFAR E.I.R.L. RUC 20616905245</span><span data-config="domicilio">${t('Domicilio por confirmar', 'Address to be confirmed')}</span></div><div class="sheet-no">${t('N.º y fecha se asignan al registrar', 'Number and date assigned on registration')}</div></header>
<h2>${t('Consumidor', 'Consumer')}</h2>
${row(t('Nombres y apellidos', 'Full name'), t('DNI, CE o pasaporte', 'ID or passport'))}${row(t('Domicilio', 'Address'))}${row(t('Teléfono', 'Telephone'), t('Correo electrónico', 'Email'))}${row(t('Padre, madre o apoderado, si es menor de edad', 'Parent or guardian, if a minor'))}
<h2>${t('Bien contratado', 'Product or service')}</h2>
${row(t('Producto o servicio', 'Product or service'), t('Monto reclamado', 'Amount claimed'))}${row(t('Descripción', 'Description'))}
<h2>${t('Reclamo o queja', 'Claim or complaint')}</h2>
<div class="sheet-tall"><span>${t('Detalle', 'Details')}</span></div><div class="sheet-tall"><span>${t('Pedido del consumidor', 'Resolution requested')}</span></div>
<h2>${t('Respuesta del proveedor', 'Provider’s response')}</h2><div class="sheet-tall"><span>${t('Acciones adoptadas', 'Actions taken')}</span></div>
</article>
<div class="book-info">
<h2>${t('Reclamo', 'Claim')}</h2><p>${t('Disconformidad con el producto o servicio.', 'Disagreement with the product or service.')}</p>
<h2>${t('Queja', 'Complaint')}</h2><p>${t('Malestar por la atención recibida, no por el producto o servicio.', 'Dissatisfaction with the attention received, not with the product or service.')}</p>
<h2>${t('Plazo de respuesta', 'Response time')}</h2><p>${t('Hasta 15 días hábiles, sin prórroga. Presentar un reclamo no te impide acudir a otras vías ni es requisito previo para denunciar ante Indecopi.', 'Up to 15 business days, with no extension. Filing a claim does not prevent you from using other channels and is not a prerequisite for reporting to Indecopi.')}</p>
${out('https://consumidor.gob.pe/libro-de-reclamaciones/', t('Información oficial de Indecopi', 'Official Indecopi information'))}
<h2>${t('Tus datos', 'Your data')}</h2><p>${t('Antes de abrir el registro se informará quién trata los datos, para qué, por cuánto tiempo y cómo ejercer tus derechos de acceso, rectificación, cancelación y oposición.', 'Before registration opens, we will state who processes the data, why, for how long, and how to exercise your rights of access, rectification, cancellation and objection.')}</p>
</div>
</section>`);
}

const pages = { index: home, catalogo: catalogue, requerimiento: request, proveedores: suppliers, calidad: quality, legal, 'libro-reclamaciones': book };
for (const lang of [false, true]) for (const [id, render] of Object.entries(pages)) { en = lang; fs.writeFileSync(path.join(root, file(id)), render()); }
