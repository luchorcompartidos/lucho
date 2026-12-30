# CHANGELOG — CVAPP

> Una línea por versión, lo más nuevo arriba. El detalle de cada versión está en las Releases de GitHub.

- v0.24.5 2026-12-30 — «En todos tus equipos»: versiones y datos personales sincronizados con el Google Drive del usuario (carpeta oculta). Se conecta con un toque, sube con «Guardar» y trae solo lo que cambió en otro equipo; guarda sin internet y sube después; los borrados también viajan; si la misma versión cambió en dos equipos quedan las dos para comparar. En el navegador siguen sin quedar datos personales. En el celular: al abrir una versión va directo al CV, barra con «Guardar» y un solo toque alcanza aunque se esté escribiendo.
- v0.24.4 2026-12-30 — «Mis versiones»: hasta 10 CV guardados en el navegador sin nombre, contacto, foto ni referencias; elegir cuál abrir al entrar, respaldo en un archivo, comparar y copiar partes a otras. «Mis datos personales» en un archivo propio que se relee con un toque; aviso al exportar si faltan. La copia temporal ya no lleva datos personales. Los renglones escritos con Enter no se pierden al redibujar (Perfil y demás campos, también en Word). «EXPORTAR / IMPORTAR Datos Personales» ahora se llama «Datos del CV».
- v0.24.3 2026-12-30 — 2 columnas: si la barra lateral es más larga que la hoja, sigue en la siguiente debajo del nombre (antes se perdía con 1 hoja o se encimaba con 2 o más), en la Vista Previa, «Imprimir / PDF» y «Guardar CV → PDF». «Achicar» y «Optimizar tamaño» ahora cuentan la barra. Importar PDF lee la barra repartida en varias hojas.
- v0.24.2 2026-12-28 — Formato ATS: titular sin «|» (varios puestos se separan con «/» y ninguno se parte) y un dato de contacto por renglón, igual en PDF y Word; el botón de borrar un contacto ya no tapa el titular. Importar PDF: lee bien un titular con «|» y, en CV de 2 o más hojas, no repite la barra lateral ni pierde puestos.
- v0.24.1 2026-12-28 — Formato ATS: las fechas ya no se parten en dos renglones y el Word ocupa las mismas hojas que el PDF, con la fuente del CV incrustada.
- v0.24.0 2026-12-12 — Bloque de versión nuevo (`plantilla/version-bloque.html`) en los 4 HTML: recarga sola al abrir si llegó una copia vieja (8 s, sin tocar, una vez por versión), texto de web instalada y consulta cada 30 min. Migrado a CLAUDE.md.
- v0.23.2 2026-12-09 — Guardar CV baja además un .zip con el PDF/.docx + _DatosCV.json + _ConfiguracionCV.json.
- v0.23.1 2026-12-09 — Guardar CV → PDF con la fuente real del CV (igual a Imprimir), título del PDF = nombre del archivo, Importar PDF (Completa / Sólo Texto).
- v0.23.0 2026-12-09 — PDF con el texto en orden de lectura (ATS y copiar/pegar), sin cambios visibles.
  (v0.23.x: Release Patch por pedido del usuario aunque son funciones nuevas.)
- v0.22.2 2026-11-18 — aviso de versión: reconsulta GitHub y mensajes más precisos.
- v0.22.1 2026-11-17 — estándar de versiones en los 4 HTML.
- v0.21 / v0.22 / v0.22b 2026-11-13 — formato ATS cargado en el repo (desde CVAPP_v0_19-PS-ATS) y publicación con GitHub Pages.
- v0.15–v0.19 2026-10 — mejoras del editor (historial fijo, zoom, 2.ª página, Vista Previa igual al PDF) y formato ATS (una columna, fechas MM/AAAA, .docx igual al PDF).
