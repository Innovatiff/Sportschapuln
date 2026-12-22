# Sports El Chapulín

Demostración de un sistema para vender artículos deportivos de contado y en abonos: cobros semanales, clientes por compañía, inventario por marca y reportes. Hay dos versiones con las mismas funciones.

| Versión | Archivo | En internet |
| --- | --- | --- |
| Computadora | `computadora/index.html` | `/computadora` |
| Teléfono | `telefono/index.html` | `/telefono` |

La dirección principal del sitio abre sola la que toca según el aparato. Para probarlo sin internet basta con abrir cualquiera de los dos archivos en el navegador. No hay nada que instalar ni compilar.

## Subirlo a Netlify

1. En Netlify: **Add new project**, **Import an existing project**, GitHub, y escoger este repositorio.
2. Dejar todo como sale. `netlify.toml` ya dice que se publica la carpeta completa y que no hay comando de compilación.
3. **Deploy**. Cada cambio que llegue a la rama principal se publica solo.

`netlify.toml` también pide a Google que no muestre el sitio, porque los datos son de muestra. Al pasar a uso real se quita la línea `X-Robots-Tag`.

## Qué incluye

- **Inicio:** lo que entró en la semana, separado en abonos, ventas de contado y enganches, y a quién falta cobrarle.
- **Cobros:** cuota de cada cliente por semana, pagos completos, parciales y atrasados. En el teléfono se cobra deslizando el nombre o con el teclado numérico.
- **Clientes:** nombre, teléfono, compañía, saldo, historial y recordatorio por WhatsApp. Si se borra un cliente, lo que pagó sigue en las cuentas y se le puede regresar a la lista.
- **Compañías:** día y lugar de cobro, y cuánto se debe en cada una.
- **Inventario:** existencias por marca y talla, entradas de mercancía, conteo semanal y movimiento por marca.
- **Ventas:** de contado, con cálculo del cambio, o en abonos con enganche y semanas. Se puede poner fecha de otro día, mandar la nota por WhatsApp y cancelar una venta.
- **Reportes:** por día, semana, mes, tres meses, año, todo, o entre dos fechas. Comparan con el periodo anterior, muestran cómo cuadra el dinero y se pasan a Excel. En computadora también se imprimen.
- **Respaldo:** guarda todos los datos en un archivo y los abre en otro aparato.

## Cómo se hacen las cuentas

Todos los totales salen de una sola función, `SC.report(desde, hasta)`, para que ninguna pantalla diga algo distinto:

- **Entró** = abonos + ventas de contado + enganches
- **Vendido** = ventas de contado + ventas en abonos
- **Te deben al terminar** = te debían al empezar + vendido − entró − saldos de clientes borrados

## Cómo está organizado

- `shared/core.js`: datos de muestra, cuentas y acciones. Lo usan las dos versiones.
- `shared/piezas.js`: gráficas, periodos, calendario y tablas de los reportes, también compartidos.
- `shared/icons.js`, `shared/base.css` y `shared/letra/`: logotipo, iconos, colores y tipo de letra (Archivo, licencia OFL).
- `computadora/` y `telefono/`: la pantalla de cada versión.
- `sw.js` y `telefono/manifest.webmanifest`: permiten instalar la versión de teléfono y abrirla sin señal.
- `netlify.toml`: ajustes de publicación y seguridad.

## Límites de la demostración

Los clientes, compañías y números son inventados. Los cambios se guardan solo en el navegador donde se hacen, así que la computadora y el teléfono todavía no comparten datos solos: se pasan con el respaldo. Cualquiera con la dirección puede abrir el sitio. Para usarlo de verdad hacen falta una base de datos en línea y cuentas con contraseña.
