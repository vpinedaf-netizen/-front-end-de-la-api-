import { $, crear, pesos, imagen, leerFormulario, limpiarErrores, mostrarErrores, avisar, textoDeError } from "./dom.js";
import * as Productos from "../services/productos.service.js";
import * as Categorias from "../services/categorias.service.js";

const tbody = $("productsBody");
const buscador = $("searchInput");
const form = $("productForm");
const modal = $("deleteModal");

let productos = [];
let editando = null;      // id del producto en edición
let porEliminar = null;

const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function celda(clase, ...hijos) {
  const td = crear("td", "cell " + clase);
  td.append(...hijos);
  return td;
}

function pintar() {
  const consulta = normalizar(buscador.value.trim());
  const visibles = productos.filter((p) => normalizar(p.nombre + " " + p.categoria).includes(consulta));

  tbody.replaceChildren(...visibles.map((p) => {
    const tr = crear("tr", "row");

    const estado = crear("button", "badge badge--boton" + (p.estado === "agotado" ? " badge--agotado" : ""), p.estado);
    estado.type = "button";
    estado.title = "Cambiar estado";
    estado.addEventListener("click", () => cambiarEstado(p));

    const editar = crear("a", "action action--edit", "Editar");
    editar.href = "#producto/" + p.id;

    const eliminar = crear("button", "action action--delete", "Eliminar");
    eliminar.type = "button";
    eliminar.addEventListener("click", () => abrirModal(p));

    tr.append(
      celda("cell--img", imagen(p.imagen, p.nombre, "thumb")),
      celda("cell--name", p.nombre),
      celda("cell--category", p.categoria),
      celda("cell--price", pesos(p.precio)),
      celda("cell--status", estado),
      celda("cell--action", editar),
      celda("cell--action", eliminar)
    );
    return tr;
  }));

  $("countText").textContent = `${visibles.length} productos`;
  $("emptyState").hidden = visibles.length !== 0;
}

export async function cargarProductos() {
  try {
    productos = await Productos.listar();
    pintar();
  } catch (error) {
    avisar(textoDeError(error));
  }
}

// PATCH: solo cambia el estado
async function cambiarEstado(p) {
  try {
    await Productos.modificar(p.id, { estado: p.estado === "disponible" ? "agotado" : "disponible" });
    await cargarProductos();
  } catch (error) {
    avisar(textoDeError(error));
  }
}

function vistaPrevia() {
  const url = form.elements.imagen.value.trim();
  $("previewImg").src = url || "img/iconoimg.png";
}

export async function abrirFormulario(id) {
  editando = id || null;
  form.reset();
  limpiarErrores(form);
  vistaPrevia();
  $("formTitle").textContent = editando ? "Editar producto" : "Nuevo producto";

  try {
    const categorias = await Categorias.listar();
    form.elements.idCategoria.replaceChildren(
      new Option("Selecciona una categoría", ""),
      ...categorias.map((c) => new Option(c.nombre, c.id))
    );

    if (editando) {
      const p = await Productos.obtener(editando);
      for (const campo of ["nombre", "descripcion", "precio", "configuracion", "estado", "imagen", "idCategoria"]) {
        form.elements[campo].value = p[campo] ?? "";
      }
      vistaPrevia();
    }
  } catch (error) {
    mostrarErrores(form, error);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(form);
  try {
    const datos = leerFormulario(form);
    if (editando) await Productos.reemplazar(editando, datos);
    else await Productos.crear(datos);
    window.location.hash = "productos";
    avisar("Producto guardado");
  } catch (error) {
    mostrarErrores(form, error);
  }
});

form.elements.imagen.addEventListener("input", vistaPrevia);
$("previewImg").addEventListener("error", (e) => {
  if (!e.target.src.endsWith("iconoimg.png")) e.target.src = "img/iconoimg.png";
});
buscador.addEventListener("input", pintar);

// ---------- Eliminar ----------
function abrirModal(p) {
  porEliminar = p;
  $("modalName").textContent = p.nombre;
  $("modalInfo").textContent = `${p.categoria} · ${pesos(p.precio)}`;
  $("modalImg").src = p.imagen || "img/iconoimg.png";
  modal.hidden = false;
}

modal.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) modal.hidden = true;
});

$("confirmDelete").addEventListener("click", async () => {
  modal.hidden = true;
  try {
    await Productos.eliminar(porEliminar.id);
    await cargarProductos();
    avisar("Producto eliminado");
  } catch (error) {
    avisar(textoDeError(error));
  }
});
