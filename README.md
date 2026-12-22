# Clinica-Peruano-Suiza-Jet-Farm-Droguer-a

Sitio de Jet Farm (JETFAR E.I.R.L.) en español e inglés. Prototipo independiente para revisión institucional. No procesa pagos, pedidos ni reservas reales. Identidad y datos legales pendientes de validación. No incluir datos personales o documentos internos en este repositorio público.

## Qué hace

- **Catálogo**: 25 tipos de producto en cuatro categorías (equipos médicos, medicamentos, vacunas e insumos), con foto y los datos que conviene definir antes de cotizar. No muestra existencias ni precios.
- **Mi requerimiento**: arma la solicitud de cotización y la entrega como PDF (impresión), CSV o texto.
- **Proveedores**: ficha de oferta con país, contacto, precio, plazo y vigencia, más la lista de documentos según la categoría.
- **Calidad sanitaria, información legal y Libro de Reclamaciones** (vista de la hoja, sin recepción).

Todo se procesa en el navegador. No hay servidor que reciba datos.

## Editar

Las páginas HTML se generan. No editarlas a mano.

- `tools/data.mjs`: catálogo. `tools/photos.mjs`: autor y licencia de cada foto de `assets/fotos/`. `tools/art.mjs`: ilustraciones de la portada. `tools/build.mjs`: textos y plantillas en ambos idiomas.
- `datos/productos.csv`: productos con código. Hoy son de ejemplo; ver «Reemplazar los productos de ejemplo».
- `assets/sitio.css` y `assets/sitio.js`: estilos y comportamiento.
- Después de cambiar algo en `tools/`: `node tools/build.mjs` (sin dependencias).

## Colores

Hay tres variantes en `design-system/tokens.css`: turquesa (la actual), cielo y verde. Para verlas, añadir `?tema=cielo` o `?tema=verde` a la dirección; `?tema=turquesa` vuelve a la original. Para fijar otra, cambiar `data-tema` en `tools/build.mjs`.

## Datos por completar

Completar `contacto-config.js`. Al escribir un correo o WhatsApp válido aparecen los botones de envío; al escribir domicilio, autorización o BPA se reemplaza el texto pendiente. Revisar antes `CUMPLIMIENTO-PE.md`.

Lo que hoy es ejemplo o está vacío, dónde va y quién puede confirmarlo. Aquí solo va el estado, no los datos.

| Dato | Dónde va | Estado en el sitio | Lo confirma |
| --- | --- | --- | --- |
| Productos: código, categoría, producto, principio activo, concentración o medida, presentación, genérico o marca | `datos/productos.csv` | 12 filas de ejemplo con código `EJ-` | Farmacia y logística |
| Lista inicial: los 100 productos más comprados | `datos/productos.csv` | Pendiente | Farmacia y logística |
| Correo y WhatsApp que reciben requerimientos y ofertas | `contacto-config.js` | Vacío: no se muestra botón de envío | Gerencia |
| Domicilio fiscal | `contacto-config.js` | «Por confirmar» | Gerencia |
| Autorización sanitaria de funcionamiento (DIGEMID) | `contacto-config.js` | «Por confirmar» | Dirección técnica |
| Certificado de Buenas Prácticas de Almacenamiento | `contacto-config.js` | «Por confirmar» | Dirección técnica |
| Razón social y RUC | `tools/build.mjs` | Publicados, falta cotejar con el estatuto | Legal |
| Objeto social | `tools/build.mjs` | Pendiente del estatuto | Legal |
| Logotipo y colores definitivos | `assets/icono.svg`, `design-system/tokens.css` | Nombre en texto y tres variantes de color | Marketing |
| Fotos propias de productos y almacén | `assets/fotos/`, `tools/photos.mjs` | Fotos de licencia libre, con crédito | Marketing |

## Reemplazar los productos de ejemplo

1. Exportar la lista con las mismas columnas de `datos/productos.csv`, en UTF-8 y separada por comas. `categoria` acepta `equipos`, `medicamentos`, `vacunas` o `insumos`.
2. Escribir `no` en la columna `ejemplo`. Cuando no queda ninguna fila en `si`, el aviso de ejemplo desaparece.
3. No incluir precios de compra, proveedores ni existencias: los datos se publican en el sitio.
4. Ejecutar `node tools/build.mjs`. Se detiene si falta un código, si se repite o si la categoría no existe.
