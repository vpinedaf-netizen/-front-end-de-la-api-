import { $, crear, leerFormulario, limpiarErrores, mostrarErrores, avisar, textoDeError } from "./dom.js";
import * as Categorias from "../services/categorias.service.js";

const form = $("categoryForm");
const lista = $("categoryItems");
let editando = null;

function modo(categoria) {
  editando = categoria ? categoria.id : null;
  form.reset();
  limpiarErrores(form);
  if (categoria) form.elements.nombre.value = categoria.nombre;
  $("saveCategory").textContent = categoria ? "Guardar cambios" : "Agregar categoría";
  $("cancelEdit").hidden = !categoria;
}

function boton(texto, accion) {
  const b = crear("button", "btn btn--primary", texto);
  b.type = "button";
  b.addEventListener("click", accion);
  return b;
}

async function pintar() {
  try {
    const categorias = await Categorias.listar();
    lista.replaceChildren(...categorias.map((c) => {
      const li = crear("li");
      const acciones = crear("div", "category-actions");
      acciones.append(
        boton("Editar", () => editar(c.id)),
        boton("Eliminar", () => eliminar(c))
      );
      li.append(crear("span", "category-name", c.nombre), acciones);
      return li;
    }));
    $("emptyCategories").hidden = categorias.length !== 0;
  } catch (error) {
    avisar(textoDeError(error));
  }
}

export function cargarCategorias() {
  modo(null);
  pintar();
}

async function editar(id) {
  try {
    modo(await Categorias.obtener(id));
    form.elements.nombre.focus();
  } catch (error) {
    avisar(textoDeError(error));
  }
}

async function eliminar(categoria) {
  if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
  try {
    await Categorias.eliminar(categoria.id);
    cargarCategorias();
  } catch (error) {
    mostrarErrores(form, error);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(form);
  try {
    const datos = leerFormulario(form);
    if (editando) await Categorias.reemplazar(editando, datos);
    else await Categorias.crear(datos);
    cargarCategorias();
  } catch (error) {
    mostrarErrores(form, error);
  }
});

$("cancelEdit").addEventListener("click", () => modo(null));
