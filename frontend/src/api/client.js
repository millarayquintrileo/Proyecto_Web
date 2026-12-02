const API_URL = "http://localhost:3000/api";

const STORAGE_USUARIOS = "cinebit_usuarios";
const STORAGE_RESENAS = "cinebit_resenas";

function leerUsuarios() {
  const guardado = localStorage.getItem(STORAGE_USUARIOS);
  if (guardado) return JSON.parse(guardado);
  localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(USUARIOS_INICIALES));
  return { ...USUARIOS_INICIALES };
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(usuarios));
}

function leerResenas() {
  const guardado = localStorage.getItem(STORAGE_RESENAS);
  if (guardado) return JSON.parse(guardado);
  localStorage.setItem(STORAGE_RESENAS, JSON.stringify(RESENAS_INICIALES));
  return [...RESENAS_INICIALES];
}

function guardarResenas(resenas) {
  localStorage.setItem(STORAGE_RESENAS, JSON.stringify(resenas));
}

// ===== PELÍCULAS (DESDE EL BACKEND / MONGODB) =====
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
    throw new Error("Selecciona una calificación entre 1 y 5 estrellas.");
  }
  if (!texto || !texto.trim()) {
    throw new Error("El comentario no puede estar vacío.");
  }

  const nueva = {
    _id: crypto.randomUUID(),
    peliculaId,
    autor,
    estrellas: nota,
    texto: texto.trim(),
    createdAt: new Date().toISOString()
  };
  const actualizadas = [nueva, ...leerResenas()];
  guardarResenas(actualizadas);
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
    texto: texto.trim()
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

// ===== USUARIOS, LOGIN Y FAVORITOS =====
export async function registrarUsuario({ usuario, clave, fechaNacimiento }) {
  const nombre = usuario.trim();
  if (!nombre || !clave) {
    throw new Error("Debes ingresar un usuario y una contraseña.");
  }
  const usuarios = leerUsuarios();
  const existe = Object.keys(usuarios).some(
    (u) => u.toLowerCase() === nombre.toLowerCase()
  );
  if (existe) {
    throw new Error("Ese nombre de usuario ya está registrado.");
  }
  usuarios[nombre] = {
    clave,
    fechaNacimiento: fechaNacimiento || "",
    favoritos: []
  };
  guardarUsuarios(usuarios);
  return { usuario: nombre, fechaNacimiento };
}

export async function iniciarSesion({ usuario, clave }) {
  const nombre = usuario.trim();
  const usuarios = leerUsuarios();
  const claveExacta = Object.keys(usuarios).find(
    (u) => u.toLowerCase() === nombre.toLowerCase()
  );

  if (!claveExacta) {
    throw new Error("El usuario no existe. Crea una cuenta primero.");
  }
  if (usuarios[claveExacta].clave !== clave) {
    throw new Error("Contraseña incorrecta.");
  }
  return { usuario: claveExacta };
}

export async function obtenerPerfil(usuario) {
  const usuarios = leerUsuarios();
  const datos = usuarios[usuario] || { fechaNacimiento: "", favoritos: [] };
  const todasResenas = leerResenas();
  const misResenas = todasResenas.filter((r) => r.autor === usuario);

  const todasPeliculas = await obtenerPeliculas();
  const peliculasFavoritas = todasPeliculas.filter((p) =>
    datos.favoritos.includes(p.id)
  );

  return {
    usuario,
    fechaNacimiento: datos.fechaNacimiento,
    favoritos: peliculasFavoritas,
    resenas: misResenas
  };
}

export async function alternarFavorito(usuario, peliculaId) {
  if (!usuario) throw new Error("Inicia sesión para guardar favoritos.");
  const usuarios = leerUsuarios();
  if (!usuarios[usuario]) {
    usuarios[usuario] = { clave: "", fechaNacimiento: "", favoritos: [] };
  }
  const lista = usuarios[usuario].favoritos || [];
  const existe = lista.includes(peliculaId);
  usuarios[usuario].favoritos = existe
    ? lista.filter((id) => id !== peliculaId)
    : [...lista, peliculaId];
  guardarUsuarios(usuarios);
  return !existe;
}