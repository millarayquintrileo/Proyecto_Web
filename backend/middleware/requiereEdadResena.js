const mongoose = require('mongoose');
const Pelicula = require('../models/Pelicula');
const Resena = require('../models/esquemaReseña');

function calcularEdad(fechaNacimiento) {
  if (!fechaNacimiento) return null;

  const nacimiento = new Date(fechaNacimiento);

  if (Number.isNaN(nacimiento.getTime())) {
    return null;
  }

  const hoy = new Date();

  let edad =
    hoy.getUTCFullYear() - nacimiento.getUTCFullYear();

  const mes =
    hoy.getUTCMonth() - nacimiento.getUTCMonth();

  if (
    mes < 0 ||
    (mes === 0 &&
      hoy.getUTCDate() < nacimiento.getUTCDate())
  ) {
    edad--;
  }

  return edad;
}

async function requiereEdadResena(req, res, next) {
  try {
    let peliculaId = req.body?.peliculaId;

    if (req.method === 'PUT') {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return next();
      }

      const resena = await Resena.findOne({
        _id: req.params.id,
        usuarioId: req.usuario.id
      }).select('peliculaId');

      if (!resena) {
        return next();
      }

      peliculaId = resena.peliculaId;
    }

    if (
      typeof peliculaId !== 'string' ||
      !/^[a-z0-9-]+$/.test(peliculaId.trim())
    ) {
      return next();
    }

    const pelicula = await Pelicula.findOne({
      id: peliculaId.trim()
    }).select('edad');

    if (!pelicula) {
      return res.status(404).json({
        error: 'Película no encontrada.'
      });
    }

    const edadUsuario = calcularEdad(
      req.fechaNacimientoUsuario
    );

    const edadMinima = pelicula.edad;

    if (
      edadUsuario === null ||
      !Number.isFinite(edadMinima) ||
      edadUsuario < edadMinima
    ) {
      return res.status(403).json({
        error: 'No tienes la edad requerida para reseñar esta película.'
      });
    }

    next();

  } catch (error) {
    next(error);
  }
}

module.exports = requiereEdadResena;