// Lo único que se guarda en localStorage es el token
const LLAVE = "token";

export const guardarToken = (token) => localStorage.setItem(LLAVE, token);
export const obtenerToken = () => localStorage.getItem(LLAVE);
export const borrarToken = () => localStorage.removeItem(LLAVE);
