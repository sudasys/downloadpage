
const API_URL = "https://suda-api.suda-movil-api.workers.dev";

const formulario = document.getElementById("formDescarga");
const campoClave = document.getElementById("clave");
const boton = document.getElementById("btnDescargar");
const mensaje = document.getElementById("mensaje");

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = tipo;
}

formulario.addEventListener("submit", async (event) => {
  event.preventDefault();

  const password = campoClave.value.trim();

  if (!password) {
    mostrarMensaje("Introduce tu clave de acceso.", "error");
    return;
  }

  boton.disabled = true;
  boton.textContent = "Verificando acceso...";

  mostrarMensaje("Comprobando la clave de acceso...", "info");

  try {
    const respuesta = await fetch(`${API_URL}/download/access`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ password })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok || !datos.success || !datos.token) {
      throw new Error(
        datos.error || "No fue posible autorizar el acceso."
      );
    }

    mostrarMensaje(
      "Acceso autorizado. Preparando descarga...",
      "info"
    );

    const descarga = document.createElement("form");

    descarga.method = "POST";
    descarga.action = `${API_URL}/download/file`;
    descarga.style.display = "none";

    const token = document.createElement("input");

    token.type = "hidden";
    token.name = "token";
    token.value = datos.token;

    descarga.appendChild(token);
    document.body.appendChild(descarga);

    descarga.submit();

    campoClave.value = "";

    setTimeout(() => {
      descarga.remove();
    }, 5000);

  } catch (error) {
    mostrarMensaje(
      error.message || "No se pudo conectar con el servidor.",
      "error"
    );

  } finally {
    boton.disabled = false;
    boton.textContent = "Acceder y descargar";
  }
});
