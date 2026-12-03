import { pedir } from "./http.js";

// Público: lo usa el comprador desde la tienda
export const crear = (datos) => pedir("/pedidos", { metodo: "POST", cuerpo: datos });

export const listar = () => pedir("/pedidos", { protegida: true });
export const obtener = (id) => pedir(`/pedidos/${id}`, { protegida: true });
export const modificar = (id, datos) => pedir(`/pedidos/${id}`, { metodo: "PATCH", cuerpo: datos, protegida: true });
