// Utilidades de DOM compartidas por las páginas
export const $ = (id) => document.getElementById(id);

export function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

export const pesos = (n) => "$" + Number(n).toLocaleString("es-CO") + " COP";

export function imagen(url, alt, clase) {
  const img = crear("img", clase);
  img.alt = alt;
  img.onerror = () => { img.onerror = null; img.src = "img/iconoimg.png"; };
  img.src = url || "img/iconoimg.png";
  return img;
}

export const leerFormulario = (form) => Object.fromEntries(new FormData(form));

export function limpiarErrores(form) {
  form.querySelectorAll("[data-error]").forEach((p) => { p.textContent = ""; p.hidden = true; });
  form.querySelectorAll(".is-invalid").forEach((c) => c.classList.remove("is-invalid"));
}

// Pone cada mensaje de la API debajo de su campo.
// Lo que no corresponde a un campo va en el mensaje general del formulario.
export function mostrarErrores(form, error) {
  limpiarErrores(form);
  const sueltos = [];

  for (const [campo, mensaje] of Object.entries(error.errores || {})) {
    const hueco = form.querySelector(`[data-error="${campo}"]`);
    if (!hueco) { sueltos.push(mensaje); continue; }
    hueco.textContent = mensaje;
    hueco.hidden = false;
    form.elements[campo]?.classList.add("is-invalid");
  }
  if (error.mensaje) sueltos.push(error.mensaje);

  const general = form.querySelector('[data-error="general"]');
  if (general && sueltos.length) {
    general.textContent = sueltos.join(". ");
    general.hidden = false;
  }
}

export function avisar(texto) {
  const toast = $("toast");
  toast.textContent = texto;
  toast.classList.add("is-visible");
  clearTimeout(avisar.reloj);
  avisar.reloj = setTimeout(() => toast.classList.remove("is-visible"), 3500);
}

export const textoDeError = (error) =>
  Object.values(error.errores || {}).join(". ") || error.mensaje || "Ocurrió un error";
