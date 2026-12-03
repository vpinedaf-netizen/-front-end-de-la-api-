import { $, leerFormulario, limpiarErrores, mostrarErrores } from "./dom.js";
import * as Auth from "../services/auth.service.js";
import { guardarToken, obtenerToken } from "../sesion.js";

if (obtenerToken()) window.location.href = "app.html";

const loginForm = $("loginForm");
const registroForm = $("registroForm");

function mostrar(registro) {
  loginForm.hidden = registro;
  registroForm.hidden = !registro;
  $("exito").hidden = true;
  limpiarErrores(loginForm);
  limpiarErrores(registroForm);
}

$("irRegistro").addEventListener("click", () => mostrar(true));
$("irLogin").addEventListener("click", () => mostrar(false));

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(loginForm);
  try {
    const { token } = await Auth.iniciarSesion(leerFormulario(loginForm));
    guardarToken(token);
    window.location.href = "app.html";
  } catch (error) {
    mostrarErrores(loginForm, error);
  }
});

registroForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(registroForm);
  try {
    const datos = leerFormulario(registroForm);
    await Auth.registrar(datos);
    registroForm.reset();
    mostrar(false);
    loginForm.elements.correo.value = datos.correo;
    $("exito").hidden = false;
  } catch (error) {
    mostrarErrores(registroForm, error);
  }
});
