import { pedir } from "./http.js";

export const registrar = (datos) => pedir("/auth/registro", { metodo: "POST", cuerpo: datos });
export const iniciarSesion = (datos) => pedir("/auth/login", { metodo: "POST", cuerpo: datos });
