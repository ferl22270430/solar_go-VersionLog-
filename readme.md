Solar Go
"Mini tienda con cliente + admin usando Node.js (Express) y MySQL/MariaDB."

Requisitos:

Node.js 18+
MySQL 8.0 / MariaDB (XAMPP sirve)
(Opcional) MySQL Workbench para abrir diagrama .mwb

1) Crear la Base de Datos

Ejecutando los scripts

En la raíz del proyecto están los scripts:

db/catalogo.sql → catálogo (categoría/producto/imagen)
db/ventas.sql → ventas (cliente/dirección/pedido/items)
db/seed_min.sql → datos demo (opcional)

Ejecuta:

mysql -u root -p < db/catalogo.sql
mysql -u root -p < db/ventas.sql

2) Exportar a .sql y generar el modelo en Workbench

    En phpMyAdmin: selecciona solar_go → pestaña Exportar → Rápido → SQL → Descargar.

    En MySQL Workbench:
    Database → Reverse Engineer…
    Conecta, selecciona el esquema solar_go o el archivo exportado
    Next hasta Place Objects on Diagram
    Guarda como db/solar_go.mwb.


3) Usuario del proyecto (incluido en el script)

    El script crea un usuario llamado como el proyecto y otorga permisos:

    DROP USER IF EXISTS 'solar_go'@'localhost';
    CREATE USER 'solar_go'@'localhost' IDENTIFIED BY 'SolarGo_2025!';
    GRANT SELECT, INSERT, UPDATE, DELETE ON solar_go.* TO 'solar_go'@'localhost';
    FLUSH PRIVILEGES;

4) instalar los paquetes a utilizar : 
    npm install express mysql express-myconnection


5) LINK DEL REPOSITORIO
https://github.com/ferl22270430/solargo
