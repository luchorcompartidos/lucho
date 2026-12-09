# DESARROLLO — CVAPP (Diseñador y Editor Interactivo de CV - Estándar Argentina)

> Archivo para retomar el trabajo en un chat nuevo.
> Uso: *"Seguimos con CVAPP, etapa [X.Y]. Leé `DESARROLLO.md` del repo luchorcompartidos/lucho."*
> Mantenerlo corto (idealmente menos de 1 página). Lo viejo va resumido en "Historial".
> Si crece mucho (más de ~30 KB), pasar el detalle a un `DESARROLLO-TECNICO.md` y dejar acá solo el resumen.

---

## 1. Ficha rápida
| Campo | Valor |
|---|---|
| App | CVAPP — Diseñador y Editor Interactivo de CV (Estándar Argentina) |
| Repo | luchorcompartidos/lucho |
| URL publicada | https://luchorcompartidos.github.io/lucho/CVAPP |
| Tipo | Web HTML (un solo archivo, Tailwind por CDN) |
| Estado | En uso |
| Última versión (Release) | v0.23.2 — 2026-12-09 |
| Se conecta con | ninguno (datos en localStorage; exporta JSON, PDF, .docx y .zip; importa JSON y PDF) |
| Dispositivos viejos (Android 5/6) | No aplica (sin APK) |

## 2. Etapa actual
**Etapa 1.2 — «Guardar CV» con .zip (archivo + Datos + Configuración)**
- Objetivo de la etapa: que cada «Guardar CV» deje, además del PDF o .docx, un .zip con todo lo necesario para retomar ese CV.
- Hecho en la v0.23.2: «Guardar CV → PDF / Word» baja el archivo y además `CV-Nombre_pdf.zip` (o `_docx.zip`) con: el mismo archivo, `CV-Nombre_DatosCV.json` (igual a «Exportar Datos») y `CV-Nombre_ConfiguracionCV.json` (igual a «Exportar Configuración del Editor»). El panel de descarga suma «Descargar el .zip de nuevo». Verificado con Chrome sin pantalla (`pruebas/pdf/test_zip.mjs`): zip sin errores y archivo idéntico al descargado suelto.
- Etapa 1.1 (v0.23.1, PDF directo igual a «Imprimir» + Importar PDF): sigue pendiente la prueba del usuario.
- En curso: falta la prueba del usuario en su equipo.

## 3. Próximos pasos
1. Prueba del usuario (v0.23.2): Guardar CV → PDF y → Word; confirmar que bajan las 2 descargas (si el navegador pregunta por «varios archivos», Permitir), abrir el .zip y reimportar los 2 .json (Importar Datos / Importar Configuración del Editor).
2. Prueba del usuario (v0.23.1): Guardar CV → PDF y abrirlo en Acrobat junto al de Imprimir/PDF (tipografía, grosor y título = nombre del archivo). Copiar y pegar el texto (orden ATS).
3. Probar «Importar PDF» con: un PDF guardado con «Guardar CV → PDF» (tiene que volver exacto), uno de «Imprimir/PDF» y un CV ajeno (Word u otro sitio); anotar qué secciones se leyeron mal.
4. Si un ATS real sigue leyendo mal: revisar los «|» entre datos y la exportación .docx del modo ATS.
5. Ordenar las Releases viejas (opcional): v0.20 sin Release; v0.21 y v0.22 en el mismo commit; v0.22b sin descripción.

## 4. Decisiones tomadas
- 2026-11-17 Estándar de versiones de la caja de apps (número en el HTML, Changelog desde Releases, aviso de versión nueva) — en los 4 HTML del repo, con un solo número de versión.
- 2026-12-09 PDF directo sin el diálogo de impresión: el navegador no deja guardar como PDF sin ese diálogo, así que «Guardar CV → PDF» se arma con pdf-lib: fondo, líneas, íconos y foto como imagen PNG a 3x (sin pérdida; antes JPEG a 2x) y el texto encima con la MISMA fuente del CV (archivo TrueType de Fontsource, igual al de Google Fonts, en el grosor que elige el navegador), en el orden visual de lectura. Si la fuente no se puede descargar, Helvetica como antes. Diferencia con «Imprimir»: posiciones dentro de ~0,4 pt; el texto sale idéntico.
- 2026-12-09 Título del PDF = nombre del archivo (Acrobat mostraba «Diseñador y Editor…»): en «Imprimir» se cambia `document.title` en `beforeprint` y se restaura en `afterprint`; en el PDF directo, `setTitle`.
- 2026-12-09 Importar PDF: el PDF directo guarda en sus propiedades (`/CVAPPData`, invisible) los datos del CV que se ven en la hoja + la configuración + la foto, así se recupera exacto. Para otros PDF, lectura aproximada con pdf.js (títulos de sección, negritas por nombre de fuente o por grosor del trazo, fechas, «|», columnas). «Sólo Texto» no toca el formato. Los PDF escaneados no se pueden leer (sin OCR).
- 2026-12-09 Release Patch (pedido del usuario) aunque son funciones nuevas.
- 2026-12-09 .zip de «Guardar CV» armado a mano (sin librería, método «guardado» sin compresión: el PDF y el .docx ya vienen comprimidos), nombres en UTF-8. Nombre `…_pdf.zip` / `…_docx.zip` para que no se pisen los dos formatos. Se bajan 2 archivos (el suelto y el .zip); si el navegador bloquea la 2.ª descarga, queda el botón en el panel.
- 2026-12-09 Orden de lectura del PDF: en la copia que se imprime (`#print-pages`, función `flattenForPrint`) se quitan los controles ocultos que flotan y los ítems `position:relative` sin desplazamiento pasan a `static` — Chrome guarda el texto del PDF en el orden en que pinta y pinta los posicionados al final; como cada ítem (`.editable-item`, `.row-item`) era relative y los títulos no, quedaban todos los títulos primero. Se hizo solo en la copia de impresión para no tocar la edición.

## 5. Pendientes / dudas abiertas
- [ ] Resultado de la prueba del usuario con el PDF de la v0.23.0 y la v0.23.1 (PDF directo e Importar PDF) y con el .zip de la v0.23.2.
- [ ] Importar PDF ajeno: el interlineado y el espaciado entre secciones no se leen (se mantienen los actuales); fuentes fuera de las 5 del editor tampoco.
- [ ] CV1.html tiene el mismo `.editable-item{position:relative}` pero imprime de otra forma (sin `#print-pages`); no se revisó.

## 6. Datos técnicos clave
- Archivos principales: `CVAPP.html` (la app), `CVAPP2.html`, `CV1.html` e `index.html` (otras variantes; comparten el número de versión), JSON de ejemplo.
- Cómo se publica: push a `main` con `[major]` / `[minor]` / `[patch]` en el commit → `release.yml` crea tag y Release → dispara `pages.yml` (Pages se publica al publicar una Release). Antes de subir, escribir el número nuevo en el `<meta name="app-version">` de los 4 HTML.
- PDF directo: `exportPDF()` → `cvxCollectRuns` (texto por renglón, en orden visual con `order` CSS), `cvxLoadFaces` (Fontsource: TTF, si no WOFF de npm/unpkg), `cvxEmbedFace` (fuente TrueType WinAnsi armada a mano, sin fontkit), `cvxDrawRunFace` (renglón entero o palabra por palabra si está justificado), `cvxReimportData`.
- Guardar CV: `saveCVAs(fmt)` → `exportPDF()` / `exportDOCX()` (devuelven `{blob,name}`, ya no descargan solos) → descarga suelta + `cvBundleZip()` (`makeZip`, `crc32`) con `cvDataJson()` y `cvConfigJson()` (los mismos JSON que «Exportar Datos» y «Exportar Configuración del Editor»).
- Importar PDF: `importPDF()` → `loadPdfJs()` (pdfjs-dist 6.2.108 por CDN; respaldo 4.10.38 legacy) → `pdfReadCvappData` o `pdfParseGeneric` → `applyPdfImport` (pasa por `normalizeImport` y `sanitizeConfig`, como los JSON).
- Impresión/PDF: `buildPrint()` (evento `beforeprint`) arma `#print-pages` con una copia de `#cv-paper` por hoja A4, desplazada `-k*297mm`; `flattenForPrint()` la deja en orden de lectura.
- Cómo se prueba (entorno de Claude): scripts listos en `pruebas/pdf/` (ver su README: exportar PDF directo y nativo, comparar, importar, `test_zip.mjs` para el .zip). No hay salida al CDN de Tailwind; se compila el CSS con `tailwindcss` 4 de `/opt/npm-tools` (clases sacadas del propio HTML) y se inyecta interceptando `cdn.tailwindcss.com` con Playwright + `/usr/bin/google-chrome`; después `setLayout('ats')`, `buildPrint()`, `page.pdf()` y `pdftotext -raw` (orden guardado) para ver el orden; `pdftoppm` + comparación de imágenes para confirmar que no cambió el aspecto.
- Releases: según `ESTANDAR-VERSIONES.md` del repo home.

## 7. Historial (resumido)
- v0.15–v0.19 2026-10 — mejoras del editor (historial fijo, zoom, 2.ª página, Vista Previa igual al PDF) y formato ATS (una columna, fechas MM/AAAA, .docx igual al PDF).
- v0.21 / v0.22 / v0.22b 2026-11-13 — formato ATS cargado en el repo (desde CVAPP_v0_19-PS-ATS) y publicación con GitHub Pages.
- v0.22.1 2026-11-17 — estándar de versiones en los 4 HTML.
- v0.22.2 2026-11-18 — aviso de versión: reconsulta GitHub y mensajes más precisos.
- v0.23.0 2026-12-09 — PDF con el texto en orden de lectura (ATS y copiar/pegar), sin cambios visibles.
- v0.23.1 2026-12-09 — Guardar CV → PDF con la fuente real del CV (igual a Imprimir), título del PDF = nombre del archivo, Importar PDF (Completa / Sólo Texto).
- v0.23.2 2026-12-09 — Guardar CV baja además un .zip con el PDF/.docx + _DatosCV.json + _ConfiguracionCV.json.

---
*Al cerrar cada sesión: actualizar secciones 1, 2, 3 y 7, y subir el archivo al repo.*
