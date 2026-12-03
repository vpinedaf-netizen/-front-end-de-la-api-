// Sesión y navegación entre las vistas del panel
import { $ } from "./dom.js";
import { obtenerToken, borrarToken } from "../sesion.js";
import { cargarProductos, abrirFormulario } from "./productos.page.js";
import { cargarCategorias } from "./categorias.page.js";
import { cargarPedidos } from "./pedidos.page.js";

if (!obtenerToken()) window.location.href = "index.html";

const VISTAS = ["productos", "producto", "categorias", "pedidos"];

function navegar() {
  const [ruta, id] = window.location.hash.slice(1).split("/");
  const vista = VISTAS.includes(ruta) ? ruta : "productos";

  VISTAS.forEach((v) => { $("vista-" + v).hidden = v !== vista; });
  const activa = vista === "producto" ? "productos" : vista;
  document.querySelectorAll(".nav a").forEach((a) => {
    a.classList.toggle("is-active", a.hash === "#" + activa);
  });

  if (vista === "productos") cargarProductos();
  if (vista === "producto") abrirFormulario(id);
  if (vista === "categorias") cargarCategorias();
  if (vista === "pedidos") cargarPedidos();
}

$("cerrarSesion").addEventListener("click", () => {
  borrarToken();
  window.location.href = "index.html";
});

window.addEventListener("hashchange", navegar);
navegar();
