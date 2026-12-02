const formularioBusqueda = document.getElementById("formulario-busqueda");
const campoBusqueda = document.getElementById("consulta-carta");
const botonBuscar = document.getElementById("boton-buscar-carta");
const estadoBusqueda = document.getElementById("estado-busqueda");
const listaResultados = document.getElementById("resultados-busqueda");

function mostrarResultadosBusqueda(cartas) {
  cartas.forEach((carta) => {
    const fila = document.createElement("li");
    fila.textContent = `${carta.nombre} · ${carta.tipo}`;
    const botonAgregar = crearBotonMazo("Agregar al mazo", () => {
    const mensajeError = agregarCarta(carta);
    estadoBusqueda.textContent = mensajeError || `Agregaste ${carta.nombre} al mazo.`;
    });
    fila.append(" ", botonAgregar);
    listaResultados.append(fila);
  });
}
async function consultarScryfall(consulta) {
  // Preparo el nombre por si tiene espacios o simbolos
  const url = `https://api.scryfall.com/cards/search?q=${encodeURIComponent(consulta)}`; //encode URIComponent() para que no rompa la URL si hay espacios o simbolos
  const respuesta = await fetch(url, { 
    headers: { Accept: "application/json" },// Scryfall devuelve JSON por defecto, pero lo pongo por si acaso
  });

  if (respuesta.status === 404) {
    return [];
  }
  if (!respuesta.ok) {
    throw new Error(`Scryfall respondió con el código ${respuesta.status}.`);
  }

  const datos = await respuesta.json();

  // Dejo solo las primeras 12 cartas para no saturar la lista de resultados
  return datos.data.slice(0, 12).map((carta) => {
    const tipo = carta.type_line || "";
    return {
      id: carta.oracle_id || carta.id,
      nombre: carta.name,
      tipo,
      esTierraBasica: tipo.includes("Basic Land"),
    };
  });
}

async function obtenerCartas(consulta) {
  const clave = `lazy-mtg-busqueda-${consulta.toLowerCase()}`;
  const textoGuardado = localStorage.getItem(clave);

  if (textoGuardado !== null) {
    try {
      const cache = JSON.parse(textoGuardado);
      // Comparo la edad de la copia con diez minutos en milisegundos
      if (Date.now() - cache.guardadoEn < 10 * 60 * 1000) {
        return cache.cartas;
      }
    } catch (error) {
      localStorage.removeItem(clave);
    }
  }

  const cartas = await consultarScryfall(consulta);
  if (cartas.length > 0) {
    try {
      localStorage.setItem(clave, JSON.stringify({
        guardadoEn: Date.now(),
        cartas,
      }));
    } catch (error) {
      console.warn("No se pudo guardar la búsqueda.", error);
    }
  }

  return cartas;
}

async function buscarCartas(evento) { // async porque necesita esperar a que consultarScryfall le devuelva las cartas. Mientras espera, la página muestra que está buscando
  evento.preventDefault();
  const consulta = campoBusqueda.value.trim();
  listaResultados.textContent = "";

  if (consulta === "") {
    estadoBusqueda.textContent = "Que carta buscas? Escribí un nombre o parte de un nombre.";
    return;
  }

  estadoBusqueda.textContent = "Buscando cartas…";
  botonBuscar.disabled = true;

  try {
        const cartas = await obtenerCartas(consulta); // await para esperar a que la promesa se resuelva y obtener el resultado
    if (cartas.length === 0) {
      estadoBusqueda.textContent = "No se encontraron cartas con esa búsqueda.";
    } else {
      mostrarResultadosBusqueda(cartas);
      estadoBusqueda.textContent = `Cartas encontradas: ${cartas.length}.`;
    }
  } catch (error) {
    console.error(error);
    estadoBusqueda.textContent = "No se pudo realizar la búsqueda. Probá de nuevo.";
  } finally {
    // Vuelvo a habilitar el boton aunque falle la consulta, asi no queda deshabilitado para siempre
    botonBuscar.disabled = false;
  }
}

formularioBusqueda.addEventListener("submit", buscarCartas);