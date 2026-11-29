# Control Escolar — Reto 2

Aplicación web para administrar alumnos mediante un formulario y una tabla de consulta. Incluye funciones de registro, consulta, edición y eliminación.

El proyecto utiliza HTML, CSS, JavaScript y Cloud Firestore. Para este reto se preparó una versión optimizada y se configuró su despliegue local con Apache.

## Organización del proyecto

- `src/`: archivos fuente editables.
- `src/css/`: estilos originales.
- `src/js/`: código JavaScript original.
- `public/`: archivos preparados para publicar.
- `public/css/`: estilos minificados.
- `public/js/`: JavaScript minificado.
- `apache/`: configuración del servidor.
- `tools/`: herramienta para regenerar los archivos optimizados.
- `optimizacion.json`: resultados de la reducción de tamaño.

## Preparación y optimización

Se organizaron los archivos por su función y se conservaron las versiones originales en `src/`.

Se generaron las versiones `style.min.css` y `app.min.js` mediante rcssmin y rjsmin. Estas herramientas eliminan espacios y comentarios innecesarios.

Los resultados fueron:

| Archivo | Original | Minificado | Reducción |
|---|---:|---:|---:|
| CSS | 2642 bytes | 1902 bytes | 28 % |
| JavaScript | 7512 bytes | 5502 bytes | 26.8 % |

Se actualizaron las rutas del HTML para utilizar los archivos minificados.

La aplicación no utiliza archivos de imagen; el ícono del encabezado es un emoji.

## Empaquetado

El paquete de producción se genera desde la carpeta del proyecto mediante PowerShell:

```powershell
Compress-Archive -Path .\public\* -DestinationPath ..\control-escolar-produccion.zip -Force
```

El ZIP contiene `index.html` y las carpetas `css` y `js`.

La conexión a Firestore y la descarga del SDK de Firebase requieren acceso a internet.

## Versionamiento

Se creó un repositorio local con Git y se registraron tres commits iniciales:

1. Agrega los archivos fuente organizados de Control Escolar.
2. Agrega la version minificada y herramientas de optimizacion.
3. Documenta el proyecto y agrega la configuracion de Apache.

Después se conectó el repositorio local con GitHub y se publicó la rama `main`.

Repositorio:
https://github.com/reiyue05-arch/control-escolar

## Configuración de Apache

Se utilizó Apache de XAMPP en Windows.

El proyecto se colocó en:

```text
C:\xampp\htdocs\control-escolar
```

La configuración del Virtual Host se guardó en:

```text
C:\xampp\apache\conf\extra\control-escolar.conf
```

Sus principales parámetros son:

- Puerto: `80`.
- Nombre del servidor: `localhost`.
- Ruta de acceso: `/control-escolar/`.
- Directorio publicado: `C:/xampp/htdocs/control-escolar/public`.

En `httpd.conf` se agregó:

```apache
Include conf/extra/control-escolar.conf
```

Se verificó la sintaxis con:

```powershell
& "C:\xampp\apache\bin\httpd.exe" -t
```

El resultado fue `Syntax OK`. Después se reinició Apache y se comprobó el acceso desde:

http://localhost/control-escolar/

## Base de datos y comprobaciones

La aplicación utiliza el proyecto de Firebase `r4-aplicacion-con-bd` y la colección `alumnos`.

Durante las pruebas se identificó un error de permisos porque las reglas de acceso de prueba habían vencido. Se habilitó temporalmente la colección para realizar la demostración. Este acceso tiene vencimiento y no es una configuración para producción.

Se comprobó:

- Carga de la interfaz desde Apache.
- Registro de un alumno de prueba.
- Consulta del registro en la tabla.
- Respuesta HTTP `200 OK` del servidor.

Las funciones de edición y eliminación están incluidas en el código, pero no se documentaron pruebas de ellas en esta entrega.

## Regeneración opcional de archivos minificados

Si se modifica el código fuente, se pueden regenerar los archivos de `public/` con Python:

```text
python -m pip install -r requirements-build.txt
python tools/build.py
```

Python solo se necesita para esta regeneración; no es necesario para abrir la versión preparada en Apache.