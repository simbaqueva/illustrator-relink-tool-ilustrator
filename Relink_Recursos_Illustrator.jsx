#target illustrator
// Relink_Recursos_Illustrator.jsx
// Busca en una carpeta (y subcarpetas) los archivos que coincidan por NOMBRE
// con los recursos vinculados del documento activo, y los relinkea automáticamente.
// No renombra ni mueve nada: solo actualiza el link dentro de Illustrator.

(function () {

    if (app.documents.length === 0) {
        alert("Abre un documento de Illustrator antes de ejecutar este script.");
        return;
    }

    var doc = app.activeDocument;

    var folder = Folder.selectDialog("Selecciona la carpeta donde están todos los recursos:");
    if (!folder) return; // el usuario canceló

    // 1. Indexar todos los archivos de la carpeta (y subcarpetas) por nombre
    var fileMap = {};

    function indexFolder(f) {
        var items = f.getFiles();
        for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (it instanceof Folder) {
                indexFolder(it);
            } else {
                var key = it.name.toLowerCase();
                // Si hay nombres duplicados en distintas subcarpetas, se conserva el primero hallado
                if (!fileMap[key]) {
                    fileMap[key] = it;
                }
            }
        }
    }

    indexFolder(folder);

    // 2. Recorrer los recursos vinculados del documento y relinkear
    var relinked = [];
    var alreadyOk = [];
    var notFound = [];

    var placedItems = doc.placedItems;

    for (var i = 0; i < placedItems.length; i++) {
        var item = placedItems[i];
        try {
            var currentFile = item.file; // dispara error si el item está embebido (sin link)
            var fileName = currentFile.name;
            var key = fileName.toLowerCase();

            if (fileMap[key]) {
                var newFile = fileMap[key];
                if (currentFile.fsName !== newFile.fsName) {
                    item.file = newFile; // esto hace el relink
                    relinked.push(fileName);
                } else {
                    alreadyOk.push(fileName);
                }
            } else {
                notFound.push(fileName);
            }
        } catch (e) {
            // item embebido o sin archivo vinculado: se ignora
        }
    }

    // 3. Resumen
    var msg = "Relink completado.\n\n";
    msg += "Relinkeados: " + relinked.length + "\n";
    msg += "Ya estaban en esa ruta: " + alreadyOk.length + "\n";
    msg += "No encontrados en la carpeta: " + notFound.length + "\n";

    if (notFound.length > 0) {
        msg += "\nArchivos no encontrados:\n" + notFound.join("\n");
    }

    alert(msg);

})();
