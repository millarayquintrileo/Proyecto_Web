const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ===== PELÍCULAS (Conectado al backend real + MongoDB Atlas) =====
export async function obtenerPeliculas() {
  const res = await fetch(`${API_URL}/peliculas`);
  if (!res.ok) {
    throw new Error("No se pudieron cargar las películas desde el servidor.");
  }
  return res.json();
}

export async function obtenerPeliculaPorId(id) {
  const res = await fetch(`${API_URL}/peliculas/${encodeURIComponent(id)}`);
  if (!res.ok) {
    throw new Error("Película no encontrada.");
  }
  return res.json();
}

// ===== RESEÑAS, USUARIOS Y FAVORITOS (Persistencia en localStorage) =====
function leerStorage(clave, defecto) {
  try {
    const raw = localStorage.getItem(clave);
    return raw ? JSON.parse(raw) : defecto;
  } catch {
    return defecto;
  }
}

function guardarStorage(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

export async function obtenerResenas(peliculaId = null) {
  const todas = leerStorage("resenas_cinebit", []);
  if (!peliculaId) return todas;
  return todas.filter((r) => String(r.peliculaId) === String(peliculaId));
}

export async function crearResena({ peliculaId, autor, estrellas, texto }) {
  if (!autor) throw new Error("Debes iniciar sesión para publicar una reseña.");
  const nota = Number(estrellas);
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    throw new Error("Selecciona una calificación entre 1 y 5 estrellas.");
  }
  if (!texto || !texto.trim()) {
    throw new Error("El comentario no puede estar vacío.");
  }

  const todas = leerStorage("resenas_cinebit", []);
  const nueva = {
    _id: crypto.randomUUID(),
    peliculaId,
    autor,
    estrellas: nota,
    texto: texto.trim(),
    createdAt: new Date().toISOString()
  };
  guardarStorage("resenas_cinebit", [nueva, ...todas]);
  return nueva;
}

export async function editarResena(id, { autor, estrellas, texto }) {
  const todas = leerStorage("resenas_cinebit", []);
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
    texto: texto.trim()
  };
  guardarStorage("resenas_cinebit", todas);
  return todas[idx];
}

export async function eliminarResena(id, autor) {
  const todas = leerStorage("resenas_cinebit", []);
  const resena = todas.find((r) => r._id === id);
  if (!resena) throw new Error("Reseña no encontrada.");
  if (resena.autor !== autor) {
    throw new Error("No tienes permiso para eliminar la reseña de otro usuario.");
  }
  guardarStorage(
    "resenas_cinebit",
    todas.filter((r) => r._id !== id)
  );
}

export async function registrarUsuario({ usuario, clave, fechaNacimiento }) {
  const usuarios = leerStorage("usuarios", {});
  if (usuarios[usuario]) {
    throw new Error("El usuario ya existe.");
  }
  usuarios[usuario] = { clave, fechaNacimiento, favoritos: [] };
  guardarStorage("usuarios", usuarios);
  return { usuario, fechaNacimiento };
}

export async function obtenerPerfil(usuario) {
  const usuarios = leerStorage("usuarios", {});
  const datos = usuarios[usuario] || { fechaNacimiento: "", favoritos: [] };
  const todosFavs = leerStorage("favoritos_cinebit", {});
  const idsFavs = Array.from(
    new Set([...(datos.favoritos || []), ...(todosFavs[usuario] || [])])
  );

  const todasPelis = await obtenerPeliculas().catch(() => []);
  const peliculasFavoritas = todasPelis.filter((p) => idsFavs.includes(p.id));
  const misResenas = await obtenerResenas();

  return {
    usuario,
    fechaNacimiento: datos.fechaNacimiento || "",
    favoritos: peliculasFavoritas,
    resenas: misResenas.filter((r) => r.autor === usuario)
  };
}

export async function alternarFavorito(usuario, peliculaId) {
  if (!usuario) throw new Error("Inicia sesión para guardar favoritos.");
  const todosFavs = leerStorage("favoritos_cinebit", {});
  const lista = todosFavs[usuario] || [];
  const existe = lista.includes(peliculaId);
  todosFavs[usuario] = existe
    ? lista.filter((id) => id !== peliculaId)
    : [...lista, peliculaId];
  guardarStorage("favoritos_cinebit", todosFavs);
  return !existe;
}