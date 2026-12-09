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
| Última versión (Release) | v0.23.0 — 2026-12-09 |
| Se conecta con | ninguno (datos en localStorage; exporta/importa JSON, PDF y .docx) |
| Dispositivos viejos (Android 5/6) | No aplica (sin APK) |

## 2. Etapa actual
**Etapa 1.0 — PDF legible por los ATS**
- Objetivo de la etapa: que el PDF de «Imprimir/PDF» tenga el texto en orden de lectura (cada título de sección seguido de su contenido), para los filtros ATS y para copiar y pegar.
- Hecho hasta ahora: causa encontrada y arreglada en la v0.23.0 (ver Decisiones). Verificado con Chrome sin pantalla: modos ATS, 1 columna y 2 columnas, y CV de 2 páginas; el PDF se ve idéntico (comparado píxel a píxel) y el texto sale en orden.
- En curso: falta la prueba del usuario en su equipo (imprimir desde la app, copiar todo el texto del PDF en Acrobat y pegarlo).

## 3. Próximos pasos
1. Prueba del usuario: Imprimir/PDF en modo ATS → abrir en Acrobat → seleccionar todo, copiar y pegar → cada título tiene que quedar arriba de su contenido.
2. Si un ATS real sigue leyendo mal: revisar los «|» entre datos (podrían ir como texto plano en lugar de elementos aparte) y la exportación .docx del modo ATS.
3. Ordenar las Releases viejas (opcional): v0.20 sin Release; v0.21 y v0.22 en el mismo commit; v0.22b sin descripción.

## 4. Decisiones tomadas
- 2026-11-17 Estándar de versiones de la caja de apps (número en el HTML, Changelog desde Releases, aviso de versión nueva) — en los 4 HTML del repo, con un solo número de versión.
- 2026-12-09 Orden de lectura del PDF: en la copia que se imprime (`#print-pages`, función `flattenForPrint`) se quitan los controles ocultos que flotan y los ítems `position:relative` sin desplazamiento pasan a `static` — Chrome guarda el texto del PDF en el orden en que pinta y pinta los posicionados al final; como cada ítem (`.editable-item`, `.row-item`) era relative y los títulos no, quedaban todos los títulos primero. Se hizo solo en la copia de impresión para no tocar la edición.

## 5. Pendientes / dudas abiertas
- [ ] Resultado de la prueba del usuario con el PDF de la v0.23.0.
- [ ] CV1.html tiene el mismo `.editable-item{position:relative}` pero imprime de otra forma (sin `#print-pages`); no se revisó.

## 6. Datos técnicos clave
- Archivos principales: `CVAPP.html` (la app), `CVAPP2.html`, `CV1.html` e `index.html` (otras variantes; comparten el número de versión), JSON de ejemplo.
- Cómo se publica: push a `main` con `[major]` / `[minor]` / `[patch]` en el commit → `release.yml` crea tag y Release → dispara `pages.yml` (Pages se publica al publicar una Release). Antes de subir, escribir el número nuevo en el `<meta name="app-version">` de los 4 HTML.
- Impresión/PDF: `buildPrint()` (evento `beforeprint`) arma `#print-pages` con una copia de `#cv-paper` por hoja A4, desplazada `-k*297mm`; `flattenForPrint()` la deja en orden de lectura.
- Cómo se prueba (entorno de Claude): no hay salida al CDN de Tailwind; se compila el CSS con `tailwindcss` 4 de `/opt/npm-tools` (clases sacadas del propio HTML) y se inyecta interceptando `cdn.tailwindcss.com` con Playwright + `/usr/bin/google-chrome`; después `setLayout('ats')`, `buildPrint()`, `page.pdf()` y `pdftotext -raw` (orden guardado) para ver el orden; `pdftoppm` + comparación de imágenes para confirmar que no cambió el aspecto.
- Releases: según `ESTANDAR-VERSIONES.md` del repo home.

## 7. Historial (resumido)
- v0.15–v0.19 2026-10 — mejoras del editor (historial fijo, zoom, 2.ª página, Vista Previa igual al PDF) y formato ATS (una columna, fechas MM/AAAA, .docx igual al PDF).
- v0.21 / v0.22 / v0.22b 2026-11-13 — formato ATS cargado en el repo (desde CVAPP_v0_19-PS-ATS) y publicación con GitHub Pages.
- v0.22.1 2026-11-17 — estándar de versiones en los 4 HTML.
- v0.22.2 2026-11-18 — aviso de versión: reconsulta GitHub y mensajes más precisos.
- v0.23.0 2026-12-09 — PDF con el texto en orden de lectura (ATS y copiar/pegar), sin cambios visibles.

---
*Al cerrar cada sesión: actualizar secciones 1, 2, 3 y 7, y subir el archivo al repo.*
