const vistas = document.querySelectorAll(".vista");
const botonesVista = document.querySelectorAll("[data-vista]");
const botonesMenu = document.querySelectorAll("nav [data-vista]");
const mensajeNavegacion = document.getElementById("mensaje-navegacion");
let mazoActivo = null;

function mostrarVista(vista) {
  // Comprueba si la vista tiene los datos que necesita
  if (vista !== "inicio" && vista !== "perfiles" && !localStorage.getItem(clavePerfilActivo)) {
    mensajeNavegacion.textContent = "Elegí un perfil para continuar.";
    return;
  }

  // Un mazo abierto solo se puede usar desde el perfil de su dueño
  if (
    vista === "editor" &&
    (!mazoActivo || mazoActivo.perfil !== localStorage.getItem(clavePerfilActivo))
  ) {
    mensajeNavegacion.textContent = "Abrí un mazo desde Mis mazos.";
    return;
  }

  // Oculta las vistas y muestra la que se eligio
  vistas.forEach((seccion) => {
    seccion.classList.add("oculta");
  });
  document.getElementById(`vista-${vista}`).classList.remove("oculta");
  mensajeNavegacion.textContent = "";

  // Marco el boton activo solo despues de mostrar la vista.
  botonesMenu.forEach((boton) => {
    if (boton.dataset.vista === vista) {
      boton.setAttribute("aria-current", "page");
    } else {
      boton.removeAttribute("aria-current");
    }
  });

  if (vista === "editor") {
    mostrarEditor();
  }
}

botonesVista.forEach((boton) => {
  boton.addEventListener("click", () => {
    mostrarVista(boton.dataset.vista);
  });
});