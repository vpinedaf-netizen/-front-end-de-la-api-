import { pedir } from "./http.js";

export const listar = () => pedir("/categorias");
export const obtener = (id) => pedir(`/categorias/${id}`);
export const crear = (datos) => pedir("/categorias", { metodo: "POST", cuerpo: datos, protegida: true });
export const reemplazar = (id, datos) => pedir(`/categorias/${id}`, { metodo: "PUT", cuerpo: datos, protegida: true });
export const modificar = (id, datos) => pedir(`/categorias/${id}`, { metodo: "PATCH", cuerpo: datos, protegida: true });
export const eliminar = (id) => pedir(`/categorias/${id}`, { metodo: "DELETE", protegida: true });
