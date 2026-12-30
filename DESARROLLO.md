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
| Última versión (Release) | v0.24.3 — 2026-12-30 |
| Se conecta con | ninguno (en localStorage guarda solo la configuración del Editor, no el CV: al abrir muestra el de ejemplo; exporta JSON, PDF, .docx y .zip; importa JSON y PDF) |
| Dispositivos viejos (Android 5/6) | No aplica (sin APK) |
| Guías del repo home que aplican | ESTANDAR-VERSIONES.md |

## 2. Etapa actual
**Etapa 1.5 — 2 columnas: barra lateral más larga que la hoja** — hecha en v0.24.3.
- En curso: faltan las pruebas del usuario (v0.24.3, v0.24.2, v0.24.1, v0.24.0, v0.23.2 y v0.23.1).
- Consulta abierta: versiones de CV guardadas en la app sin datos personales (pendiente 1; falta que el usuario elija alternativa).

## 3. Pendientes (en orden: el primero es la próxima tarea)
1. «Mis versiones» (consulta del 2026-12-30, no programar hasta que el usuario elija alternativa): guardar en la app hasta 10 versiones del CV con todo su contenido y configuración, **sin** datos personales, y elegir cuál abrir al entrar.
   - Quedan fuera de lo guardado: nombre, valores del contacto (se guarda qué datos se muestran, su orden e ícono), foto y referencias. Van en un archivo propio del usuario, que se carga al exportar y vive solo en memoria mientras la pestaña está abierta.
   - A (recomendada): versiones + archivo de datos personales que se vuelve a leer con un toque (File System Access API: se guarda cuál es el archivo, no lo que dice; sin soporte, selector común) + aviso al exportar si faltan los datos + copia de respaldo de todas las versiones + sin datos personales en la copia temporal (`saveRecoveryBackup`). B (liviana): solo versiones + selector común. C: A + comparar versiones y copiar una sección a otras.
   - Listo cuando: abrir una versión, cargar los datos y guardar el PDF da el mismo PDF que antes de guardarla, y en el almacenamiento del navegador no queda ningún dato personal.
2. Prueba del usuario (v0.24.3): en 2 columnas, con muchas habilidades, que lo que no entra en la hoja 1 siga en la 2 debajo del nombre, en la Vista Previa y en los dos PDF; escribir, agregar y arrastrar un ítem que quedó en la hoja 2.
3. Prueba del usuario (v0.24.2 y v0.24.1): con un CV en «1 Col. ATS» y fuente Lato, Guardar CV → PDF y → Word, y abrir el .docx en Word: mismas hojas, letra Lato aunque no esté instalada, ninguna fecha partida, un dato de contacto por renglón y ningún «|» en el titular (con varios puestos se ve «/»; al pasar a 1 o 2 columnas vuelve el «|»).
4. Prueba del usuario (v0.24.0): con CVAPP abierto, al salir una Release nueva aparece el aviso (al volver a la pestaña o a los 30 min); al abrirlo después carga solo la última (una vez por versión, si no se tocó nada en los primeros 8 s).
5. Prueba del usuario (v0.23.2): Guardar CV → PDF y → Word; confirmar que bajan las 2 descargas (si el navegador pregunta por «varios archivos», Permitir), abrir el .zip y reimportar los 2 .json (Importar Datos / Importar Configuración del Editor).
6. Prueba del usuario (v0.23.1): Guardar CV → PDF y abrirlo en Acrobat junto al de Imprimir/PDF (tipografía, grosor y título = nombre del archivo). Copiar y pegar el texto (orden ATS).
7. Probar «Importar PDF» con: un PDF guardado con «Guardar CV → PDF» (tiene que volver exacto), uno de «Imprimir/PDF» de 2 columnas y 2 hojas (sin nada repetido y con todos los puestos) y un CV ajeno (Word u otro sitio); anotar qué secciones se leyeron mal.
8. Si un ATS real sigue leyendo mal: revisar los «|» que quedan (experiencia, educación e idiomas) y la exportación .docx del modo ATS.
9. Word de 1 y 2 columnas: con el CV de ejemplo ocupa 2 hojas y el PDF, 1 (ya pasaba; no se tocó en v0.24.1). Serviría la misma receta del ATS (`asp`, `asz` y fuente incrustada).
10. Ordenar las Releases viejas (opcional): v0.20 sin Release; v0.21 y v0.22 en el mismo commit; v0.22b sin descripción.
- Dudas abiertas / bugs conocidos:
  - Importar PDF sin etiquetas (ej. pasado por otro programa): un titular que incluye un lugar, un teléfono o «GitHub» se sigue leyendo como contacto.
  - Importar PDF ajeno: el interlineado y el espaciado entre secciones no se leen (se mantienen los actuales); fuentes fuera de las 5 del editor tampoco.
  - 2 columnas: un solo ítem de la barra más alto que una hoja entera no se corta; sigue de largo y puede partirse un renglón en el cambio de hoja.
  - CV1.html tiene el mismo `.editable-item{position:relative}` pero imprime de otra forma (sin `#print-pages`); no se revisó.

## 4. Decisiones vigentes
- 2026-12-30 (v0.24.3) Barra lateral más larga que la hoja: sigue en la hoja siguiente, no se achica sola (el tamaño de letra lo decide el usuario). Se corta entre renglones, con 2 de cada lado como mínimo; si no, pasa la sección entera. Si la sección sigue, se repite su título con «(cont.)». En la última hoja de la barra se repiten arriba, si entran, las secciones que ya salieron enteras (el contacto primero), y las hojas que sobran repiten la barra con las secciones enteras que entren: se mantiene el pedido de repetir la columna en cada hoja. Si la barra entra en la hoja no cambia nada (PDF idéntico al de la v0.24.2). Si agrega hojas, el contador dice «(por la barra lateral)».
- 2026-12-28 (v0.24.2) Encabezado del formato ATS, opción C elegida por el usuario: ningún «|» en el titular ni en el contacto, porque es el separador típico del contacto y un ATS puede tomar un puesto por uno de esos datos. Varios puestos separados con «|» se muestran con «/» (pantalla, PDF y Word), pero el dato conserva el «|», que usan los otros formatos; cada puesto va entero (si no entra, pasa al renglón siguiente). Contacto: un dato por renglón; en Word, un párrafo por dato. Ocupa 2 o 3 renglones más: el CV de prueba necesita 13px en vez de 13,5px para seguir en 2 hojas. Recomendación de uso: un solo puesto en el titular, el del aviso, y los demás en la primera oración del Perfil.
- 2026-12-28 (v0.24.2) Importar PDF: nombre y titular salen de las etiquetas del PDF (H1 y H2, que Chrome agrega al imprimir) y, si no hay, del estilo; el «|» solo no decide. En 2 columnas cada columna se lee de corrido y la copia de la barra lateral de las hojas 2 en adelante no se lee (va al final de cada hoja y empieza con «(cont.)»: no cambiar ese texto sin ajustar el importador).
- 2026-12-28 Formato ATS, fechas enteras: el renglón corta después del «|» (`<wbr>` en `atsSep()`) y el período no se parte (`whitespace-nowrap`). Antes el final de la fecha quedaba pegado al dato siguiente («2000 -» / «2009 | Graduado») y un lector línea por línea la perdía.
- 2026-12-28 Word del formato ATS con las mismas hojas que el PDF: alto de renglón calculado desde el CSS, en twips y «al menos» (los múltiplos dependen de la fuente); tamaño a medio punto con las letras apenas más juntas si Word redondea para arriba; cada puesto entero en la hoja; titular en los renglones de la Vista Previa; fuente incrustada (normal y negrita). Probado con LibreOffice en 40 combinaciones de fuente y tamaño: mismas hojas que el PDF, o una menos. Los Word de 1 y 2 columnas no cambiaron.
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
- Titular ATS: `atsTitle` lo dibuja (cada puesto en un `span[data-job]`, las barras de la app en `span[data-sep]`); al salir del campo, `saveAtsTitle` → `atsTitleRead` vuelve esas barras a «|». Mientras se edita es texto corrido (`.ats-title:focus`).
- Word: `exportDOCX()`; en ATS, `asp` (alto de renglón), `asz` (tamaño), `atsTitleRows` (renglones del titular) y la fuente: `docxFonts` → `cvxFontTtf` + `cvxNameTtf` (corrige nombre y negrita) → `docxFontParts` (reescribe `fontTable.xml` y `settings.xml` con `overrides` de docx.js 9.6.1; solo admite texto, los binarios van por la opción `fonts`).
- Fuentes y ATS: con «Imprimir / PDF», de las 5 fuentes solo Lato queda incrustada como fuente; las otras 4 llegan de Google Fonts como variables y Chrome las dibuja letra por letra (Type 3; se leen bien igual). Con «Guardar CV → PDF» quedan bien las 5, pero el fondo es una imagen de página completa.
- Importar PDF: `importPDF()` → `loadPdfJs()` (pdfjs-dist 6.2.108 por CDN; respaldo 4.10.38 legacy) → `pdfReadCvappData` o `pdfParseGeneric` (`pdfHeadTags`: etiquetas; `pdfJoinTitle`: renglones del titular; `pdfFlow`: columnas) → `applyPdfImport` (pasa por `normalizeImport` y `sanitizeConfig`, como los JSON).
- Barra lateral en 2 columnas: `_paginate()` → `flowSidebar()`. Los ítems son siempre los de verdad (editables): se los empuja con `margin-top` (sección entera) o con un separador que lleva el título «(cont.)»; no se mueven de lugar en el HTML, porque se perdería el foco al escribir. El fondo es un recuadro por hoja, detrás del texto (`z-index:-1`; `side-iso` en la hoja para que no lo tape el blanco). El nombre y las copias van `absolute`, al final del texto del PDF: de eso depende el importador.
- Impresión/PDF: `buildPrint()` (evento `beforeprint`) arma `#print-pages` con una copia de `#cv-paper` por hoja A4, desplazada `-k*297mm`; `flattenForPrint()` la deja en orden de lectura.
- Cómo se prueba (entorno de Claude): scripts listos en `pruebas/pdf/` (ver su README: exportar PDF directo y nativo, comparar, importar, `test_zip.mjs` para el .zip, `test_ats.mjs` para fechas y hojas del Word en ATS, `test_encabezado.mjs` para titular, contacto e importación, `test_lateral*.mjs` para la barra lateral larga). No hay salida al CDN de Tailwind; se compila el CSS con `tailwindcss` 4 de `/opt/npm-tools` (clases sacadas del propio HTML) y se inyecta interceptando `cdn.tailwindcss.com` con Playwright + `/usr/bin/google-chrome`; después `setLayout('ats')`, `buildPrint()`, `page.pdf()` y `pdftotext -raw` (orden guardado) para ver el orden; `pdftoppm` + comparación de imágenes para confirmar que no cambió el aspecto.
- Releases: según `ESTANDAR-VERSIONES.md` del repo home.
