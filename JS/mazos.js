const formularioMazo = document.getElementById("formulario-mazo");
const campoMazo = document.getElementById("nombre-mazo");
const errorMazo = document.getElementById("error-nombre-mazo");
const listaMazos = document.getElementById("lista-mazos");
const botonMisMazos = document.getElementById("boton-mis-mazos");
const botonGuardarMazo = document.getElementById("guardar-mazo");
const botonCancelarEdicion = document.getElementById("cancelar-edicion-mazo");
const tituloEditor = document.querySelector("#vista-editor h2");
const claveMazos = "lazy-mtg-mazos";
const mazos = JSON.parse(localStorage.getItem(claveMazos) || "[]");
let mazoEnEdicion = null;

function guardarMazos() {
  // localStorage solo guarda texto, por eso convierto la lista a JSON
  localStorage.setItem(claveMazos, JSON.stringify(mazos));
}

function crearBotonMazo(texto, accion) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.addEventListener("click", accion);
  return boton;
}

function abrirMazo(mazo) {
  // Guardo el mazo entero para que el editor tenga acceso a sus cartas
  mazoActivo = mazo;
  tituloEditor.textContent = mazo.nombre;
  mostrarVista("editor");
}

function editarNombreMazo(mazo) {
  mazoEnEdicion = mazo;
  campoMazo.value = mazo.nombre;
  botonGuardarMazo.textContent = "Guardar nombre";
  botonCancelarEdicion.classList.remove("oculta");
  errorMazo.textContent = "";
  campoMazo.focus();
}

function limpiarFormularioMazo() {
  mazoEnEdicion = null;
  formularioMazo.reset();
  botonGuardarMazo.textContent = "Crear mazo";
  botonCancelarEdicion.classList.add("oculta");
  errorMazo.textContent = "";
}

function eliminarMazo(mazo) {
  const indice = mazos.indexOf(mazo);
  if (indice === -1) {
    return;
  }

  mazos.splice(indice, 1);
  if (mazoActivo === mazo) {
    mazoActivo = null;
    tituloEditor.textContent = "Editor de mazo";
  }
  if (mazoEnEdicion === mazo) {
    limpiarFormularioMazo();
  }
  guardarMazos();
  mostrarMazos();
}

function agregarAccionesMazo(item, mazo) {
  const abrir = crearBotonMazo("Abrir", () => abrirMazo(mazo));
  const renombrar = crearBotonMazo("Renombrar", () => editarNombreMazo(mazo));
  const confirmar = crearBotonMazo("Sí, eliminar", () => eliminarMazo(mazo));
  const cancelar = crearBotonMazo("Cancelar eliminación", mostrarMazos);
  const eliminar = crearBotonMazo("Eliminar", () => {
    eliminar.classList.add("oculta");
    confirmar.classList.remove("oculta");
    cancelar.classList.remove("oculta");
  });

  // Pido un segundo clic para evitar borrar un mazo por accidente
  confirmar.classList.add("oculta");
  cancelar.classList.add("oculta");
  item.append(abrir, renombrar, eliminar, confirmar, cancelar);
}

function mostrarMazos() {
  const perfil = localStorage.getItem(clavePerfilActivo);
  listaMazos.textContent = "";

  // Si cambio de perfil, el formulario vuelve a servir para crear mazos
  if (mazoEnEdicion && mazoEnEdicion.perfil !== perfil) {
    limpiarFormularioMazo();
  }

  mazos.forEach((mazo) => {
    if (mazo.perfil === perfil) {
      const item = document.createElement("li");
      item.textContent = mazo.nombre + " ";
      agregarAccionesMazo(item, mazo);
      listaMazos.append(item);
    }
  });
}

function guardarMazo(evento) {
  evento.preventDefault();
  const nombre = campoMazo.value.trim();
  const perfil = localStorage.getItem(clavePerfilActivo);
  if (!nombre || !perfil) {
    errorMazo.textContent = "Elegí un perfil y escribí el nombre del mazo.";
    return;
  }

  // Si estaba editando, cambio el nombre y conservo las cartas
  if (mazoEnEdicion && mazoEnEdicion.perfil === perfil) {
    mazoEnEdicion.nombre = nombre;
    if (mazoActivo === mazoEnEdicion) {
      tituloEditor.textContent = nombre;
    }
  } else {
    mazos.push({ nombre, perfil, cartas: [] });
  }

  guardarMazos();
  limpiarFormularioMazo();
  mostrarMazos();
}

formularioMazo.addEventListener("submit", guardarMazo);
botonCancelarEdicion.addEventListener("click", limpiarFormularioMazo);
botonMisMazos.addEventListener("click", mostrarMazos);
