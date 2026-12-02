const formularioLogin = document.getElementById("formulario-login");
const mensaje = document.getElementById("mensaje");
const botonLogin = formularioLogin.querySelector("button");

function guardarToken(token) {
    localStorage.setItem("authToken", token);
}

async function iniciarSesion(credenciales) {
    const respuesta = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credenciales),
    });
    const datos = await respuesta.json();

    if (respuesta.status === 401) {
        throw new Error("Correo o contraseña incorrectos");
    }
    if (!respuesta.ok) {
        throw new Error(datos.message || "No se pudo iniciar sesión");
    }
    return datos;
}

formularioLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensaje.textContent = "";

    const credenciales = {
        email: document.getElementById("correo").value.trim(),
        password: document.getElementById("contrasena").value,
    };

    botonLogin.disabled = true;
    botonLogin.textContent = "Entrando...";

    try {
        const datos = await iniciarSesion(credenciales);
        guardarToken(datos.token);
        window.location.href = "home.html";
    } catch (error) {
        mensaje.textContent = error.message;
        botonLogin.disabled = false;
        botonLogin.textContent = "Iniciar sesión";
    }
});
