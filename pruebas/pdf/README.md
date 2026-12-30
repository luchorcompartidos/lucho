# Pruebas de PDF (Guardar CV → PDF, Imprimir/PDF e Importar PDF)

Entorno sin internet: `harness.mjs` sirve `CVAPP.html` y todas las librerías y fuentes desde archivos locales
(Playwright + `/usr/bin/google-chrome`, módulos de `/opt/npm-tools/node_modules`).

Preparar (una vez por sesión), desde esta carpeta:
1. `python3 mkfonts.py` → arma `fonts/` (Inter y Roboto en TTF y WOFF, subconjunto latin, como los de Fontsource) y la foto de prueba.
2. `node tw.mjs ../../CVAPP.html tw.css` → CSS de Tailwind compilado con las clases del HTML.
3. `mkdir -p out`

Probar:
- `node test_export.mjs 2-col` (o `ats`, `1-col`; 3.er argumento opcional: fuente, ej. `"'Roboto', sans-serif"`):
  genera `out/<diseño>-direct.pdf` (Guardar CV → PDF) y `out/<diseño>-native.pdf` (Imprimir/PDF de Chrome).
  `NOTTF=1` prueba la descarga WOFF; `NOFONTS=1`, el respaldo con Helvetica.
  Comparar: `pdffonts`, `pdfinfo` (título), `pdftotext -raw` (orden del texto) y `pdftoppm` + diferencia de imágenes.
- `node test_import.mjs out/2-col-direct.pdf full` (o `text`): importa el PDF y compara campo por campo con el CV de ejemplo.
- `node mkforeign.mjs` → `out/foreign.pdf`, un CV con otra estructura para probar la lectura genérica.
- `node test_zip.mjs pdf` (o `docx`): «Guardar CV» desde la v0.23.2 → deja en `out/` el archivo suelto y el `.zip`; revisar con `unzip -l` / `unzip -t` y `cmp` entre el archivo del .zip y el suelto.
- `node test_ats.mjs`: formato ATS con un CV de 2 hojas, en 2 fuentes y 4 tamaños: ninguna fecha partida en el PDF y Word sin más hojas que el PDF (lo mide con LibreOffice). Termina en `OK` o `REVISAR`.
- `node test_encabezado.mjs`: titulares difíciles en los 3 diseños, con un CV de 2 hojas: en ATS, ningún «|» y un dato de contacto por renglón; al importar el PDF vuelven el titular, el contacto y todos los puestos, sin repetidos. Termina en `OK` o `REVISAR`.
- `node test_lateral.mjs` (opcional: un filtro, ej. `larga-h2`, y `native` o `direct`): 2 columnas con la barra lateral más larga que la hoja, con la columna derecha en 1, 2 y 3 hojas, en «Imprimir / PDF» y «Guardar CV → PDF»: ningún texto perdido, cortado ni encimado. Termina en `OK` o `REVISAR`.
- `node test_lateral_barrido.mjs`: lo mismo en pantalla, en 544 combinaciones (menos de 1 minuto). `node test_lateral_import.mjs`: al importar esos PDF vuelve todo, una sola vez y en su sección.
- `node test_versiones.mjs` (opcional: un filtro, ej. `2-col` o `ats-archivo`): «Mis versiones» en los 3 diseños: guarda la versión y los datos, recarga, abre, carga los datos y compara los dos PDF (imagen y texto) con los de antes; revisa que en localStorage, sessionStorage, IndexedDB, caché y cookies no quede ningún dato personal. Tarda unos 5 minutos. El selector de archivos real del navegador no se puede probar sin ventana: se reemplaza por un archivo simulado.
- `node test_versiones_uso.mjs`: el resto (cambiar de versión, tope, pin, respaldo, comparar, copiar, deshacer, avisos, archivos dañados). Los dos terminan en `OK` o `REVISAR`.
- `node test_drive.mjs` (opcional: uno o más casos, ej. `choque` o `ida-y-vuelta,permiso`; los que siguen a `ida-y-vuelta` hasta `otra-cuenta` lo necesitan antes): sincronización con Google Drive entre una PC y un celular. `drive_simulado.mjs` levanta un servidor HTTPS local que hace de CVAPP, de la ventana de permiso de Google y de la API de Drive (con CORS, permisos vencidos, errores y listas atrasadas); cada equipo es un Chrome aparte. Tarda unos 5 minutos y termina en `OK` o `REVISAR`. No prueba la cuenta real.
- Para comparar con otra versión: `CVAPP_DIR=/carpeta/con/el/CVAPP.html/anterior node test_….mjs`. La consola muestra muchos avisos de estilos: filtrar con `| grep -E "^(ok|MAL|OK|REVISAR|PAGEERR)"`.
- `python3 esc.py archivo.js`: pasa a `\uXXXX` los caracteres invisibles (la herramienta de escritura los convierte en caracteres reales).
