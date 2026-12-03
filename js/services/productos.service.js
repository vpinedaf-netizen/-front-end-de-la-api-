import { pedir } from "./http.js";

export const listar = () => pedir("/productos");
export const obtener = (id) => pedir(`/productos/${id}`);
export const crear = (datos) => pedir("/productos", { metodo: "POST", cuerpo: datos, protegida: true });
export const reemplazar = (id, datos) => pedir(`/productos/${id}`, { metodo: "PUT", cuerpo: datos, protegida: true });
export const modificar = (id, datos) => pedir(`/productos/${id}`, { metodo: "PATCH", cuerpo: datos, protegida: true });
export const eliminar = (id) => pedir(`/productos/${id}`, { metodo: "DELETE", protegida: true });
