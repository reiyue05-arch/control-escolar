# Control Escolar — Reto 2

Aplicación web para registrar, consultar, editar y eliminar alumnos. Utiliza HTML, CSS, JavaScript y Cloud Firestore (proyecto `r4-aplicacion-con-bd`, colección `alumnos`).

## Organización
- `src/`: archivos editables, separados en HTML, CSS y JavaScript.
- `public/`: versión de producción, con CSS y JavaScript minificados.
- `apache/control-escolar.conf`: Virtual Host, puerto 80 y mapeo del directorio público.
- `tools/build.py`: regeneración de archivos minificados.
- `optimizacion.json`: comparación de tamaños de los archivos generados.

No se utilizan imágenes rasterizadas: el ícono del encabezado es un emoji. No se añadió una carpeta de imágenes vacía.

## Optimización y empaquetado
Se conservaron los archivos fuente y se generaron versiones minificadas con rjsmin y rcssmin. La minificación elimina comentarios y espacios innecesarios. El SDK de Firebase se sigue descargando de gstatic; no está incluido en el ZIP y requiere conexión a internet.

Para regenerar opcionalmente desde Python:

```text
python -m pip install -r requirements-build.txt
python tools/build.py
```

No necesitas Python para abrir la versión ya preparada en `public/`.

Para empaquetar solo los archivos que se publican, desde PowerShell en la raíz del proyecto:

```powershell
Compress-Archive -Path .\public\* -DestinationPath ..\control-escolar-produccion.zip -Force
```

## Despliegue en XAMPP para Windows
1. Extraer la carpeta del proyecto en `C:\xampp\htdocs\control-escolar`. Verificar que existe `C:\xampp\htdocs\control-escolar\public\index.html`.
2. Respaldar `C:\xampp\apache\conf\httpd.conf` antes de editarlo.
3. Copiar `apache/control-escolar.conf` a `C:\xampp\apache\conf\extra\control-escolar.conf`.
4. Comprobar que no exista ya otro Virtual Host para `localhost` en el puerto 80. Si existe, integrar el Alias y los bloques Directory en ese Virtual Host en vez de duplicarlo.
5. Añadir una sola vez al final de `httpd.conf`:

```apache
Include conf/extra/control-escolar.conf
```

6. Validar la configuración desde PowerShell:

```powershell
& "C:\xampp\apache\bin\httpd.exe" -t
```

7. Si devuelve `Syntax OK`, reiniciar Apache y abrir `http://localhost/control-escolar/`.

La configuración conserva `C:/xampp/htdocs` como raíz de localhost y publica solo `public/` bajo el Alias `/control-escolar`. Impide listar directorios y acceder al código fuente del proyecto por esa ruta. No iniciar MySQL: esta entrega utiliza Firestore.

## Conexión y comprobaciones pendientes en el equipo de destino
La configuración de Firebase está incluida en el JavaScript original. No hay contraseña de usuario ni credenciales de servidor en este proyecto. La autorización de acceso depende de las reglas de Firestore; no se deben abrir indiscriminadamente para solucionar errores.

Abrir con HTTP, no haciendo doble clic en el HTML. Verificar con datos ficticios:
- Carga de estilos y JavaScript sin errores en la consola del navegador.
- Mensaje de lista vacía o consulta de alumnos.
- Registro, edición y eliminación de un alumno de prueba.
- Si aparece un error de permisos, revisar las reglas de Firestore antes de modificar nada.

La revisión de archivos y su minificación no acredita todavía una prueba funcional de acceso a Firestore ni el despliegue en la computadora de la alumna.

## Versionamiento
Crear commits conforme se realizan los pasos; no inventar un historial. Ejemplos:
1. `Organiza los archivos fuente de Control Escolar`
2. `Genera la versión minificada para producción`
3. `Documenta y configura el despliegue en Apache`

Subir el repositorio a GitHub o GitLab y conservar capturas del historial y README. Los comandos de conexión remota se completan con la URL real del repositorio creado por su propietaria.
