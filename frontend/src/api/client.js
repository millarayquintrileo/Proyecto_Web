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

// ===== CENSURA DE PALABRAS (MISMA LÓGICA ORIGINAL DE resenas.js) =====
const palabrasProhibidas = ["mierda", "puta", "wea", "conchetumare", "maricon"];

export function censurarTexto(texto) {
  let textoFiltrado = texto;
  palabrasProhibidas.forEach((palabra) => {
    const regex = new RegExp(palabra, "gi");
    textoFiltrado = textoFiltrado.replace(regex, "❤︎".repeat(palabra.length));
  });
  return textoFiltrado;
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

// ===== USUARIOS Y AUTENTICACIÓN =====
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
    fechaCreacion: data.usuario.createdAt || new Date().toISOString(),
    descripcion: usuarios[nombre]?.descripcion || "",
    favoritos: usuarios[nombre]?.favoritos || []
  };
  guardarUsuarios(usuarios);

  if (fechaNacimiento) {
    localStorage.setItem("userBirthdate", String(fechaNacimiento).slice(0, 10));
  }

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

  if (data.usuario?.fechaNacimiento) {
    localStorage.setItem(
      "userBirthdate",
      String(data.usuario.fechaNacimiento).slice(0, 10)
    );
  }
  return data.usuario;
}

export async function obtenerSesionActiva() {
  const res = await fetch(`${API_URL}/login/sesion`, {
    credentials: "include"
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (data.usuario?.fechaNacimiento) {
    localStorage.setItem(
      "userBirthdate",
      String(data.usuario.fechaNacimiento).slice(0, 10)
    );
  }
  return data.usuario;
}

export async function cerrarSesionBackend() {
  localStorage.removeItem("userBirthdate");
  await fetch(`${API_URL}/login/logout`, {
    method: "POST",
    credentials: "include"
  }).catch(() => {});
}

// ===== PERFIL, DESCRIPCIÓN ("SOBRE MÍ") Y FAVORITOS =====
export async function obtenerPerfil(usuario) {
  const sesion = await obtenerSesionActiva().catch(() => null);
  const usuarios = leerUsuarios();
  const datos = usuarios[usuario] || {
    fechaNacimiento: "",
    fechaCreacion: "",
    descripcion: "",
    favoritos: []
  };
  const todasResenas = leerResenas();
  const misResenas = todasResenas.filter((r) => r.autor === usuario);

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
    fechaCreacion: sesion?.createdAt || datos.fechaCreacion || "",
    descripcion: datos.descripcion || "",
    favoritos: peliculasFavoritas,
    resenas: misResenas
  };
}

export async function actualizarDescripcion(usuario, descripcion) {
  if (!usuario) throw new Error("Inicia sesión para editar tu descripción.");
  const usuarios = leerUsuarios();
  if (!usuarios[usuario]) {
    usuarios[usuario] = { favoritos: [] };
  }
  const limpia = censurarTexto(String(descripcion || "").trim());
  usuarios[usuario].descripcion = limpia;
  guardarUsuarios(usuarios);
  return limpia;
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

// ===== RESEÑAS =====
export async function obtenerResenas(peliculaId = null) {
  const todas = leerResenas();
  if (!peliculaId) return todas;
  return todas.filter((r) => r.peliculaId === peliculaId);
}

export async function crearResena({ peliculaId, autor, estrellas, texto }) {
  if (!autor) throw new Error("Debes iniciar sesión para publicar una reseña.");
  const nota = Number(estrellas);
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    throw new Error("Elige de 1 a 5 estrellas para publicar.");
  }
  if (!texto || !texto.trim()) {
    throw new Error("El comentario no puede estar vacío.");
  }

  const nueva = {
    _id: crypto.randomUUID(),
    peliculaId,
    autor,
    estrellas: nota,
    texto: censurarTexto(texto.trim()),
    createdAt: new Date().toISOString()
  };
  guardarResenas([nueva, ...leerResenas()]);
  return nueva;
}

export async function editarResena(id, { autor, estrellas, texto }) {
  const todas = leerResenas();
  const idx = todas.findIndex((r) => r._id === id);
  if (idx === -1) throw new Error("Reseña no encontrada.");
  if (todas[idx].autor !== autor) {
    throw new Error("No tienes permiso para editar la reseña de otro usuario.");
  }
  if (!texto || !texto.trim()) {
    throw new Error("El comentario no puede quedar vacío.");
  }

  todas[idx] = {
    ...todas[idx],
    estrellas: Number(estrellas),
    texto: censurarTexto(texto.trim())
  };
  guardarResenas(todas);
  return todas[idx];
}

export async function eliminarResena(id, autor) {
  const todas = leerResenas();
  const resena = todas.find((r) => r._id === id);
  if (!resena) throw new Error("Reseña no encontrada.");
  if (resena.autor !== autor) {
    throw new Error("No tienes permiso para eliminar la reseña de otro usuario.");
  }
  guardarResenas(todas.filter((r) => r._id !== id));
}