const token = localStorage.getItem("authToken");
const ventanaProyecto = document.getElementById("ventana-proyecto");
const tituloFormulario = document.getElementById("titulo-formulario");
const formularioProyecto = document.getElementById("formulario-proyecto");

function cerrarSesion() {
    localStorage.removeItem("authToken");
    window.location.replace("login.html");
}

async function verificarSesion() {
    try {
        const respuesta = await fetch(`${API_BASE}/projects`, {
            headers: { "auth-token": token },
        });
        if (respuesta.status === 401) {
            cerrarSesion();
        }
    } catch (error) {
        console.error("No se pudo verificar la sesión", error);
    }
}

function abrirFormulario(titulo) {
    formularioProyecto.reset();
    tituloFormulario.textContent = titulo;
    ventanaProyecto.showModal();
}

function cerrarFormulario() {
    ventanaProyecto.close();
}

document.getElementById("boton-agregar").addEventListener("click", () => {
    abrirFormulario("Nuevo proyecto");
});

document.getElementById("boton-cancelar").addEventListener("click", cerrarFormulario);

document.querySelectorAll(".boton-actualizar").forEach((boton) => {
    boton.addEventListener("click", () => {
        abrirFormulario("Actualizar proyecto");
    });
});

formularioProyecto.addEventListener("submit", (evento) => {
    evento.preventDefault();
});

document.getElementById("cerrar-sesion").addEventListener("click", (evento) => {
    evento.preventDefault();
    cerrarSesion();
});

verificarSesion();
