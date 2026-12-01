import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  obtenerPerfil,
  obtenerPeliculas,
  obtenerResenas,
  alternarFavorito
} from "../api/client";
import { Cargando } from "../components/EstadoUI";

export default function Perfil({ usuarioActivo }) {
  const [perfil, setPerfil] = useState(null);
  const [mapaPeliculas, setMapaPeliculas] = useState({});
  const [cargando, setCargando] = useState(true);

  const cargarPerfil = async () => {
    if (!usuarioActivo) {
      setCargando(false);
      return;
    }
    try {
      setCargando(true);
      const listaPelis = await obtenerPeliculas().catch(() => []);
      const mapa = {};
      listaPelis.forEach((p) => {
        mapa[p.id] = p;
      });
      setMapaPeliculas(mapa);

      let dataPerfil = null;
      try {
        dataPerfil = await obtenerPerfil(usuarioActivo);
      } catch {
        dataPerfil = null;
      }

      // Combinar favoritos guardados en localStorage + backend
      const todosFavoritos = JSON.parse(localStorage.getItem("favoritos_cinebit") || "{}");
      const idsLocales = (todosFavoritos[usuarioActivo] || []).map((x) =>
        String(x).toLowerCase()
      );
      const favsBackend = dataPerfil?.favoritos || [];
      const idsBackend = favsBackend.map((p) =>
        String(typeof p === "string" ? p : p.id).toLowerCase()
      );
      const idsUnicos = Array.from(new Set([...idsBackend, ...idsLocales]));

      const favoritosCompletos = idsUnicos
        .map((idPeli) => {
          const objBackend = favsBackend.find(
            (p) => String(typeof p === "string" ? p : p.id).toLowerCase() === idPeli
          );
          const peliCatalogo = listaPelis.find(
            (p) => String(p.id).toLowerCase() === idPeli
          );
          return (typeof objBackend === "object" && objBackend) || peliCatalogo || null;
        })
        .filter(Boolean);

      // Obtener solo las reseñas escritas por el usuario activo
      let resenasUsuario = (dataPerfil?.resenas || []).filter(
        (r) => r.autor === usuarioActivo
      );
      if (resenasUsuario.length === 0 && listaPelis.length > 0) {
        const todasPorPeli = await Promise.all(
          listaPelis.map((p) =>
            obtenerResenas(p.id)
              .then((res) =>
                res
                  .filter((r) => r.autor === usuarioActivo)
                  .map((r) => ({ ...r, peliculaId: p.id }))
              )
              .catch(() => [])
          )
        );
        resenasUsuario = todasPorPeli.flat();
      }

      const usuariosLocales = JSON.parse(localStorage.getItem("usuarios") || "{}");
      const fechaNac =
        dataPerfil?.fechaNacimiento ||
        usuariosLocales[usuarioActivo]?.fechaNacimiento ||
        localStorage.getItem("userBirthdate") ||
        "";

      setPerfil({
        usuario: usuarioActivo,
        fechaNacimiento: fechaNac,
        favoritos: favoritosCompletos,
        resenas: resenasUsuario
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPerfil();
  }, [usuarioActivo]);

  const quitarFavorito = async (peliculaId) => {
    try {
      await alternarFavorito(usuarioActivo, peliculaId);
    } catch {
      // Continúa limpiando localmente
    }
    const todosFavoritos = JSON.parse(localStorage.getItem("favoritos_cinebit") || "{}");
    if (todosFavoritos[usuarioActivo]) {
      todosFavoritos[usuarioActivo] = todosFavoritos[usuarioActivo].filter(
        (id) => String(id).toLowerCase() !== String(peliculaId).toLowerCase()
      );
      localStorage.setItem("favoritos_cinebit", JSON.stringify(todosFavoritos));
    }
    setPerfil((prev) => ({
      ...prev,
      favoritos: prev.favoritos.filter((p) => p.id !== peliculaId)
    }));
  };

  return (
    <div className="pagina-interna" style={{ paddingTop: "60px" }}>
      <Link className="volver-inicio-superior" to="/">
        <span>←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>Perfil de Usuario</h1>
      </header>

      <main className="contenedor-perfil">
        {!usuarioActivo ? (
          <>
            <section className="perfil">
              <img
                className="avatar"
                src="https://static.vecteezy.com/system/resources/previews/009/734/564/non_2x/default-avatar-profile-icon-of-social-media-user-vector.jpg"
                alt="Avatar"
              />
              <h3 className="perfil-nombre">Invitado (Sin sesión iniciada)</h3>
              <p className="perfil-info">
                Debes{" "}
                <Link to="/" className="enlace-dorado">
                  iniciar sesión
                </Link>{" "}
                o{" "}
                <Link to="/registro" className="enlace-dorado">
                  crear una cuenta
                </Link>{" "}
                para ver tu perfil.
              </p>
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">Lista de favoritos</h2>
              <div className="grid-favoritos">
                <p className="mensaje-vacio-perfil">
                  Inicia sesión para ver tus películas favoritas.
                </p>
              </div>
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">Mis reseñas publicadas</h2>
              <div className="lista-resenas-perfil">
                <p className="mensaje-vacio-perfil">
                  Inicia sesión para ver tus reseñas.
                </p>
              </div>
            </section>
          </>
        ) : cargando || !perfil ? (
          <Cargando mensaje="Cargando tu perfil cinéfilo..." />
        ) : (
          <>
            {/* Tarjeta del usuario */}
            <section className="perfil">
              <img
                className="avatar"
                src="https://static.vecteezy.com/system/resources/previews/009/734/564/non_2x/default-avatar-profile-icon-of-social-media-user-vector.jpg"
                alt="Avatar"
              />
              <h3 id="nombre" className="perfil-nombre">
                {perfil.usuario}
              </h3>
              {perfil.fechaNacimiento && (
                <p id="infoExtraUsuario" className="perfil-info">
                  Fecha de nacimiento: {perfil.fechaNacimiento}
                </p>
              )}
            </section>

            {/* Sección de Favoritos */}
            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">Lista de favoritos</h2>
              <div id="favorites" className="grid-favoritos">
                {perfil.favoritos.length === 0 ? (
                  <p className="mensaje-vacio-perfil">
                    Aún no has añadido películas a tus favoritos. ¡Explora el
                    catálogo y marca tus preferidas!
                  </p>
                ) : (
                  perfil.favoritos.map((peli) => (
                    <div key={peli.id} className="tarjeta-favorito">
                      <Link to={`/pelicula/${peli.id}`}>
                        <img
                          src={peli.poster}
                          alt={peli.titulo}
                          className="poster-favorito"
                        />
                        <h4 className="titulo-favorito">{peli.titulo}</h4>
                      </Link>
                      <button
                        type="button"
                        className="btn-quitar-favorito"
                        onClick={() => quitarFavorito(peli.id)}
                      >
                        Quitar
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Sección de Reseñas */}
            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">Mis reseñas publicadas</h2>
              <div className="lista-resenas-perfil">
                {perfil.resenas.length === 0 ? (
                  <p className="mensaje-vacio-perfil">
                    Aún no has publicado ninguna reseña.
                  </p>
                ) : (
                  perfil.resenas.map((resena, index) => {
                    const peli = mapaPeliculas[resena.peliculaId];
                    return (
                      <div key={resena.id || index} className="tarjeta-resena-perfil">
                        <h4>
                          {peli ? (
                            <Link to={`/pelicula/${peli.id}`} className="enlace-dorado">
                              {peli.titulo}
                            </Link>
                          ) : (
                            resena.peliculaId
                          )}
                        </h4>
                        <p>{resena.comentario || resena.texto}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}