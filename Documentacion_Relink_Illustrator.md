# Relink Automático de Recursos — Adobe Illustrator

Script: `Relink_Recursos_Illustrator.jsx`

---

## Documentación Técnica (Para Desarrolladores y Mantenedores)

### Descripción general

Script en ExtendScript (`.jsx`) para Adobe Illustrator que automatiza el relink de todos los recursos vinculados (placed items) de un documento activo, buscándolos por nombre de archivo dentro de una carpeta seleccionada por el usuario.

### Requisitos

- Adobe Illustrator (cualquier versión con soporte de ExtendScript / ExtendScript Toolkit — CC en adelante).
- Los recursos deben estar **vinculados (linked)**, no embebidos. Los recursos embebidos no tienen archivo externo asociado, por lo que el script los ignora.
- El script no valida tipos de archivo (JPG, PNG, AI, EPS, PDF, PSD, TIFF, etc.) — cualquier `PlacedItem` con propiedad `.file` es candidato a relink.

### Arquitectura del script

1. **Selección de carpeta destino**
   `Folder.selectDialog()` — devuelve un objeto `Folder` o `null` si el usuario cancela.

2. **Indexado recursivo**
   Función `indexFolder(f)`: recorre `f.getFiles()`, y para cada `Folder` encontrado se llama recursivamente a sí misma. Construye un objeto `fileMap` con la forma:
   ```
   fileMap[nombreArchivo.toLowerCase()] = File
   ```
   - El match es **case-insensitive**.
   - Si existen nombres duplicados en subcarpetas distintas, se conserva la **primera coincidencia encontrada** (no hay lógica de desambiguación por ruta relativa ni por proximidad).

3. **Iteración de recursos vinculados**
   Se usa `doc.placedItems`, colección a nivel de documento que incluye todos los `PlacedItem`, sin importar si están anidados dentro de grupos o capas.

   Para cada `item`:
   - Se intenta leer `item.file` dentro de un bloque `try/catch`. Si el item está embebido o no tiene archivo vinculado, esto lanza una excepción que se captura y el item se omite silenciosamente.
   - Se compara `fileName.toLowerCase()` contra las claves de `fileMap`.
   - Si hay coincidencia y la ruta actual (`fsName`) difiere de la nueva, se ejecuta `item.file = newFile`, que es la instrucción que dispara el relink real dentro del DOM de Illustrator.
   - Se clasifica cada item en uno de tres arrays: `relinked`, `alreadyOk`, `notFound`.

4. **Resumen final**
   Se muestra un `alert()` con el conteo de cada categoría y el listado de nombres no encontrados.

### Puntos de extensión / mantenimiento

| Necesidad | Dónde tocar |
|---|---|
| Desambiguar nombres duplicados por ruta relativa | Modificar `indexFolder` para guardar un array de `File` por clave en vez de uno solo, y agregar lógica de selección (ej. carpeta con nombre más parecido a la ruta original) |
| Extender a otros programas Adobe (Photoshop, InDesign) | El DOM cambia: en Photoshop no existe `placedItems` con esta misma API; en InDesign se usa `doc.links` y `link.relink(file)`. Requiere reescritura, no solo `#target` |
| Procesar varios documentos abiertos a la vez | Envolver la lógica en un loop sobre `app.documents` en vez de usar solo `app.activeDocument` |
| Exportar el reporte a un archivo en vez de `alert()` | Reemplazar el bloque de resumen por escritura a un `File` de texto/log |
| Filtrar por tipo de extensión | Agregar un chequeo sobre `fileName.split('.').pop()` antes de aceptar el match |

### Limitaciones conocidas

- No renombra ni mueve archivos físicos — solo actualiza el link interno del documento (comportamiento intencional, no un bug).
- No maneja documentos con múltiples versiones del mismo nombre de archivo en carpetas distintas más allá de "usar el primero encontrado".
- No hace commit/guardado automático del documento después del relink — el usuario debe guardar manualmente.
- Pensado y probado solo para **Adobe Illustrator**. No es portable directamente a otros programas de Adobe.

### Instalación

Copiar el `.jsx` a la carpeta de scripts de Illustrator:

```
C:\Program Files\Adobe\Adobe Illustrator [versión]\Presets\es_ES\Scripts\
```

Reiniciar Illustrator para que aparezca en `Archivo > Scripts`.

---

## Documentación de Usuario (Para Clientes y Usuarios Finales)

### ¿Qué hace este script?

Cuando trabajas en un proyecto de Illustrator y las imágenes o archivos vinculados (fotos, logos, otros AI, etc.) están regados en carpetas distintas, normalmente tienes que ir uno por uno reconectándolos manualmente cuando los juntas todos en una sola carpeta.

Este script hace eso automáticamente: le indicas en qué carpeta guardaste todos los recursos, y él busca y reconecta cada uno por su nombre, sin que tengas que hacerlo a mano.

### Antes de empezar

- Asegúrate de haber copiado (no renombrado) todos los recursos usados en el proyecto dentro de **una sola carpeta**.
- El script busca también dentro de subcarpetas, así que no es obligatorio que estén todos sueltos en el mismo nivel.
- Ten el documento de Illustrator ya abierto.

### Cómo usarlo

1. Abre tu archivo `.ai` en Illustrator.
2. Ve a **Archivo > Scripts > Relink_Recursos_Illustrator** (o **Archivo > Scripts > Otro script...** si no lo instalaste en la carpeta de scripts, y buscas el `.jsx` manualmente).
3. Se abrirá una ventana para elegir carpeta: selecciona la carpeta donde dejaste todos los recursos.
4. Espera unos segundos — el script revisa automáticamente todos los recursos del documento.
5. Al terminar aparece un mensaje con el resultado:
   - **Relinkeados:** cuántos recursos se reconectaron con éxito.
   - **Ya estaban en esa ruta:** recursos que ya apuntaban correctamente a esa carpeta.
   - **No encontrados:** recursos cuyo nombre no coincidió con ningún archivo en la carpeta seleccionada (revisa si falta copiarlos o si el nombre fue modificado).

### Qué NO hace este script

- No mueve ni copia archivos por ti — eso lo debes hacer tú antes de correr el script.
- No renombra nada.
- No reemplaza recursos embebidos (los que no están vinculados como archivo externo) — esos no necesitan relink.
- No guarda el documento automáticamente — recuerda guardar (`Ctrl+S`) después de revisar que todo quedó bien enlazado.

### Solución de problemas

| Problema | Posible causa |
|---|---|
| Un recurso aparece como "No encontrado" | El nombre del archivo en la carpeta no coincide exactamente con el nombre que usa el documento, o falta copiarlo a la carpeta |
| El script no aparece en el menú Scripts | No se copió a la carpeta correcta de Illustrator, o no se reinició el programa después de copiarlo |
| Se relinkeó al archivo equivocado | Hay dos archivos con el mismo nombre en subcarpetas distintas — el script toma el primero que encuentra. En ese caso, revisa manualmente ese recurso |

---

*Alcance actual: solo Adobe Illustrator. Próximamente se evaluará una versión adaptada para otros programas de Adobe (Photoshop, InDesign).*
