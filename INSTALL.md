# Instalación de Control Escolar — Reto 3



## 1. Entorno utilizado



| Componente | Versión |

|---|---|

| Sistema operativo | Windows |

| Node.js | 26.14.0 |

| npm utilizado | 11.21.3 |

| MySQL Community Server | 8.0.35 |

| Apache | 2.4.48 |

| Express | 5.3.0 |

| mysql2 | 3.26.0 |

| express-validator | 7.3.2 |

| rjsmin | 1.3.0 |

| rcssmin | 1.3.0 |



El proyecto utiliza Apache de XAMPP y una instalación independiente

de MySQL, identificada mediante el servicio MySQL80.



## 2. Ubicación del proyecto



Colocar el proyecto en:



C:\\xampp\\htdocs\\control-escolar



Abrir PowerShell y entrar a esa carpeta:



```powershell

cd C:\\xampp\\htdocs\\control-escolar

```



## 3. Instalación de dependencias



Instalar las dependencias registradas en package-lock.json:



```powershell

npm.cmd ci

```



En el equipo de desarrollo, el lanzador npm.cmd ejecutaba una copia

anterior de npm. Se utilizó directamente npm 11.21.3 con:



```powershell

\& "C:\\Program Files\\nodejs\\node.exe" "C:\\Program Files\\nodejs\\node\_modules\\npm\\bin\\npm-cli.js" ci

```



Express administra las rutas del servidor, mysql2 realiza las consultas

a MySQL y express-validator comprueba los datos recibidos.



La carpeta node\_modules está excluida de Git.



## 4. Inicialización de la base de datos



Iniciar MySQL80. Si está detenido, ejecutar en PowerShell como administrador:



```powershell

Start-Service MySQL80

```



Acceder con una cuenta administradora de MySQL:



```powershell

\& "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe" -u root -p

```



Desde el indicador mysql>, ejecutar:



```sql

SOURCE C:/xampp/htdocs/control-escolar/database/init.sql;

```



El script crea la base control\_escolar, las tablas alumnos y grupos,

los grupos A, B y C, restricciones de edad y grado, una clave foránea

y un índice por grado y grupo.



Crear una cuenta para la aplicación, sustituyendo la contraseña

de ejemplo por una propia:



```sql

CREATE USER 'control\_app'@'localhost'

IDENTIFIED BY 'REEMPLAZAR\_POR\_UNA\_CLAVE\_PROPIA';



GRANT SELECT, INSERT, UPDATE, DELETE

ON control\_escolar.alumnos

TO 'control\_app'@'localhost';



GRANT SELECT

ON control\_escolar.grupos

TO 'control\_app'@'localhost';

```



Estos pasos de creación del usuario se ejecutan una sola vez.

No guardar contraseñas reales en scripts publicados.



## 5. Variables de entorno



Crear un archivo .env en la raíz del proyecto:



```text

DB\_HOST=localhost

DB\_PORT=3306

DB\_USER=control\_app

DB\_PASSWORD=REEMPLAZAR\_POR\_LA\_CLAVE\_DEL\_USUARIO

DB\_NAME=control\_escolar

PORT=3000

```



El archivo .env está excluido de Git. No debe publicarse.



## 6. Certificado para conectar con MySQL



La conexión utiliza TLS con verificación del certificado del servidor.



En este equipo se copió únicamente el certificado público de MySQL:



Origen:

C:\\ProgramData\\MySQL\\MySQL Server 8.0\\Data\\ca.pem



Destino:

C:\\xampp\\htdocs\\control-escolar\\certs\\mysql-ca.pem



La copia puede requerir permisos de administrador. En otro equipo debe

utilizarse el certificado de su propia instalación de MySQL.



No copiar ni publicar las claves privadas de MySQL.



Comprobar la conexión:



```powershell

node --env-file=.env .\\probar-db.cjs

```



## 7. Generación de archivos de publicación



Se requiere Python con las herramientas de minificación:



```powershell

py -m pip install -r requirements-build.txt

py tools/build.py

```



El script genera el HTML principal y los archivos CSS y JavaScript

minificados en public/.



Las páginas legales se mantienen también en src/. Si se modifican,

copiarlas a public/:



```powershell

Copy-Item .\\src\\privacidad.html .\\public\\privacidad.html

Copy-Item .\\src\\terminos.html .\\public\\terminos.html

```



## 8. Ejecución de Express



Desde la raíz del proyecto:



```powershell

node --env-file=.env .\\server.cjs

```



Mantener abierta la terminal. Express escucha únicamente en

127.0.0.1, puerto 3000.



Direcciones de comprobación:



\- http://localhost:3000/

\- http://localhost:3000/api/grupos

\- http://localhost:3000/api/alumnos



Para detener Express, presionar Ctrl + C.



## 9. Dominio local



Editar como administrador:



C:\\Windows\\System32\\drivers\\etc\\hosts



Agregar una sola vez:



```text

127.0.0.1 control-escolar.test

```



## 10. Apache, HTTPS y seguridad



Activar estos módulos en httpd.conf:



\- ssl\_module

\- headers\_module

\- proxy\_module

\- proxy\_http\_module



La instalación de XAMPP utilizada ya configura Listen 443.

No duplicar esa directiva.



Copiar apache/control-escolar-https.conf a:



C:\\xampp\\apache\\conf\\extra\\control-escolar-https.conf



Agregar una sola vez en httpd.conf:



```apache

Include conf/extra/control-escolar-https.conf

```



La configuración redirige HTTP a HTTPS y envía las solicitudes

a Express en http://127.0.0.1:3000/.



También establece Content-Security-Policy,

Strict-Transport-Security, X-Content-Type-Options y Referrer-Policy.



### Certificado HTTPS local



La configuración activa utiliza estos archivos:



\- C:/xampp/apache/conf/ssl-control-escolar/control-escolar.crt

\- C:/xampp/apache/conf/ssl-control-escolar/control-escolar.key



Las claves privadas no se incluyen en el repositorio. Cada instalación

debe generar su propio certificado y clave para control-escolar.test,

con el dominio incluido en subjectAltName, y ajustar esas rutas si cambia

los nombres de los archivos.



Para generar un certificado autofirmado exclusivo de servidor con

OpenSSL de XAMPP:



```powershell

New-Item -ItemType Directory -Path "C:\\xampp\\apache\\conf\\ssl-control-escolar" -Force

```



Ejecutar el siguiente comando solo en una instalación nueva, para no

sobrescribir las claves existentes:



```powershell

\& "C:\\xampp\\apache\\bin\\openssl.exe" req -x509 -nodes -newkey rsa:2048 -sha256 -days 365 -config "C:\\xampp\\apache\\conf\\openssl.cnf" -keyout "C:\\xampp\\apache\\conf\\ssl-control-escolar\\control-escolar.key" -out "C:\\xampp\\apache\\conf\\ssl-control-escolar\\control-escolar.crt" -subj "/CN=control-escolar.test" -addext "subjectAltName=DNS:control-escolar.test" -addext "basicConstraints=critical,CA:FALSE" -addext "keyUsage=critical,digitalSignature,keyEncipherment" -addext "extendedKeyUsage=serverAuth"

```



El certificado local debe configurarse como confiable en el equipo

y navegador de pruebas. No importar certificados ajenos.



En la configuración original se verificó el acceso en Edge y Chrome.

Firefox rechazó el certificado original por estar marcado como

autoridad certificadora; esa compatibilidad no se acreditó.



Validar Apache:



```powershell

\& "C:\\xampp\\apache\\bin\\httpd.exe" -t

```



Si devuelve Syntax OK, iniciar o reiniciar Apache desde XAMPP.



Acceder a:



https://control-escolar.test/



Comprobar redirección y encabezados:



```powershell

curl.exe -I http://control-escolar.test/

curl.exe -I https://control-escolar.test/

```



## 11. Comprobaciones realizadas



\- Conexión de Node y Express con MySQL mediante TLS.

\- Registro, consulta, actualización y eliminación de alumnos.

\- Rechazo de una edad inválida con HTTP 400.

\- Pruebas funcionales en Edge y Chrome.

\- Redirección HTTP 301 hacia HTTPS.

\- Respuesta HTTPS 200 y encabezados de seguridad.

\- Acceso a privacidad y términos desde el pie de página.

\- Lighthouse: rendimiento 100, FCP 0.3 s, LCP 0.4 s,

&#x20; TBT 0 ms, CLS 0 y Speed Index 0.3 s.



Los resultados de rendimiento corresponden al entorno local.

La aplicación todavía no incorpora autenticación de usuarios.

