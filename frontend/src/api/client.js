import { PELICULAS } from "../data/peliculas";

let resenasMock = [
  {
    _id: "r1",
    peliculaId: "interstellar",
    autor: "Constanza",
    estrellas: 5,
    texto: "Obra maestra visual y sonora, imprescindible.",
    createdAt: new Date().toISOString()
  }
];

let usuariosMock = {
  Constanza: { fechaNacimiento: "2003-05-14", favoritos: ["interstellar", "coco"] }
};

export async function obtenerPeliculas() {
  await new Promise((r) => setTimeout(r, 200));
  return PELICULAS;
}

export async function obtenerPeliculaPorId(id) {
  await new Promise((r) => setTimeout(r, 150));
  const peli = PELICULAS.find((p) => p.id === id);
  if (!peli) throw new Error("Película no encontrada.");
  return peli;
}

export async function obtenerResenas(peliculaId = null) {
  await new Promise((r) => setTimeout(r, 200));
  if (!peliculaId) return [...resenasMock];
  return resenasMock.filter((r) => r.peliculaId === peliculaId);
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
  resenasMock = [nueva, ...resenasMock];
  return nueva;
}

export async function editarResena(id, { autor, estrellas, texto }) {
  const idx = resenasMock.findIndex((r) => r._id === id);
  if (idx === -1) throw new Error("Reseña no encontrada.");
  if (resenasMock[idx].autor !== autor) {
    throw new Error("No tienes permiso para editar la reseña de otro usuario.");
  }
  if (!texto || !texto.trim()) {
    throw new Error("El comentario no puede quedar vacío.");
  }

  resenasMock[idx] = {
    ...resenasMock[idx],
    estrellas: Number(estrellas),
    texto: texto.trim()
  };
  return resenasMock[idx];
}

export async function eliminarResena(id, autor) {
  const resena = resenasMock.find((r) => r._id === id);
  if (!resena) throw new Error("Reseña no encontrada.");
  if (resena.autor !== autor) {
    throw new Error("No tienes permiso para eliminar la reseña de otro usuario.");
  }
  resenasMock = resenasMock.filter((r) => r._id !== id);
}

export async function registrarUsuario({ usuario, clave, fechaNacimiento }) {
  await new Promise((r) => setTimeout(r, 250));
  if (usuariosMock[usuario]) {
    throw new Error("El usuario ya existe.");
  }
  usuariosMock[usuario] = { fechaNacimiento, favoritos: [] };
  return { usuario, fechaNacimiento };
}

export async function obtenerPerfil(usuario) {
  await new Promise((r) => setTimeout(r, 200));
  const datos = usuariosMock[usuario] || { fechaNacimiento: "", favoritos: [] };
  const todasResenas = await obtenerResenas();
  const misResenas = todasResenas.filter((r) => r.autor === usuario);
  const peliculasFavoritas = PELICULAS.filter((p) => datos.favoritos.includes(p.id));

  return {
    usuario,
    fechaNacimiento: datos.fechaNacimiento,
    favoritos: peliculasFavoritas,
    resenas: misResenas
  };
}

export async function alternarFavorito(usuario, peliculaId) {
  if (!usuario) throw new Error("Inicia sesión para guardar favoritos.");
  if (!usuariosMock[usuario]) {
    usuariosMock[usuario] = { fechaNacimiento: "", favoritos: [] };
  }
  const lista = usuariosMock[usuario].favoritos;
  const existe = lista.includes(peliculaId);
  usuariosMock[usuario].favoritos = existe
    ? lista.filter((id) => id !== peliculaId)
    : [...lista, peliculaId];
  return !existe;
}