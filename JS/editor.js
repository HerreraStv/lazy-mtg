const listaCartasMazo = document.getElementById("cartas-del-mazo");
const totalCartasMazo = document.getElementById("total-cartas-mazo");
const estadoMazo = document.getElementById("estado-mazo");
const maximoCopias = 4;
const minimoCartas = 60;
function mostrarEditor() {
  // Limpio la lista para que no queden cartas del mazo anterior
  listaCartasMazo.textContent = "";
  let total = 0;

  mazoActivo.cartas.forEach((carta) => {
    const fila = document.createElement("li");
    fila.textContent = `${carta.nombre} (×${carta.cantidad})`;
    const botonRestar = crearBotonMazo("−", () => quitarCarta(carta));
    const botonSumar = crearBotonMazo("+", () => agregarCarta(carta));
    botonSumar.setAttribute("aria-label", `Agregar una copia de ${carta.nombre}`);
    botonRestar.setAttribute("aria-label", `Quitar una copia de ${carta.nombre}`);

    fila.append(" ", botonSumar, " ", botonRestar);
    listaCartasMazo.append(fila);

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
}
// Uso una criatura y una tierra basica para probar los dos escenarios de cartas, y que se pueda ver la diferencia entre ellas en el editor.
const criaturaDePrueba = {
  id: "prueba-criatura",
  nombre: "Criatura de prueba",
  tipo: "Criatura",
  esTierraBasica: false,
};

const islaDePrueba = {
  id: "prueba-isla",
  nombre: "Isla de prueba",
  tipo: "Tierra básica",
  esTierraBasica: true,
};

function agregarCarta(carta) {
  const perfil = localStorage.getItem(clavePerfilActivo);
  if (!mazoActivo || mazoActivo.perfil !== perfil) {
    return;
  }

  // Busco el ID para sumar otra copia en la misma fila, o crear una nueva fila si no estaba
  const entrada = mazoActivo.cartas.find((item) => item.id === carta.id);
  if (entrada && !entrada.esTierraBasica && entrada.cantidad >= maximoCopias) {
    estadoMazo.textContent = `El límite es de ${maximoCopias} copias de ${carta.nombre}.`;
    return;
  }
  if (entrada) {
    entrada.cantidad += 1;
  } else {
    mazoActivo.cartas.push({
      id: carta.id,
      nombre: carta.nombre,
      tipo: carta.tipo,
      esTierraBasica: carta.esTierraBasica,
      cantidad: 1,
    });
  }

  guardarMazos();
  mostrarEditor();
}

document.getElementById("agregar-criatura-prueba").addEventListener("click", () => {
  agregarCarta(criaturaDePrueba);
});
document.getElementById("agregar-isla-prueba").addEventListener("click", () => {
  agregarCarta(islaDePrueba);
});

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
  mostrarEditor();
}