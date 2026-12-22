# Sports El Chapulín

Demostración de un sistema para vender artículos deportivos en abonos: cobros semanales, clientes por compañía e inventario por marca. Hay dos versiones con las mismas funciones.

| Versión | Archivo |
| --- | --- |
| Computadora | `computadora.html` |
| Teléfono | `telefono.html` |

Para probarlo basta con abrir cualquiera de los dos archivos en el navegador. No hay nada que instalar ni compilar.

## Qué incluye

- **Cobros:** cuota de cada cliente por semana, pagos completos, parciales y atrasados. En el teléfono se cobra deslizando el nombre o con el teclado numérico.
- **Clientes:** nombre, teléfono, compañía, saldo, historial de pagos y compras, y mensaje de recordatorio por WhatsApp.
- **Compañías:** día y lugar de cobro, y cuánto se debe en cada una.
- **Inventario:** existencias por marca y talla, entradas de mercancía, conteo semanal y movimiento por marca.
- **Ventas:** en abonos, con enganche y número de semanas, o de contado.
- **Reportes:** dinero recibido, ganancia, ventas por marca, corte de la semana y tablas para Excel.

## Cómo está organizado

- `shared/core.js`: datos de muestra, cuentas y acciones. Lo usan las dos versiones.
- `shared/icons.js` y `shared/base.css`: logotipo, iconos y colores.
- `computadora/` y `telefono/`: la pantalla de cada versión.
- `sw.js` y `telefono/manifest.webmanifest`: permiten instalar la versión de teléfono y abrirla sin señal cuando está en un sitio propio con HTTPS.

## Límites de la demostración

Los clientes, compañías y números son inventados. Los cambios se guardan solo en el navegador donde se hacen, así que la computadora y el teléfono todavía no comparten datos. Para usarlo de verdad hacen falta una base de datos en línea y cuentas con contraseña.
