# Sports El Chapulín

Sistema para vender artículos deportivos de contado y en abonos: cobros semanales, clientes por compañía, inventario por marca y reportes. Hay dos versiones con las mismas funciones y los mismos datos: lo que se guarda en una sale en la otra.

| Versión | Archivo | En internet |
| --- | --- | --- |
| Computadora | `computadora/index.html` | `/computadora` |
| Teléfono | `telefono/index.html` | `/telefono` |

La dirección principal del sitio abre sola la que toca según el aparato. No hay nada que instalar ni compilar.

## Preparar Firebase

El proyecto es `sportschapuln`. Se usan solo Authentication (correo y contraseña) y Cloud Firestore. Esto se hace una vez, en la consola de Firebase:

1. **Reglas.** Firestore Database, pestaña **Rules**: borrar lo que hay, pegar el contenido de `firestore.rules` y **Publish**. Sin este paso la app avisa que Firebase no dejó abrir los datos.
2. **Cuenta del dueño.** Authentication, pestaña **Users**, **Add user**: su correo y una contraseña. Con esa cuenta entra en el teléfono y en la computadora.
3. **Cerrar el registro.** Authentication, **Settings**, **User actions**: quitar el permiso de crear cuentas, para que nadie más se registre. Desde la consola se pueden seguir agregando.

Quien prefiera la terminal puede publicar las reglas con `npx firebase-tools deploy --only firestore:rules`.

Cada cuenta es una tienda aparte. Dos personas que deban ver los mismos datos tienen que entrar con la misma cuenta.

## Subirlo a Netlify

1. En Netlify: **Add new project**, **Import an existing project**, GitHub, y escoger este repositorio.
2. Dejar todo como sale. `netlify.toml` ya dice que se publica la carpeta completa y que no hay comando de compilación.
3. **Deploy**. Cada cambio que llegue a la rama principal se publica solo.

En el teléfono conviene primero agregar la app a la pantalla de inicio y después entrar con la cuenta desde ahí, porque en iPhone la app instalada guarda su propia sesión.

`netlify.toml` también pide a Google que no muestre el sitio, porque es una herramienta privada.

## Qué incluye

- **Inicio:** lo que entró en la semana, separado en abonos, ventas de contado y enganches, y a quién falta cobrarle.
- **Cobros:** cuota de cada cliente por semana, pagos completos, parciales y atrasados. En el teléfono se cobra deslizando el nombre o con el teclado numérico.
- **Primeros pasos:** la tienda empieza vacía. Inicio guía para agregar compañías, clientes y productos.
- **Clientes:** nombre, teléfono, compañía, saldo, lo que ya debían antes de usar la app, historial y recordatorio por WhatsApp. Si se borra un cliente, lo que pagó sigue en las cuentas y se le puede regresar a la lista.
- **Compañías:** día y lugar de cobro, y cuánto se debe en cada una.
- **Inventario:** existencias por marca y talla, entradas de mercancía, conteo semanal y movimiento por marca.
- **Ventas:** de contado, con cálculo del cambio, o en abonos con enganche y semanas. Se puede poner fecha de otro día, mandar la nota por WhatsApp y cancelar una venta.
- **Reportes:** por día, semana, mes, tres meses, año, todo, o entre dos fechas. Comparan con el periodo anterior, muestran cómo cuadra el dinero y se pasan a Excel. En computadora también se imprimen.
- **Sin señal:** se sigue cobrando y vendiendo. Los cambios se quedan en el aparato y se suben solos cuando vuelve el internet. Solo la primera vez en cada aparato se necesita conexión.
- **Respaldo:** baja una copia de todos los datos en un archivo y la vuelve a abrir.

## Cómo se hacen las cuentas

Todos los totales salen de una sola función, `SC.report(desde, hasta)`, para que ninguna pantalla diga algo distinto:

- **Entró** = abonos + ventas de contado + enganches
- **Vendido** = ventas de contado + ventas en abonos
- **Te deben al terminar** = te debían al empezar + vendido + saldos de antes − entró − saldos de clientes borrados

Un saldo de antes es lo que el cliente ya debía cuando se dio de alta. Cuenta en lo que te deben y genera cuotas, pero no es venta ni ganancia.

## Cómo está organizado

- `shared/core.js`: cuentas, acciones y la forma en que se guardan los datos. Lo usan las dos versiones.
- `shared/nube.js`: entrada con correo y contraseña, y sincronización con Firestore.
- `shared/firebase-config.js`: datos del proyecto de Firebase. No son secretos: protegen la contraseña y las reglas.
- `shared/firebase.js`: la librería de Firebase, solo con lo que se usa (ver abajo).
- `firestore.rules`: quién puede ver y cambiar qué.
- `shared/piezas.js`: gráficas, periodos, calendario, tablas de los reportes y formularios, también compartidos.
- `shared/icons.js`, `shared/base.css` y `shared/letra/`: logotipo, iconos, colores y tipo de letra (Archivo, licencia OFL).
- `computadora/` y `telefono/`: la pantalla de cada versión.
- `sw.js` y `telefono/manifest.webmanifest`: permiten instalar la versión de teléfono y abrirla sin señal.
- `netlify.toml`: ajustes de publicación y seguridad.

## Cómo se guardan los datos

En `tiendas/{cuenta}/datos/` hay un documento por lista (`companias`, `clientes`, `productos`), uno de `ajustes` y uno por mes (`mes-2026-12`) con sus ventas, pagos, entradas de mercancía y conteos. Así abrir la app cuesta muy pocas lecturas del plan gratis.

Cada cambio sube solo los campos que cambiaron, y las existencias suben como sumas o restas. Por eso el teléfono y la computadora pueden trabajar al mismo tiempo, o sin señal, y al final todo se junta.

## Actualizar la librería de Firebase

`shared/firebase.js` se arma con esbuild a partir de este archivo:

```js
export { initializeApp } from 'firebase/app';
export { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'firebase/auth';
export { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, CACHE_SIZE_UNLIMITED, collection, doc, onSnapshot, writeBatch, increment, deleteField, terminate, clearIndexedDbPersistence } from 'firebase/firestore';
```

```bash
npm i firebase esbuild && npx esbuild entrada.mjs --bundle --format=esm --minify --target=es2020 --legal-comments=none --outfile=shared/firebase.js
```

Después de cambiar archivos conviene subir el número de `CACHE` en `sw.js`.
