import { API_URL } from "../config.js";
import { obtenerToken, borrarToken } from "../sesion.js";

// Función común de fetch que usan todos los servicios
export async function pedir(ruta, { metodo = "GET", cuerpo, protegida = false } = {}) {
  const headers = {};
  if (cuerpo) headers["Content-Type"] = "application/json";
  if (protegida) headers.Authorization = `Bearer ${obtenerToken()}`;

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
  } catch (e) {
    throw { errores: {}, mensaje: "No se pudo conectar con la API" };
  }

  if (respuesta.status === 204) return null;
  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    // Sesión vencida o no válida: se vuelve al login
    if (respuesta.status === 401 && protegida) {
      borrarToken();
      window.location.href = "index.html";
    }
    throw { status: respuesta.status, errores: datos.errores || {}, mensaje: datos.mensaje || "" };
  }
  return datos;
}
