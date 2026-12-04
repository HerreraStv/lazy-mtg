// Busco cartas en la cache o en Scryfall y muestro los resultados.
const formularioBusqueda = document.getElementById("formulario-busqueda");
const campoBusqueda = document.getElementById("consulta-carta");
const botonBuscar = document.getElementById("boton-buscar-carta");
const estadoBusqueda = document.getElementById("estado-busqueda");
const listaResultados = document.getElementById("resultados-busqueda");

function mostrarResultadosBusqueda(cartas) {
  cartas.forEach((carta) => {
    const fila = document.createElement("li");

    if (carta.imagen) {
      const miniatura = document.createElement("img");
      miniatura.src = carta.imagen;
      miniatura.alt = "";
      fila.append(miniatura, " ");
    }

    const botonAgregar = crearBotonMazo("Agregar al mazo", () => {
      const mensajeError = agregarCarta(carta);
      estadoBusqueda.textContent = mensajeError || `Agregaste ${carta.nombre} al mazo.`;
    });

    // El nombre al lado de la miniatura ya identifica la carta
    fila.append(`${carta.nombre} · ${carta.tipo}`, " ", botonAgregar);
    listaResultados.append(fila);
  });
}

function obtenerImagenCarta(carta, tamano) {
  // Busco el tamano que pidio la vista.
  if (carta.image_uris && carta.image_uris[tamano]) {
    return carta.image_uris[tamano];
  }

  // Si la imagen viene por caras, uso el frente.
  if (carta.card_faces && carta.card_faces.length > 0) {
    const frente = carta.card_faces[0];
    if (frente.image_uris) {
      return frente.image_uris[tamano] || "";
    }
  }

  return "";
}


async function consultarScryfall(consulta) {
  // Preparo el nombre por si tiene espacios o simbolos
  const url = `https://api.scryfall.com/cards/search?q=${encodeURIComponent(consulta)}`;
  const respuesta = await fetch(url, {
    headers: { Accept: "application/json" },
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
    const tipoFrontal = tipo.split("//")[0];
    const palabrasTipo = tipoFrontal.split("—")[0].split(" ");

    return {
      id: carta.oracle_id || carta.id,
      nombre: carta.name,
      tipo,
      imagen: obtenerImagenCarta(carta, "small"),
      esTierraBasica: palabrasTipo.includes("Basic") && palabrasTipo.includes("Land"),
    };
  });
}

async function obtenerCartas(consulta) {
  const clave = `lazy-mtg-busqueda-v2-${consulta.toLowerCase()}`;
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
      estadoBusqueda.textContent = `Cartas mostradas: ${cartas.length}.`;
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