# ZAGA · Front-end

Página en HTML, CSS y JavaScript que consume la API de ZAGA.

## Cómo ejecutarla

1. Arranca primero la API (repositorio `zaga-api`).
2. En `js/config.js` revisa `API_URL` y escribe `WHATSAPP_NUMERO` (por ejemplo, 57 seguido del número, solo dígitos).
3. Abre la carpeta con un servidor local, por ejemplo la extensión **Live Server** de VS Code. No funciona abriendo el archivo directamente (`file:///`).

## Páginas

- `index.html`: inicio de sesión y registro de administradores.
- `app.html`: panel (productos, categorías y pedidos).
- `tienda.html`: landing con carrito y compra por WhatsApp.

El carrito se conserva mientras la página esté abierta. En `localStorage` solo se guarda el token.
