import { $, crear, pesos, avisar, textoDeError } from "./dom.js";
import * as Pedidos from "../services/pedidos.service.js";

const lista = $("pedidosLista");

async function verDetalle(id, caja) {
  if (!caja.hidden) { caja.hidden = true; return; }
  try {
    const p = await Pedidos.obtener(id);
    const ul = crear("ul");
    p.detalle.forEach((d) => {
      ul.append(crear("li", "", `${d.cantidad} × ${d.producto} · ${pesos(d.precioUnitario)} = ${pesos(d.subtotal)}`));
    });
    caja.replaceChildren(
      crear("p", "", `Correo: ${p.correo} · Teléfono: ${p.telefono}`),
      crear("p", "", `Dirección: ${p.direccion}`),
      ul
    );
    caja.hidden = false;
  } catch (error) {
    avisar(textoDeError(error));
  }
}

async function completar(id) {
  try {
    await Pedidos.modificar(id, { estado: "COMPLETADO" });
    await cargarPedidos();
    avisar("Pedido completado");
  } catch (error) {
    avisar(textoDeError(error));
  }
}

export async function cargarPedidos() {
  try {
    const pedidos = await Pedidos.listar();
    lista.replaceChildren(...pedidos.map((p) => {
      const tarjeta = crear("article", "category-card pedido");
      const detalle = crear("div", "pedido__detalle");
      detalle.hidden = true;

      const acciones = crear("div", "category-actions");
      const ver = crear("button", "btn btn--outline", "Ver detalle");
      ver.type = "button";
      ver.addEventListener("click", () => verDetalle(p.id, detalle));
      acciones.append(ver);

      if (p.estado !== "COMPLETADO") {
        const hecho = crear("button", "btn btn--primary", "Marcar como completado");
        hecho.type = "button";
        hecho.addEventListener("click", () => completar(p.id));
        acciones.append(hecho);
      }

      tarjeta.append(
        crear("h2", "", `Pedido #${p.id} · ${p.nombres} ${p.apellidos}`),
        crear("p", "", `${new Date(p.fecha).toLocaleString("es-CO")} · ${pesos(p.total)}`),
        crear("span", "badge" + (p.estado === "COMPLETADO" ? "" : " badge--pendiente"), p.estado),
        acciones,
        detalle
      );
      return tarjeta;
    }));
    $("sinPedidos").hidden = pedidos.length !== 0;
  } catch (error) {
    avisar(textoDeError(error));
  }
}
