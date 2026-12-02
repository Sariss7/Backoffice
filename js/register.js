const formularioRegistro = document.getElementById("formulario-registro");
const mensaje = document.getElementById("mensaje");
const botonRegistro = formularioRegistro.querySelector("button");

async function registrarUsuario(usuario) {
    const respuesta = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(usuario),
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.message || "No se pudo crear la cuenta");
    }
    return datos;
}

formularioRegistro.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensaje.textContent = "";
    mensaje.classList.remove("mensaje--exito");

    const contrasena = document.getElementById("contrasena").value;
    const confirmarContrasena = document.getElementById("confirmar-contrasena").value;

    if (contrasena !== confirmarContrasena) {
        mensaje.textContent = "Las contraseñas no coinciden";
        return;
    }

    const usuario = {
        name: document.getElementById("nombre").value.trim(),
        email: document.getElementById("correo").value.trim(),
        itsonId: document.getElementById("id-itson").value.trim(),
        password: contrasena,
    };

    botonRegistro.disabled = true;
    botonRegistro.textContent = "Creando cuenta...";

    try {
        await registrarUsuario(usuario);
        mensaje.classList.add("mensaje--exito");
        mensaje.textContent = "Cuenta creada, ahora puedes iniciar sesión";
        formularioRegistro.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);
    } catch (error) {
        mensaje.textContent = error.message;
        botonRegistro.disabled = false;
        botonRegistro.textContent = "Crear cuenta";
    }
});
