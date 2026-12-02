const listaCartasMazo = document.getElementById("cartas-del-mazo");
const totalCartasMazo = document.getElementById("total-cartas-mazo");
const estadoMazo = document.getElementById("estado-mazo");

function mostrarEditor() {
  // Limpio la lista para que no queden cartas del mazo anterior
  listaCartasMazo.textContent = "";
  let total = 0;

  mazoActivo.cartas.forEach((carta) => {
    const fila = document.createElement("li");
    fila.textContent = `${carta.nombre} (×${carta.cantidad})`;
    listaCartasMazo.append(fila);

    // Sumo las copias, porque una fila puede tener varias cartas
    total += carta.cantidad;
  });

  totalCartasMazo.textContent = `Total de cartas: ${total}`;
  if (total === 0) {
    estadoMazo.textContent = "Este mazo todavía está vacío.";
  } else {
    estadoMazo.textContent = "";
  }
}