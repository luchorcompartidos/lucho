# DESARROLLO — CVAPP (Diseñador y Editor Interactivo de CV - Estándar Argentina)

> Se carga solo en cada chat (lo importa `CLAUDE.md`). Por eso: **corto**, idealmente menos de una página.
> Solo lo vigente: ficha, etapa, pendientes y decisiones que siguen en pie. Lo terminado y el historial van a `CHANGELOG.md` (no se lee salvo necesidad).
> Si hace falta detalle largo de un tema, va a `DESARROLLO-TECNICO.md`, por secciones.
> Lecciones que sirven para otras apps: `plantilla/GUIA-TECNICA.md` del repo home, no acá.

---

## 1. Ficha rápida
| Campo | Valor |
|---|---|
| App | CVAPP — Diseñador y Editor Interactivo de CV (Estándar Argentina) |
| Repo | luchorcompartidos/lucho |
| URL publicada | https://luchorcompartidos.github.io/lucho/CVAPP |
| Tipo | Web HTML (un solo archivo, Tailwind por CDN) |
| Estado | En uso |
| Última versión (Release) | v0.24.1 — 2026-12-28 |
| Se conecta con | ninguno (datos en localStorage; exporta JSON, PDF, .docx y .zip; importa JSON y PDF) |
| Dispositivos viejos (Android 5/6) | No aplica (sin APK) |
| Guías del repo home que aplican | ESTANDAR-VERSIONES.md |

## 2. Etapa actual
**Etapa 1.3 — Formato ATS: fechas enteras y Word igual al PDF** — hecha en v0.24.1 (salió de validar un CV real para filtros ATS).
- En curso: faltan las pruebas del usuario (v0.24.1, v0.24.0, v0.23.2 y v0.23.1).

## 3. Pendientes (en orden: el primero es la próxima tarea)
1. Prueba del usuario (v0.24.1): con un CV en «1 Col. ATS» y fuente Lato, Guardar CV → Word y abrirlo en Word: mismas hojas que el PDF, letra Lato aunque no esté instalada y el contacto en los mismos renglones. En la Vista Previa y en el PDF, ninguna fecha partida en dos.
2. Prueba del usuario (v0.24.0): con CVAPP abierto, al salir una Release nueva aparece el aviso (al volver a la pestaña o a los 30 min); al abrirlo después carga solo la última (una vez por versión, si no se tocó nada en los primeros 8 s).
3. Prueba del usuario (v0.23.2): Guardar CV → PDF y → Word; confirmar que bajan las 2 descargas (si el navegador pregunta por «varios archivos», Permitir), abrir el .zip y reimportar los 2 .json (Importar Datos / Importar Configuración del Editor).
4. Prueba del usuario (v0.23.1): Guardar CV → PDF y abrirlo en Acrobat junto al de Imprimir/PDF (tipografía, grosor y título = nombre del archivo). Copiar y pegar el texto (orden ATS).
5. Probar «Importar PDF» con: un PDF guardado con «Guardar CV → PDF» (tiene que volver exacto), uno de «Imprimir/PDF» y un CV ajeno (Word u otro sitio); anotar qué secciones se leyeron mal.
6. Si un ATS real sigue leyendo mal: revisar los «|» entre datos y la exportación .docx del modo ATS.
7. Word de 1 y 2 columnas: con el CV de ejemplo ocupa 2 hojas y el PDF, 1 (ya pasaba; no se tocó en v0.24.1). Serviría la misma receta del ATS (`asp`, `asz` y fuente incrustada).
8. Ordenar las Releases viejas (opcional): v0.20 sin Release; v0.21 y v0.22 en el mismo commit; v0.22b sin descripción.
- Dudas abiertas / bugs conocidos:
  - Importar PDF de «Imprimir/PDF»: si el titular lleva «|», se lee como datos de contacto y el titular queda vacío.
  - Importar PDF ajeno: el interlineado y el espaciado entre secciones no se leen (se mantienen los actuales); fuentes fuera de las 5 del editor tampoco.
  - CV1.html tiene el mismo `.editable-item{position:relative}` pero imprime de otra forma (sin `#print-pages`); no se revisó.

## 4. Decisiones vigentes
- 2026-12-28 Formato ATS, fechas enteras: el renglón corta después del «|» (`<wbr>` en `atsSep()`) y el período no se parte (`whitespace-nowrap`). Antes el final de la fecha quedaba pegado al dato siguiente («2000 -» / «2009 | Graduado») y un lector línea por línea la perdía.
- 2026-12-28 Word del formato ATS con las mismas hojas que el PDF: alto de renglón calculado desde el CSS, en twips y «al menos» (los múltiplos dependen de la fuente); tamaño a medio punto con las letras apenas más juntas si Word redondea para arriba; cada puesto entero en la hoja; contacto en los renglones de la Vista Previa; fuente incrustada (normal y negrita). Probado con LibreOffice en 40 combinaciones de fuente y tamaño: mismas hojas que el PDF, o una menos. Los Word de 1 y 2 columnas no cambiaron.
- 2026-12-12 Bloque de versión nuevo pegado tal cual de `plantilla/version-bloque.html` en los 4 HTML (sin `.js`/`.css` propios aparte ni service worker: no hace falta `?v=`).
- 2026-11-17 Estándar de versiones de la caja de apps (número en el HTML, Changelog desde Releases, aviso de versión nueva) — en los 4 HTML del repo, con un solo número de versión.
- 2026-12-09 PDF directo sin el diálogo de impresión: el navegador no deja guardar como PDF sin ese diálogo, así que «Guardar CV → PDF» se arma con pdf-lib: fondo, líneas, íconos y foto como imagen PNG a 3x (sin pérdida; antes JPEG a 2x) y el texto encima con la MISMA fuente del CV (archivo TrueType de Fontsource, igual al de Google Fonts, en el grosor que elige el navegador), en el orden visual de lectura. Si la fuente no se puede descargar, Helvetica como antes. Diferencia con «Imprimir»: posiciones dentro de ~0,4 pt; el texto sale idéntico.
- 2026-12-09 Título del PDF = nombre del archivo (Acrobat mostraba «Diseñador y Editor…»): en «Imprimir» se cambia `document.title` en `beforeprint` y se restaura en `afterprint`; en el PDF directo, `setTitle`.
- 2026-12-09 Importar PDF: el PDF directo guarda en sus propiedades (`/CVAPPData`, invisible) los datos del CV que se ven en la hoja + la configuración + la foto, así se recupera exacto. Para otros PDF, lectura aproximada con pdf.js (títulos de sección, negritas por nombre de fuente o por grosor del trazo, fechas, «|», columnas). «Sólo Texto» no toca el formato. Los PDF escaneados no se pueden leer (sin OCR).
- 2026-12-09 .zip de «Guardar CV» armado a mano (sin librería, método «guardado» sin compresión: el PDF y el .docx ya vienen comprimidos), nombres en UTF-8. Nombre `…_pdf.zip` / `…_docx.zip` para que no se pisen los dos formatos. Se bajan 2 archivos (el suelto y el .zip); si el navegador bloquea la 2.ª descarga, queda el botón en el panel.
- 2026-12-09 Orden de lectura del PDF: en la copia que se imprime (`#print-pages`, función `flattenForPrint`) se quitan los controles ocultos que flotan y los ítems `position:relative` sin desplazamiento pasan a `static` — Chrome guarda el texto del PDF en el orden en que pinta y pinta los posicionados al final; como cada ítem (`.editable-item`, `.row-item`) era relative y los títulos no, quedaban todos los títulos primero. Se hizo solo en la copia de impresión para no tocar la edición.

## 5. Datos técnicos de esta app
- Archivos principales: `CVAPP.html` (la app), `CVAPP2.html`, `CV1.html` e `index.html` (otras variantes; comparten el número de versión), JSON de ejemplo.
- Cómo se publica: push a `main` con `[major]` / `[minor]` / `[patch]` en el commit → `release.yml` crea tag y Release → dispara `pages.yml` (Pages se publica al publicar una Release). Antes de subir, escribir el número nuevo en el `<meta name="app-version">` de los 4 HTML.
- PDF directo: `exportPDF()` → `cvxCollectRuns` (texto por renglón, en orden visual con `order` CSS), `cvxLoadFaces` (Fontsource: TTF, si no WOFF de npm/unpkg), `cvxEmbedFace` (fuente TrueType WinAnsi armada a mano, sin fontkit), `cvxDrawRunFace` (renglón entero o palabra por palabra si está justificado), `cvxReimportData`.
- Guardar CV: `saveCVAs(fmt)` → `exportPDF()` / `exportDOCX()` (devuelven `{blob,name}`, ya no descargan solos) → descarga suelta + `cvBundleZip()` (`makeZip`, `crc32`) con `cvDataJson()` y `cvConfigJson()` (los mismos JSON que «Exportar Datos» y «Exportar Configuración del Editor»).
- Word: `exportDOCX()`; en ATS, `asp` (alto de renglón), `asz` (tamaño), `atsContactRows` y la fuente: `docxFonts` → `cvxFontTtf` + `cvxNameTtf` (corrige nombre y negrita) → `docxFontParts` (reescribe `fontTable.xml` y `settings.xml` con `overrides` de docx.js 9.6.1; solo admite texto, los binarios van por la opción `fonts`).
- Fuentes y ATS: con «Imprimir / PDF», de las 5 fuentes solo Lato queda incrustada como fuente; las otras 4 llegan de Google Fonts como variables y Chrome las dibuja letra por letra (Type 3; se leen bien igual). Con «Guardar CV → PDF» quedan bien las 5, pero el fondo es una imagen de página completa.
- Importar PDF: `importPDF()` → `loadPdfJs()` (pdfjs-dist 6.2.108 por CDN; respaldo 4.10.38 legacy) → `pdfReadCvappData` o `pdfParseGeneric` → `applyPdfImport` (pasa por `normalizeImport` y `sanitizeConfig`, como los JSON).
- Impresión/PDF: `buildPrint()` (evento `beforeprint`) arma `#print-pages` con una copia de `#cv-paper` por hoja A4, desplazada `-k*297mm`; `flattenForPrint()` la deja en orden de lectura.
- Cómo se prueba (entorno de Claude): scripts listos en `pruebas/pdf/` (ver su README: exportar PDF directo y nativo, comparar, importar, `test_zip.mjs` para el .zip, `test_ats.mjs` para fechas y hojas del Word en ATS). No hay salida al CDN de Tailwind; se compila el CSS con `tailwindcss` 4 de `/opt/npm-tools` (clases sacadas del propio HTML) y se inyecta interceptando `cdn.tailwindcss.com` con Playwright + `/usr/bin/google-chrome`; después `setLayout('ats')`, `buildPrint()`, `page.pdf()` y `pdftotext -raw` (orden guardado) para ver el orden; `pdftoppm` + comparación de imágenes para confirmar que no cambió el aspecto.
- Releases: según `ESTANDAR-VERSIONES.md` del repo home.
