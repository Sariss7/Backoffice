const token = localStorage.getItem("authToken");
const listaProyectos = document.getElementById("lista-proyectos");
const tarjetaAgregar = document.getElementById("boton-agregar").parentElement;
const plantillaProyecto = document.getElementById("plantilla-proyecto");
const estadoProyectos = document.getElementById("estado-proyectos");
const totalProyectos = document.getElementById("total-proyectos");
const textoTotal = document.getElementById("texto-total");
const ventanaProyecto = document.getElementById("ventana-proyecto");
const tituloFormulario = document.getElementById("titulo-formulario");
const formularioProyecto = document.getElementById("formulario-proyecto");
const mensajeFormulario = document.getElementById("mensaje-formulario");
const botonGuardar = document.getElementById("boton-guardar");

const ventanaEliminar = document.getElementById("ventana-eliminar");
const mensajeEliminar = document.getElementById("mensaje-eliminar");
const botonConfirmarEliminar = document.getElementById("boton-confirmar-eliminar");

let idProyectoEditando = null;
let idProyectoEliminar = null;

function cerrarSesion() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userId");
    window.location.replace("login.html");
}

async function revisarRespuesta(respuesta, mensajeError) {
    if (respuesta.status === 401) {
        cerrarSesion();
        throw new Error("Tu sesión expiró, vuelve a iniciar sesión");
    }
    if (!respuesta.ok) {
        throw new Error(mensajeError);
    }
    return respuesta.json();
}

async function obtenerProyectos() {
    const respuesta = await fetch(`${API_BASE}/projects`, {
        headers: { "auth-token": token },
    });
    return revisarRespuesta(respuesta, "No se pudieron cargar los proyectos");
}

async function obtenerProyecto(idProyecto) {
    const respuesta = await fetch(`${API_BASE}/projects/${idProyecto}`, {
        headers: { "auth-token": token },
    });
    return revisarRespuesta(respuesta, "No se encontró el proyecto");
}

async function crearProyecto(proyecto) {
    const respuesta = await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "auth-token": token,
        },
        body: JSON.stringify(proyecto),
    });
    return revisarRespuesta(respuesta, "No se pudo guardar el proyecto");
}

async function actualizarProyecto(idProyecto, cambios) {
    const respuesta = await fetch(`${API_BASE}/projects/${idProyecto}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "auth-token": token,
        },
        body: JSON.stringify(cambios),
    });
    return revisarRespuesta(respuesta, "No se pudo actualizar el proyecto");
}

async function eliminarProyecto(idProyecto) {
    const respuesta = await fetch(`${API_BASE}/projects/${idProyecto}`, {
        method: "DELETE",
        headers: { "auth-token": token },
    });
    return revisarRespuesta(respuesta, "No se pudo eliminar el proyecto");
}

function separarPorComas(texto) {
    return texto
        .split(",")
        .map((parte) => parte.trim())
        .filter((parte) => parte !== "");
}

function crearTarjeta(proyecto) {
    const tarjeta = plantillaProyecto.content.cloneNode(true);

    tarjeta.querySelector(".proyecto__titulo").textContent = proyecto.title;
    tarjeta.querySelector(".proyecto__descripcion").textContent = proyecto.description;

    const listaTecnologias = tarjeta.querySelector(".proyecto__tecnologias");
    const tecnologias = proyecto.technologies || [];
    tecnologias.forEach((tecnologia) => {
        const etiqueta = document.createElement("li");
        etiqueta.textContent = tecnologia;
        listaTecnologias.appendChild(etiqueta);
    });

    const contenedorImagenes = tarjeta.querySelector(".proyecto__imagenes");
    const imagenes = proyecto.images || [];
    imagenes.forEach((enlace) => {
        const imagen = document.createElement("img");
        imagen.src = enlace;
        imagen.alt = `Imagen de ${proyecto.title}`;
        imagen.loading = "lazy";
        imagen.addEventListener("error", () => imagen.remove());
        contenedorImagenes.appendChild(imagen);
    });

    const enlaceRepositorio = tarjeta.querySelector(".proyecto__enlace");
    if (proyecto.repository) {
        enlaceRepositorio.href = proyecto.repository;
    } else {
        enlaceRepositorio.remove();
    }

    tarjeta.querySelector(".boton-actualizar").addEventListener("click", () => {
        abrirEdicion(proyecto._id);
    });

    tarjeta.querySelector(".boton-eliminar").addEventListener("click", () => {
        confirmarEliminacion(proyecto);
    });

    return tarjeta;
}

function mostrarTotal(cantidad) {
    totalProyectos.textContent = cantidad;
    textoTotal.textContent = cantidad === 1 ? "proyecto registrado" : "proyectos registrados";
}

async function cargarProyectos() {
    try {
        const proyectos = await obtenerProyectos();

        listaProyectos.querySelectorAll(".proyecto").forEach((tarjeta) => tarjeta.remove());
        proyectos.forEach((proyecto) => {
            listaProyectos.insertBefore(crearTarjeta(proyecto), tarjetaAgregar);
        });

        mostrarTotal(proyectos.length);
        estadoProyectos.textContent = proyectos.length === 0 ? "Aún no tienes proyectos, agrega el primero" : "";
    } catch (error) {
        estadoProyectos.textContent = error.message;
    }
}

function abrirFormulario(titulo) {
    formularioProyecto.reset();
    mensajeFormulario.textContent = "";
    tituloFormulario.textContent = titulo;
    ventanaProyecto.showModal();
}

function cerrarFormulario() {
    idProyectoEditando = null;
    ventanaProyecto.close();
}

async function abrirEdicion(idProyecto) {
    try {
        const proyecto = await obtenerProyecto(idProyecto);
        abrirFormulario("Actualizar proyecto");
        idProyectoEditando = idProyecto;

        document.getElementById("titulo").value = proyecto.title;
        document.getElementById("descripcion").value = proyecto.description;
        document.getElementById("tecnologias").value = (proyecto.technologies || []).join(", ");
        document.getElementById("repositorio").value = proyecto.repository || "";
        document.getElementById("imagenes").value = (proyecto.images || []).join(", ");
    } catch (error) {
        alert(error.message);
    }
}

function confirmarEliminacion(proyecto) {
    idProyectoEliminar = proyecto._id;
    document.getElementById("nombre-eliminar").textContent = proyecto.title;
    mensajeEliminar.textContent = "";
    ventanaEliminar.showModal();
}

document.getElementById("boton-cancelar-eliminar").addEventListener("click", () => {
    ventanaEliminar.close();
});

botonConfirmarEliminar.addEventListener("click", async () => {
    botonConfirmarEliminar.disabled = true;

    try {
        await eliminarProyecto(idProyectoEliminar);
        ventanaEliminar.close();
        cargarProyectos();
    } catch (error) {
        mensajeEliminar.textContent = error.message;
    }

    botonConfirmarEliminar.disabled = false;
});

document.getElementById("boton-agregar").addEventListener("click", () => {
    idProyectoEditando = null;
    abrirFormulario("Nuevo proyecto");
});

document.getElementById("boton-cancelar").addEventListener("click", cerrarFormulario);

formularioProyecto.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensajeFormulario.textContent = "";

    const proyecto = {
        title: document.getElementById("titulo").value.trim(),
        description: document.getElementById("descripcion").value.trim(),
        technologies: separarPorComas(document.getElementById("tecnologias").value),
        images: separarPorComas(document.getElementById("imagenes").value),
    };

    const repositorio = document.getElementById("repositorio").value.trim();
    if (repositorio) {
        proyecto.repository = repositorio;
    }

    botonGuardar.disabled = true;

    try {
        if (idProyectoEditando) {
            await actualizarProyecto(idProyectoEditando, proyecto);
        } else {
            const idUsuario = localStorage.getItem("userId");
            if (idUsuario) {
                proyecto.userId = idUsuario;
            }
            await crearProyecto(proyecto);
        }
        cerrarFormulario();
        cargarProyectos();
    } catch (error) {
        mensajeFormulario.textContent = error.message;
    }

    botonGuardar.disabled = false;
});

document.getElementById("cerrar-sesion").addEventListener("click", (evento) => {
    evento.preventDefault();
    cerrarSesion();
});

cargarProyectos();
