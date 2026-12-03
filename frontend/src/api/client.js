const API_URL = "http://localhost:3000/api";

const STORAGE_USUARIOS = "cinebit_usuarios";
const STORAGE_RESENAS = "cinebit_resenas";

function leerUsuarios() {
  return JSON.parse(localStorage.getItem(STORAGE_USUARIOS) || "{}");
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(usuarios));
}

function leerResenas() {
  return JSON.parse(localStorage.getItem(STORAGE_RESENAS) || "[]");
}

function guardarResenas(resenas) {
  localStorage.setItem(STORAGE_RESENAS, JSON.stringify(resenas));
}

// ===== PELÍCULAS (DESDE MONGODB) =====
export async function obtenerPeliculas() {
  const res = await fetch(`${API_URL}/peliculas`);
  if (!res.ok) throw new Error("Error al cargar las películas desde el servidor.");
  return res.json();
}

export async function obtenerPeliculaPorId(id) {
  const res = await fetch(`${API_URL}/peliculas/${id}`);
  if (!res.ok) throw new Error("Película no encontrada.");
  return res.json();
}

// ===== USUARIOS Y AUTENTICACIÓN (CONECTADO A /api/usuarios Y /api/login) =====
export async function registrarUsuario({ usuario, correo, clave, fechaNacimiento }) {
  const res = await fetch(`${API_URL}/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      usuario: usuario.trim(),
      correo: (correo || `${usuario.trim().toLowerCase()}@cinebit.cl`).trim(),
      clave,
      fechaNac: fechaNacimiento
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "No se pudo crear la cuenta.");
  }

  const usuarios = leerUsuarios();
  const nombre = data.usuario.usuario;
  usuarios[nombre] = {
    correo: data.usuario.correo,
    fechaNacimiento,
    favoritos: usuarios[nombre]?.favoritos || []
  };
  guardarUsuarios(usuarios);

  return data.usuario;
}

export async function iniciarSesion({ usuario, clave }) {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ usuario: usuario.trim(), clave })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Usuario o contraseña incorrectos.");
  }
  return data.usuario;
}

export async function obtenerSesionActiva() {
  const res = await fetch(`${API_URL}/login/sesion`, {
    credentials: "include"
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.usuario;
}

export async function cerrarSesionBackend() {
  await fetch(`${API_URL}/login/logout`, {
    method: "POST",
    credentials: "include"
  }).catch(() => { });
}

// ===== PERFIL Y FAVORITOS =====
export async function obtenerPerfil(usuario) {
  const sesion = await obtenerSesionActiva().catch(() => null);
  const usuarios = leerUsuarios();
  const datos = usuarios[usuario] || { fechaNacimiento: "", favoritos: [] };
  const todasResenas = await obtenerResenas();
  const misResenas = todasResenas.filter((r) => {
    const autorId = r.usuarioId?._id ?? r.usuarioId;

    return sesion?.id &&
      String(autorId) === String(sesion.id);
  });

  const todasPeliculas = await obtenerPeliculas().catch(() => []);
  const peliculasFavoritas = todasPeliculas.filter((p) =>
    (datos.favoritos || []).includes(p.id)
  );

  return {
    usuario,
    correo: sesion?.correo || datos.correo || "",
    fechaNacimiento: sesion?.fechaNacimiento
      ? String(sesion.fechaNacimiento).slice(0, 10)
      : datos.fechaNacimiento,
    favoritos: peliculasFavoritas,
    resenas: misResenas
  };
}

export async function alternarFavorito(usuario, peliculaId) {
  if (!usuario) throw new Error("Inicia sesión para guardar favoritos.");
  const usuarios = leerUsuarios();
  if (!usuarios[usuario]) {
    usuarios[usuario] = { fechaNacimiento: "", favoritos: [] };
  }
  const lista = usuarios[usuario].favoritos || [];
  const existe = lista.includes(peliculaId);
  usuarios[usuario].favoritos = existe
    ? lista.filter((id) => id !== peliculaId)
    : [...lista, peliculaId];
  guardarUsuarios(usuarios);
  return !existe;
}

// ===== RESEÑAS (DESDE MONGODB) =====

function adaptarResena(resena, autor = "") {
  return {
    ...resena,
    autor: resena.usuarioId?.usuario || autor,
    estrellas: resena.puntuacion
  };
}

async function solicitarResenas(ruta = "", opciones = {}) {
  const res = await fetch(`${API_URL}/resenas${ruta}`, {
    ...opciones,
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Error al gestionar las reseñas.");
  }

  return data;
}

// CONSULTAR RESEÑAS
export async function obtenerResenas(peliculaId = null) {
  if (peliculaId) {
    const data = await solicitarResenas(
      `/${encodeURIComponent(peliculaId)}`
    );

    return data.resenas.map((r) => adaptarResena(r));
  }

  const data = await solicitarResenas();

  return data.map((r) => adaptarResena(r));
}

// CREAR RESEÑA
export async function crearResena({
  peliculaId, autor, estrellas, texto
}) {
  const data = await solicitarResenas("", {
    method: "POST",
    body: JSON.stringify({
      peliculaId,
      puntuacion: Number(estrellas),
      texto
    })
  });

  return adaptarResena(data.resena, autor);
}

// EDITAR RESEÑA
export async function editarResena(
  id, { autor, estrellas, texto }
) {
  const data = await solicitarResenas(
    `/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        puntuacion: Number(estrellas),
        texto
      })
    }
  );

  return adaptarResena(data.resena, autor);
}

// ELIMINAR RESEÑA
export async function eliminarResena(id) {
  await solicitarResenas(
    `/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}