import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { obtenerPerfil, alternarFavorito } from "../api/client";
import { Cargando, MensajeError, EstadoVacio } from "../components/EstadoUI";

export default function Perfil({ usuarioActivo }) {
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarPerfil = async () => {
    if (!usuarioActivo) {
      setCargando(false);
      return;
    }
    try {
      setCargando(true);
      setError(null);
      const data = await obtenerPerfil(usuarioActivo);
      setPerfil(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPerfil();
  }, [usuarioActivo]);

  const quitarFavorito = async (peliculaId) => {
    await alternarFavorito(usuarioActivo, peliculaId);
    setPerfil((prev) => ({
      ...prev,
      favoritos: prev.favoritos.filter((p) => p.id !== peliculaId)
    }));
  };

  return (
    <div className="pagina-interna">
      <Link className="volver-inicio-superior" to="/">
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>Perfil de Usuario</h1>
      </header>

      <main className="contenedor-perfil">
        {!usuarioActivo ? (
          <div className="estado-ui">
            <p>No has iniciado sesión. Entra con tu cuenta desde el <Link to="/">Inicio</Link> o <Link to="/registro">crea una cuenta</Link>.</p>
          </div>
        ) : cargando ? (
          <Cargando mensaje="Cargando tu perfil cinéfilo..." />
        ) : error ? (
          <MensajeError mensaje={error} onReintentar={cargarPerfil} />
        ) : (
          <>
            <section className="perfil">
              <img
                className="avatar"
                src="https://static.vecteezy.com/system/resources/previews/009/734/564/non_2x/default-avatar-profile-icon-of-social-media-user-vector.jpg"
                alt={`Avatar de ${perfil.usuario}`}
              />
              <h3 className="perfil-nombre">{perfil.usuario}</h3>
              {perfil.fechaNacimiento && (
                <p className="perfil-info">Fecha de nacimiento: {perfil.fechaNacimiento}</p>
              )}
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">Lista de favoritos</h2>
              {perfil.favoritos.length === 0 ? (
                <EstadoVacio mensaje="Aún no tienes películas guardadas en favoritos." />
              ) : (
                <div className="grid-favoritos">
                  {perfil.favoritos.map((peli) => (
                    <article key={peli.id} className="tarjeta-perfil-item">
                      <Link to={`/pelicula/${peli.id}`}>
                        <img src={peli.poster} alt={`Afiche de ${peli.titulo}`} />
                        <p style={{ padding: "8px", margin: 0, fontWeight: "bold" }}>{peli.titulo}</p>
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
              <h2 className="titulo-seccion-perfil">Mis reseñas publicadas</h2>
              {perfil.resenas.length === 0 ? (
                <EstadoVacio mensaje="Todavía no has publicado reseñas." />
              ) : (
                <div className="lista-resenas-perfil">
                  {perfil.resenas.map((r) => (
                    <article key={r._id} className="tarjeta-resena-perfil">
                      <div className="cabecera-resena-perfil">
                        <Link to={`/pelicula/${r.peliculaId}`} className="enlace-dorado">
                          Película: {r.peliculaId}
                        </Link>
                        <span className="resena-estrellas">{"★".repeat(r.estrellas)}</span>
                      </div>
                      <p className="texto-resena-perfil">{r.texto}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}