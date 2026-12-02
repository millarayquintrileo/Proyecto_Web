import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  obtenerPerfil,
  obtenerPeliculas,
  alternarFavorito
} from "../api/client";
import { Cargando } from "../components/EstadoUI";

const AVATAR_DEFAULT =
  "https://static.vecteezy.com/system/resources/previews/009/734/564/non_2x/default-avatar-profile-icon-of-social-media-user-vector.jpg";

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
      const [listaPelis, dataPerfil] = await Promise.all([
        obtenerPeliculas().catch(() => []),
        obtenerPerfil(usuarioActivo).catch(() => null)
      ]);

      const mapa = {};
      listaPelis.forEach((p) => {
        mapa[p.id] = p;
      });
      setMapaPeliculas(mapa);

      const favoritosCompletos = (dataPerfil?.favoritos || [])
        .map((fav) => (typeof fav === "object" ? fav : mapa[fav]))
        .filter(Boolean);

      const usuariosLocales = JSON.parse(localStorage.getItem("cinebit_usuarios") || "{}");
      const fechaNac =
        dataPerfil?.fechaNacimiento ||
        usuariosLocales[usuarioActivo]?.fechaNacimiento ||
        localStorage.getItem("userBirthdate") ||
        "";

      setPerfil({
        usuario: usuarioActivo,
        correo: dataPerfil?.correo || "",
        fechaNacimiento: fechaNac,
        favoritos: favoritosCompletos,
        resenas: dataPerfil?.resenas || []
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
      setPerfil((prev) => ({
        ...prev,
        favoritos: prev.favoritos.filter((p) => p.id !== peliculaId)
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="pagina-interna" style={{ paddingTop: "60px" }}>
      <Link className="volver-inicio-superior" to="/">
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>PERFIL DE USUARIO</h1>
        <p>Tu actividad, películas favoritas y reseñas publicadas</p>
      </header>

      <main className="contenedor-perfil">
        {!usuarioActivo ? (
          <section className="perfil">
            <img className="avatar" src={AVATAR_DEFAULT} alt="Avatar invitado" />
            <h2 className="perfil-nombre">No has iniciado sesión</h2>
            <p className="perfil-info">
              Inicia sesión desde el{" "}
              <Link className="enlace-dorado" to="/">Inicio</Link> o{" "}
              <Link className="enlace-dorado" to="/registro">crea una cuenta</Link>{" "}
              para ver tu perfil y guardar tus películas favoritas.
            </p>
          </section>
        ) : cargando ? (
          <Cargando mensaje="Cargando perfil..." />
        ) : (
          <>
            <section className="perfil">
              <img className="avatar" src={AVATAR_DEFAULT} alt={`Avatar de ${perfil.usuario}`} />
              <h2 className="perfil-nombre">{perfil.usuario}</h2>
              {perfil.correo && (
                <p className="perfil-info">Correo: {perfil.correo}</p>
              )}
              {perfil.fechaNacimiento && (
                <p className="perfil-info">Fecha de nacimiento: {perfil.fechaNacimiento}</p>
              )}
              <p className="perfil-info">
                <strong>{perfil.favoritos.length}</strong> película(s) favorita(s) ·{" "}
                <strong>{perfil.resenas.length}</strong> reseña(s) publicada(s)
              </p>
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">Mis películas favoritas</h2>
              {perfil.favoritos.length === 0 ? (
                <p className="mensaje-vacio-perfil">
                  Aún no tienes películas favoritas. Entra a cualquier película en el{" "}
                  <Link className="enlace-dorado" to="/catalogo">Catálogo</Link> y agrégala a favoritos.
                </p>
              ) : (
                <div className="grid-favoritos">
                  {perfil.favoritos.map((peli) => (
                    <article key={peli.id} className="tarjeta tarjeta-perfil-item">
                      <Link to={`/pelicula/${peli.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                        <img src={peli.poster} alt={`Afiche de ${peli.titulo}`} />
                        <span>{peli.titulo}</span>
                        <small style={{ opacity: 0.75 }}>{peli.anio}</small>
                      </Link>
                      <button
                        type="button"
                        className="btn-quitar-favorito"
                        onClick={() => quitarFavorito(peli.id)}
                      >
                        Quitar de favoritos
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">Mis reseñas</h2>
              {perfil.resenas.length === 0 ? (
                <p className="mensaje-vacio-perfil">Aún no has escrito ninguna reseña.</p>
              ) : (
                <div className="lista-resenas-perfil">
                  {perfil.resenas.map((r) => {
                    const peli = mapaPeliculas[r.peliculaId];
                    return (
                      <article key={r._id} className="tarjeta-resena-perfil">
                        <div className="cabecera-resena-perfil">
                          <strong>
                            {peli ? (
                              <Link className="enlace-dorado" to={`/pelicula/${peli.id}`}>
                                {peli.titulo}
                              </Link>
                            ) : (
                              r.peliculaId
                            )}
                          </strong>
                          <span className="resena-estrellas" style={{ marginTop: 0 }}>
                            {"★".repeat(r.estrellas)}
                            <span className="apagadas">{"★".repeat(5 - r.estrellas)}</span>
                          </span>
                        </div>
                        <p className="texto-resena-perfil">{r.texto}</p>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}