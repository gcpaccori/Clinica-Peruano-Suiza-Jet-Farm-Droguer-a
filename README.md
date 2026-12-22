# Clinica-Peruano-Suiza-Jet-Farm-Droguer-a

Sitio de JETFAR Pharma (JETFAR E.I.R.L.) en español e inglés. Prototipo independiente para revisión institucional. No procesa pagos, pedidos ni reservas reales. Identidad y datos legales pendientes de validación. No incluir datos personales o documentos internos en este repositorio público.

## Qué hace

- **Catálogo**: 18 tipos de producto en 6 familias, con los datos que conviene definir antes de cotizar. No muestra existencias ni precios.
- **Mi requerimiento**: arma la solicitud de cotización y la entrega como PDF (impresión), CSV o texto.
- **Proveedores**: ficha de oferta con lista de documentos según la familia.
- **Calidad sanitaria, información legal y Libro de Reclamaciones** (vista de la hoja, sin recepción).

Todo se procesa en el navegador. No hay servidor que reciba datos.

## Editar

Las páginas HTML se generan. No editarlas a mano.

- `tools/data.mjs`: catálogo. `tools/art.mjs`: ilustraciones. `tools/build.mjs`: textos y plantillas en ambos idiomas.
- `assets/sitio.css` y `assets/sitio.js`: estilos y comportamiento.
- Después de cambiar algo en `tools/`: `node tools/build.mjs` (sin dependencias).

## Datos por confirmar

Completar `contacto-config.js`. Al escribir un correo o WhatsApp válido aparecen los botones de envío; al escribir domicilio, autorización o BPA se reemplaza el texto «Por confirmar». Revisar antes `CUMPLIMIENTO-PE.md`.
