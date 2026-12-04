// Cargo la carta del dia al abrir Inicio y permito pedir otra.
const tituloCartaInicio = document.getElementById("titulo-carta-inicio");
const imagenCartaInicio = document.getElementById("imagen-carta-dia");
const nombreCartaInicio = document.getElementById("nombre-carta-dia");
const botonOtraCarta = document.getElementById("boton-otra-carta");
const estadoCartaInicio = document.getElementById("estado-carta-dia");
const claveCartaDia = "lazy-mtg-carta-dia";

function leerCartaDia(fecha) {
  try {
    const guardada = JSON.parse(localStorage.getItem(claveCartaDia) || "null");

    // La fecha permite reutilizar la carta solo durante el dia en que se eligio.
    if (guardada && guardada.fecha === fecha && guardada.nombre && guardada.imagen) {
      return guardada;
    }
  } catch (error) {
    console.warn("No se pudo leer la carta guardada.", error);
  }

  return null;
}

function mostrarCartaInicio(carta, esDelDia) {
  tituloCartaInicio.textContent = esDelDia ? "Carta del día" : "Carta aleatoria";
  nombreCartaInicio.textContent = carta.nombre;
  imagenCartaInicio.src = carta.imagen;
  imagenCartaInicio.classList.remove("oculta");
  estadoCartaInicio.textContent = "";
}

async function cargarCartaInicio(esDelDia) {
  const fecha = new Date().toDateString();
  const guardada = esDelDia ? leerCartaDia(fecha) : null;

  if (guardada) {
    mostrarCartaInicio(guardada, true);
    botonOtraCarta.disabled = false;
    return;
  }

  // Evito otra peticion mientras Scryfall responde.
  botonOtraCarta.disabled = true;
  estadoCartaInicio.textContent = "Cargando carta…";

  try {
    const url = `https://api.scryfall.com/cards/random?q=${encodeURIComponent("is:hires")}`;
    const respuesta = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!respuesta.ok) {
      throw new Error("Scryfall no pudo seleccionar una carta.");
    }

    const datos = await respuesta.json();
    const imagen = obtenerImagenCarta(datos, "large");

    if (!imagen) {
      throw new Error("La carta no tiene una imagen grande disponible.");
    }

    if (!esDelDia && datos.name === nombreCartaInicio.textContent) {
      estadoCartaInicio.textContent = "Salió la misma carta. Probá otra vez.";
      return;
    }

    const carta = { fecha, nombre: datos.name, imagen };
    mostrarCartaInicio(carta, esDelDia);

    // Solo guardo la carta diaria. Las cartas extra se pueden explorar libremente.
    if (esDelDia) {
      try {
        localStorage.setItem(claveCartaDia, JSON.stringify(carta));
      } catch (error) {
        console.warn("No se pudo guardar la carta del día.", error);
      }
    }
  } catch (error) {
    estadoCartaInicio.textContent = "No se pudo cargar la carta. Probá de nuevo.";
  } finally {
    botonOtraCarta.disabled = false;
  }
}

botonOtraCarta.addEventListener("click", () => {
  cargarCartaInicio(nombreCartaInicio.textContent === "");
});

cargarCartaInicio(true);