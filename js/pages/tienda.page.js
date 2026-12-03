// Landing y carrito. El carrito vive en memoria hasta que se hace la compra.
import { $, crear, pesos, imagen, leerFormulario, limpiarErrores, mostrarErrores, avisar, textoDeError } from "./dom.js";
import * as Productos from "../services/productos.service.js";
import * as Pedidos from "../services/pedidos.service.js";
import { WHATSAPP_NUMERO } from "../config.js";

const carrito = new Map(); // idProducto -> { producto, cantidad }
const panel = $("carrito");
const form = $("compraForm");

function tarjeta(p) {
  const card = crear("article", "producto");
  const disponible = p.estado === "disponible";

  const agregar = crear("button", "btn btn--primary", disponible ? "Agregar al carrito" : "Agotado");
  agregar.type = "button";
  agregar.disabled = !disponible;
  agregar.addEventListener("click", () => cambiar(p, 1, true));

  card.append(
    imagen(p.imagen, p.nombre, "producto__img"),
    crear("p", "breadcrumb", p.categoria),
    crear("h2", "producto__nombre", p.nombre),
    crear("p", "producto__texto", p.descripcion)
  );
  if (p.configuracion) card.append(crear("p", "producto__texto", p.configuracion));
  card.append(crear("p", "producto__precio", pesos(p.precio)), agregar);
  return card;
}

function cambiar(producto, delta, anunciar) {
  const actual = carrito.get(producto.id)?.cantidad || 0;
  const cantidad = Math.min(999, actual + delta);
  if (cantidad <= 0) carrito.delete(producto.id);
  else carrito.set(producto.id, { producto, cantidad });
  pintarCarrito();
  if (anunciar) avisar(`${producto.nombre} agregado al carrito`);
}

function boton(texto, etiqueta, accion) {
  const b = crear("button", "btn btn--outline", texto);
  b.type = "button";
  b.setAttribute("aria-label", etiqueta);
  b.addEventListener("click", accion);
  return b;
}

function pintarCarrito() {
  const items = [...carrito.values()];

  $("carritoItems").replaceChildren(...items.map(({ producto, cantidad }) => {
    const li = crear("li");
    const info = crear("div");
    info.append(crear("strong", "", producto.nombre), crear("span", "", pesos(producto.precio * cantidad)));

    const controles = crear("div", "carrito__controles");
    controles.append(
      boton("−", "Quitar uno", () => cambiar(producto, -1)),
      crear("span", "", cantidad),
      boton("+", "Agregar uno", () => cambiar(producto, 1))
    );
    li.append(info, controles);
    return li;
  }));

  $("carritoTotal").textContent = pesos(items.reduce((s, i) => s + i.producto.precio * i.cantidad, 0));
  $("carritoCuenta").textContent = items.reduce((s, i) => s + i.cantidad, 0);
  $("carritoVacio").hidden = items.length !== 0;
  form.hidden = items.length === 0;
}

$("abrirCarrito").addEventListener("click", () => { panel.hidden = false; });
$("cerrarCarrito").addEventListener("click", () => { panel.hidden = true; });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(form);
  const enviar = form.querySelector('[type="submit"]');
  enviar.disabled = true;
  try {
    const pedido = await Pedidos.crear({
      ...leerFormulario(form),
      productos: [...carrito.values()].map((i) => ({ idProducto: i.producto.id, cantidad: i.cantidad }))
    });
    carrito.clear();
    form.reset();
    pintarCarrito();

    const mensaje = `Hola, acabo de hacer el pedido #${pedido.id} en ZAGA y quiero continuar con mi compra.`;
    window.location.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
  } catch (error) {
    mostrarErrores(form, error);
  } finally {
    enviar.disabled = false;
  }
});

async function init() {
  pintarCarrito();
  try {
    const productos = await Productos.listar();
    $("catalogo").replaceChildren(...productos.map(tarjeta));
    $("sinProductos").hidden = productos.length !== 0;
  } catch (error) {
    avisar(textoDeError(error));
  }
}

init();
