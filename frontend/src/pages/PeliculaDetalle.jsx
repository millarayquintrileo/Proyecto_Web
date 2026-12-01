import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  obtenerPeliculaPorId,
  obtenerResenas,
  crearResena,
  editarResena,
  eliminarResena
} from "../api/client";
import { Cargando, MensajeError, EstadoVacio } from "../components/EstadoUI";

function formatearTrailer(url) {
  if (!url) return "";
  return url.replace("watch?v=", "embed/");
}

export default function PeliculaDetalle({ usuarioActivo }) {
  const { id } = useParams();
  const [pelicula, setPelicula] = useState(null);
  const [resenas, setResenas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Formulario nueva reseña
  const [estrellas, setEstrellas] = useState(5);
  const [texto, setTexto] = useState("");
  const [errorForm, setErrorForm] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Estado de edición
  const [editandoId, setEditandoId] = useState(null);
  const [editEstrellas, setEditEstrellas] = useState(5);
  const [editTexto, setEditTexto] = useState("");

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);
      const [peliData, resenasData] = await Promise.all([
        obtenerPeliculaPorId(id),
        obtenerResenas(id)
      ]);
      setPelicula(peliData);
      setResenas(resenasData);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const manejarCrear = async (e) => {
    e.preventDefault();
    setErrorForm("");
    try {
      setEnviando(true);
      const creada = await crearResena({
        peliculaId: id,
        autor: usuarioActivo,
        estrellas,
        texto
      });
      setResenas([creada, ...resenas]);
      setTexto("");
      setEstrellas(5);
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const iniciarEdicion = (r) => {
    setEditandoId(r._id);
    setEditEstrellas(r.estrellas);
    setEditTexto(r.texto);
  };

  const guardarEdicion = async (resenaId) => {
    try {
      const actualizada = await editarResena(resenaId, {
        autor: usuarioActivo,
        estrellas: editEstrellas,
        texto: editTexto
      });
      setResenas(resenas.map((r) => (r._id === resenaId ? actualizada : r)));
      setEditandoId(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const manejarEliminar = async (resenaId) => {
    try {
      await eliminarResena(resenaId, usuarioActivo);
      setResenas(resenas.filter((r) => r._id !== resenaId));
    } catch (err) {
      alert(err.message);
    }
  };

  if (cargando) return <Cargando mensaje="Cargando ficha de película..." />;
  if (error) return <MensajeError mensaje={error} onReintentar={cargarDatos} />;

  const promedio =
    resenas.length > 0
      ? (resenas.reduce((acc, r) => acc + r.estrellas, 0) / resenas.length).toFixed(1)
      : null;

  return (
    <div className="pagina-interna">
      <Link className="volver-inicio-superior" to="/catalogo" aria-label="Volver al catálogo">
        <span aria-hidden="true">←</span> Catálogo
      </Link>

      <header className="cabecera">
        <h1>{pelicula.titulo}</h1>
        <p>{pelicula.anio} · {pelicula.generos.join(", ").toUpperCase()}</p>
      </header>

      <main className="detalle-pelicula">
        {/* Columna 1: Portada y valoración */}
        <section className="ficha">
          <img src={pelicula.poster} alt={`Afiche de ${pelicula.titulo}`} />
          <div className="promedio">
            {promedio ? (
              <>
                <span className="resena-estrellas">
                  {"★".repeat(Math.round(promedio))}
                  <span className="apagadas">{"★".repeat(5 - Math.round(promedio))}</span>
                </span>
                <p className="promedio-texto">{promedio} / 5 · {resenas.length} reseña(s)</p>
              </>
            ) : (
              <p className="promedio-texto">Sin calificaciones aún</p>
            )}
          </div>
          {pelicula.imdb && (
            <div className="ver-ahora">
              <a href={pelicula.imdb} target="_blank" rel="noreferrer">
                Ver ficha en IMDb
              </a>
            </div>
          )}
        </section>

        {/* Columna 2: Tráiler y Sinopsis */}
        <section className="panel-trailer">
          <h2>Tráiler</h2>
          <div className="video-responsive">
            <iframe
              src={formatearTrailer(pelicula.trailer)}
              title={`Tráiler de ${pelicula.titulo}`}
              allowFullScreen
            />
          </div>
          <div className="sinopsis">
            <h3>Sinopsis</h3>
            <p>{pelicula.sinopsis}</p>
          </div>
        </section>

        {/* Columna 3: Reseñas */}
        <section className="resenas">
          <h2>Reseñas</h2>

          {usuarioActivo ? (
            <form onSubmit={manejarCrear}>
              <label htmlFor="select-estrellas" className="etiqueta-estrellas">
                Tu calificación ({usuarioActivo}):
              </label>
              <select
                id="select-estrellas"
                value={estrellas}
                onChange={(e) => setEstrellas(Number(e.target.value))}
                style={{ width: "100%", marginBottom: "10px" }}
              >
                <option value={5}>★★★★★ (5 estrellas)</option>
                <option value={4}>★★★★☆ (4 estrellas)</option>
                <option value={3}>★★★☆☆ (3 estrellas)</option>
                <option value={2}>★★☆☆☆ (2 estrellas)</option>
                <option value={1}>★☆☆☆☆ (1 estrella)</option>
              </select>

              <label htmlFor="texto-resena" className="oculto">Tu opinión</label>
              <textarea
                id="texto-resena"
                rows="3"
                placeholder="Escribe tu opinión sobre la película..."
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
              />

              {errorForm && <p className="error-resena" role="alert">{errorForm}</p>}

              <button type="submit" disabled={enviando}>
                {enviando ? "Publicando..." : "Publicar reseña"}
              </button>
            </form>
          ) : (
            <p className="advertencia-contenido">
              Inicia sesión desde el <Link to="/">Inicio</Link> para publicar, editar o eliminar tus reseñas.
            </p>
          )}

          <div id="listaResenas" style={{ marginTop: "16px" }}>
            {resenas.length === 0 ? (
              <EstadoVacio mensaje="Aún no hay reseñas para esta película. ¡Sé el primero!" />
            ) : (
              resenas.map((r) => (
                <article key={r._id} className="resena">
                  <div className="resena-cabecera">
                    <strong>{r.autor}</strong>
                  </div>

                  {editandoId === r._id ? (
                    <div style={{ marginTop: "8px" }}>
                      <select
                        value={editEstrellas}
                        onChange={(e) => setEditEstrellas(Number(e.target.value))}
                        style={{ width: "100%", marginBottom: "6px" }}
                      >
                        <option value={5}>5 estrellas</option>
                        <option value={4}>4 estrellas</option>
                        <option value={3}>3 estrellas</option>
                        <option value={2}>2 estrellas</option>
                        <option value={1}>1 estrella</option>
                      </select>
                      <textarea
                        rows="2"
                        value={editTexto}
                        onChange={(e) => setEditTexto(e.target.value)}
                      />
                      <button type="button" onClick={() => guardarEdicion(r._id)} style={{ marginRight: "6px" }}>
                        Guardar
                      </button>
                      <button type="button" onClick={() => setEditandoId(null)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="resena-estrellas">
                        {"★".repeat(r.estrellas)}
                        <span className="apagadas">{"★".repeat(5 - r.estrellas)}</span>
                      </span>
                      <p>{r.texto}</p>

                      {usuarioActivo === r.autor && (
                        <div style={{ marginTop: "8px", display: "flex", gap: "8px" }}>
                          <button type="button" onClick={() => iniciarEdicion(r)}>
                            Editar
                          </button>
                          <button type="button" onClick={() => manejarEliminar(r._id)}>
                            Eliminar
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}