// Muestro las cartas del mazo, cuento sus copias y reviso las reglas.
const listaCartasMazo = document.getElementById("cartas-del-mazo");
const totalCartasMazo = document.getElementById("total-cartas-mazo");
const estadoMazo = document.getElementById("estado-mazo");
const maximoCopias = 4;
const minimoCartas = 60;
function mostrarEditor(idCartaConFoco, accionConFoco) {
  let botonConFoco = null;

  // Limpio la lista para que no queden cartas del mazo anterior
  listaCartasMazo.textContent = "";
  let total = 0;

  mazoActivo.cartas.forEach((carta) => {
    const fila = document.createElement("li");
    // La URL guardada permite mostrar la imagen al volver a abrir el mazo.
    if (carta.imagen) {
      const miniatura = document.createElement("img");
      miniatura.src = carta.imagen;
      miniatura.alt = ""; // El nombre ya aparece en esta fila.
      fila.append(miniatura, " ");
    }

    fila.append(`${carta.nombre} (×${carta.cantidad})`);
    const botonRestar = crearBotonMazo("−", () => quitarCarta(carta));
    const botonSumar = crearBotonMazo("+", () => agregarCarta(carta, "+"));
    botonSumar.setAttribute("aria-label", `Agregar una copia de ${carta.nombre}`);
    botonRestar.setAttribute("aria-label", `Quitar una copia de ${carta.nombre}`);

    fila.append(" ", botonSumar, " ", botonRestar);
    listaCartasMazo.append(fila);

    if (carta.id === idCartaConFoco && accionConFoco) {
      botonConFoco = accionConFoco === "+" ? botonSumar : botonRestar;
    }

    // Sumo las copias, porque una fila puede tener varias cartas
    total += carta.cantidad;
  });

  totalCartasMazo.textContent = `Total de cartas: ${total}`;
  // Reviso los mazos que se guardaron antes de poner el limite
  const cartaExcedida = mazoActivo.cartas.find((carta) => {
    return !carta.esTierraBasica && carta.cantidad > maximoCopias;
  });

  if (cartaExcedida) {
    estadoMazo.textContent = `Reducí a ${maximoCopias} las copias de ${cartaExcedida.nombre}.`;
  } else if (total === 0) {
    estadoMazo.textContent = `Este mazo todavía está vacío. Faltan ${minimoCartas} cartas.`;
  } else if (total < minimoCartas) {
    estadoMazo.textContent = `Cartas que faltan para completar el mazo: ${minimoCartas - total}.`;
  } else {
    estadoMazo.textContent = "Mazo completo.";
  }

  // Devuelvo el foco al boton nuevo para poder seguir usando Enter
  if (botonConFoco) {
    botonConFoco.focus();
  } else if (accionConFoco === "-") {
    document.querySelector('[data-vista="editor"]').focus();
  }
}

function agregarCarta(carta, accionConFoco) {
  const perfil = localStorage.getItem(clavePerfilActivo);
  if (!mazoActivo || mazoActivo.perfil !== perfil) {
    return "Abrí un mazo de tu perfil para agregar cartas.";
  }

  // Busco el ID para sumar otra copia en la misma fila, o crear una nueva fila si no estaba
  const entrada = mazoActivo.cartas.find((item) => item.id === carta.id);
  if (entrada && !entrada.esTierraBasica && entrada.cantidad >= maximoCopias) {
    const mensajeError = `El límite es de ${maximoCopias} copias de ${carta.nombre}.`;
    estadoMazo.textContent = mensajeError;
    return mensajeError;
  }

  if (entrada) {
    entrada.cantidad += 1;
  } else {
    mazoActivo.cartas.push({
      id: carta.id,
      nombre: carta.nombre,
      tipo: carta.tipo,
      // Guardo la direccion de la miniatura junto con los datos de la carta.
      imagen: carta.imagen,
      esTierraBasica: carta.esTierraBasica,
      cantidad: 1,
    });
  }

  guardarMazos();
  mostrarEditor(carta.id, accionConFoco);
  return "";
}

function quitarCarta(carta) {
  const perfil = localStorage.getItem(clavePerfilActivo);
  if (!mazoActivo || mazoActivo.perfil !== perfil) {
    return;
  }

  const indice = mazoActivo.cartas.indexOf(carta);
  if (indice === -1) {
    return;
  }

  // Si era la ultima copia, quito la carta de la lista
  if (carta.cantidad > 1) {
    carta.cantidad -= 1;
  } else {
    mazoActivo.cartas.splice(indice, 1);
  }

  guardarMazos();
  mostrarEditor(carta.id, "-");
}