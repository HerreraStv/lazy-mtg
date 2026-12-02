
const formularioPerfil = document.getElementById("formulario-perfil");
const campoNombre = document.getElementById("nombre-perfil");
const errorNombre = document.getElementById("error-nombre-perfil");
const estadoPerfil = document.createElement("p");
const clavePerfilActivo = "lazy-mtg-perfil-activo";
formularioPerfil.append(estadoPerfil);

// Recupera el perfil al recargar la pagina
const perfilGuardado = localStorage.getItem(clavePerfilActivo);
const clavePerfiles = "lazy-mtg-perfiles";
let perfiles = [];

// Recupera la lista guardada en el navegador
try {
  const listaGuardada = localStorage.getItem(clavePerfiles);
  if (listaGuardada) {
    perfiles = JSON.parse(listaGuardada);
  }
} catch (error) {
  console.error("No se pudo leer la lista de perfiles.", error);
}

function guardarPerfil(nombre) {
  if (nombre && !perfiles.includes(nombre)) {
    perfiles.push(nombre);
    localStorage.setItem(clavePerfiles, JSON.stringify(perfiles));
  }
}

// Conserva el perfil que ya estaba activo
guardarPerfil(perfilGuardado);
if (perfilGuardado) {
  estadoPerfil.textContent = `Perfil activo: ${perfilGuardado}`;
}

function crearPerfil(evento) {
  evento.preventDefault();

  // Un nombre con solo espacios tambien esta vacio
  const nombre = campoNombre.value.trim();
  if (nombre === "") {
    errorNombre.textContent = "Escribí un nombre para el perfil.";
    return;
  }

  // Guarda el perfil y actualiza lo que se ve
  guardarPerfil(nombre);
  activarPerfil(nombre);
  mostrarPerfiles(nombre);
  errorNombre.textContent = "";
  campoNombre.value = "";
}

formularioPerfil.addEventListener("submit", crearPerfil);
const selectorPerfil = document.getElementById("selector-perfil");

// Llena el selector con los perfiles que se guardaron y selecciona el que estaba activo
function mostrarPerfiles(nombreActivo) {
  selectorPerfil.textContent = "";

  perfiles.forEach((nombre) => {
    const opcion = document.createElement("option");
    opcion.value = nombre;
    opcion.textContent = nombre;
    selectorPerfil.append(opcion);
  });

  selectorPerfil.value = nombreActivo || "";
}

function activarPerfil(nombre) {
  localStorage.setItem(clavePerfilActivo, nombre);
  estadoPerfil.textContent = `Perfil activo: ${nombre}`;
}

selectorPerfil.addEventListener("change", () => {
  activarPerfil(selectorPerfil.value);
});

mostrarPerfiles(perfilGuardado);