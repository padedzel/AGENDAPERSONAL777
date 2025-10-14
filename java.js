document.addEventListener("DOMContentLoaded", () => {
  const fechaInput = document.getElementById("fecha");
  const verAgendaBtn = document.getElementById("verAgendaBtn");
  const agendaContainer = document.getElementById("agendaContainer");
  const tablaHoras = document.getElementById("tablaHoras");
  const tituloDia = document.getElementById("tituloDia");
  const nuevaTareaModal = document.getElementById("nuevaTareaModal");
  const agregarTareaBtn = document.getElementById("agregarTareaBtn");
  const horaInicioInput = document.getElementById("horaInicio");
  const duracionInput = document.getElementById("duracion");
  const tituloTareaInput = document.getElementById("tituloTarea");
  const listaPendientes = document.getElementById("listaPendientes");

  let tareas = JSON.parse(localStorage.getItem("tareas")) || {};

  // 🗑️ Evento del botón de borrar
  borrarTodoBtn.addEventListener("click", () => {
    if (confirm("¿Seguro que quieres borrar todas las tareas guardadas?")) {
      localStorage.removeItem("tareas");
      tareas = {};
      mostrarPendientes();
      tablaHoras.innerHTML = "";
      alert("✅ Todas las tareas han sido eliminadas.");
    }
  });

  verAgendaBtn.addEventListener("click", () => {
    const fecha = fechaInput.value;
    if (!fecha) return alert("Selecciona una fecha primero.");

    tituloDia.textContent = `Agenda del ${fecha}`;
    agendaContainer.classList.remove("d-none");
    nuevaTareaModal.classList.remove("d-none");

    generarHoras(fecha);
    mostrarTareas(fecha);
  });

  function generarHoras(fecha) {
    tablaHoras.innerHTML = "";
    for (let h = 0; h < 24; h++) {
      const horaStr = `${String(h).padStart(2, "0")}:00`;
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${horaStr}</td>
        <td id="actividad-${fecha}-${horaStr}"></td>
        <td>-</td>
      `;
      tablaHoras.appendChild(fila);
    }
  }

  agregarTareaBtn.addEventListener("click", () => {
    const fecha = fechaInput.value;
    const horaInicio = horaInicioInput.value;
    const duracion = duracionInput.value;
    const titulo = tituloTareaInput.value.trim();

    if (!fecha || !horaInicio || !duracion || !titulo) {
      return alert("Completa todos los campos.");
    }

    const [h, m] = duracion.split(":").map(Number);
    const duracionMin = h * 60 + m;

    if (!tareas[fecha]) tareas[fecha] = [];
    tareas[fecha].push({ horaInicio, duracionMin, titulo });

    localStorage.setItem("tareas", JSON.stringify(tareas));

    mostrarTareas(fecha);
    mostrarPendientes();
    tituloTareaInput.value = "";
  });

  function mostrarTareas(fecha) {
    // ⚠️ No regeneres la tabla aquí; eso borra las tareas
    generarHoras(fecha);

    if (!tareas[fecha] || tareas[fecha].length === 0) return;

    // Ordenar las tareas por hora de inicio
    tareas[fecha].sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

    tareas[fecha].forEach((t, i) => {
      const inicio = convertirMinutos(t.horaInicio);
      const fin = inicio + (t.duracionMin || parseInt(t.duracion) * 60); // compatibilidad con versiones anteriores

      // Pinta las celdas de 30 en 30 minutos
      for (let min = inicio; min < fin; min += 30) {
        const hora = Math.floor(min / 60);
        const minuto = min % 60;
        const horaStr = `${String(hora).padStart(2, "0")}:${String(
          minuto
        ).padStart(2, "0")}`;
        const celda = document.getElementById(`actividad-${fecha}-${horaStr}`);
        if (celda) {
          celda.textContent = t.titulo;
          celda.classList.add("actividad");
          celda.style.background = "#fff48f"; // amarillo suave
          celda.style.fontWeight = "bold";
        }
      }

      // Detectar tiempo libre entre tareas
      const siguiente = tareas[fecha][i + 1];
      if (siguiente) {
        const finTarea = fin;
        const inicioSiguiente = convertirMinutos(siguiente.horaInicio);
        const libreMin = inicioSiguiente - finTarea;
        if (libreMin > 0) {
          const horaLibre = finTarea;
          const horaStr = minutosAHora(horaLibre);
          const celda = document.getElementById(
            `actividad-${fecha}-${horaStr}`
          );
          if (celda && !celda.textContent) {
            celda.textContent = `🕒 Libre (${libreMin} min)`;
            celda.classList.add("libre");
            celda.style.color = "#333";
            celda.style.background = "#dff0d8"; // verde suave
          }
        }
      }
    });
  }

  function generarHoras(fecha) {
    tablaHoras.innerHTML = "";
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        const horaStr = `${String(h).padStart(2, "0")}:${String(m).padStart(
          2,
          "0"
        )}`;
        const fila = document.createElement("tr");
        fila.innerHTML = `
        <td>${horaStr}</td>
        <td id="actividad-${fecha}-${horaStr}"></td>
      `;
        tablaHoras.appendChild(fila);
      }
    }
  }

  function convertirMinutos(horaStr) {
    const [h, m] = horaStr.split(":").map(Number);
    return h * 60 + m;
  }

  function minutosAHora(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function mostrarPendientes() {
    listaPendientes.innerHTML = "";

    let hayTareas = false;

    Object.entries(tareas).forEach(([fecha, lista]) => {
      if (!lista || lista.length === 0) return;

      lista.forEach((t) => {
        hayTareas = true;
        const duracion = t.duracionMin || parseInt(t.duracion) * 60 || 0;
        const horas = Math.floor(duracion / 60);
        const minutos = duracion % 60;
        const duracionStr = `${horas > 0 ? horas + "h " : ""}${
          minutos > 0 ? minutos + "min" : ""
        }`;

        const li = document.createElement("li");
        li.classList.add("list-group-item");
        li.textContent = `${fecha} - ${t.horaInicio} (${duracionStr}): ${t.titulo}`;
        listaPendientes.appendChild(li);
      });
    });

    if (!hayTareas) {
      const li = document.createElement("li");
      li.classList.add("list-group-item", "text-muted");
      li.textContent = "No hay tareas pendientes.";
      listaPendientes.appendChild(li);
    }
  }
});

/* =======================================================
   🔄 SINCRONIZACIÓN CON GOOGLE CALENDAR
   ======================================================= */

const CLIENT_ID =
  "123644078849-sd42com0c6g10mjlko4v2vgkog2g5jp0.apps.googleusercontent.com"; // ← Reemplaza con tu Client ID de Google
const SCOPES = "https://www.googleapis.com/auth/calendar.events";

let gapiLoaded = false;
let tokenClient;

function initGoogleAPI() {
  gapi.load("client", async () => {
    await gapi.client.init({
      discoveryDocs: [
        "https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest",
      ],
    });
    gapiLoaded = true;
  });

  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: (tokenResponse) => {
      console.log("Autenticado en Google:", tokenResponse);
      alert("✅ Conectado con Google Calendar");
    },
  });
}

function autenticarGoogle() {
  if (!gapiLoaded) {
    alert("Cargando Google API... intenta en unos segundos.");
    return;
  }
  tokenClient.requestAccessToken({ prompt: "consent" });
}

async function agregarEventoGoogle(fecha, horaInicio, duracion, titulo) {
  if (!gapi.client.getToken()) {
    autenticarGoogle();
    return;
  }

  const inicio = new Date(`${fecha}T${horaInicio}:00`);
  const fin = new Date(inicio.getTime() + duracion * 60 * 60 * 1000);

  const evento = {
    summary: titulo,
    start: { dateTime: inicio.toISOString(), timeZone: "America/Bogota" },
    end: { dateTime: fin.toISOString(), timeZone: "America/Bogota" },
  };

  await gapi.client.calendar.events.insert({
    calendarId: "primary",
    resource: evento,
  });

  alert("✅ Tarea añadida a tu Google Calendar");
}
const borrarTodoBtn = document.getElementById("borrarTodoBtn");
borrarTodoBtn.addEventListener("click", () => {
  if (confirm("¿Seguro que quieres borrar todas las tareas guardadas?")) {
    localStorage.removeItem("tareas");
    tareas = {};
    mostrarPendientes();
    tablaHoras.innerHTML = "";
    alert("✅ Todas las tareas han sido eliminadas.");
  }
});

window.addEventListener("load", initGoogleAPI);
