import { Fragment, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  obtenerPeliculaPorId,
  obtenerResenas,
  crearResena,
  editarResena,
  eliminarResena,
  obtenerPerfil,
  alternarFavorito as alternarFavoritoApi
} from "../api/client";
import { Cargando, MensajeError, EstadoVacio } from "../components/EstadoUI";

const PALABRAS_PROHIBIDAS = ["mierda", "puta", "wea", "conchetumare", "maricon"];

function censurarTexto(texto) {
  let textoFiltrado = texto;
  PALABRAS_PROHIBIDAS.forEach((palabra) => {
    const regex = new RegExp(palabra, "gi");
    textoFiltrado = textoFiltrado.replace(regex, "❤︎".repeat(palabra.length));
  });
  return textoFiltrado;
}

function obtenerEdadUsuario(fechaStr) {
  if (!fechaStr) return 99;
  const hoy = new Date();
  const nac = new Date(fechaStr.includes("T") ? fechaStr : `${fechaStr}T00:00:00`);
  if (isNaN(nac.getTime())) return 99;
  let edad = hoy.getFullYear() - nac.getFullYear();
  const mes = hoy.getMonth() - nac.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nac.getDate())) {
    edad--;
  }
  return edad;
}

function formatearTrailer(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    const videoId =
      parsed.hostname === "youtu.be"
        ? parsed.pathname.slice(1)
        : ["www.youtube.com", "youtube.com", "m.youtube.com"].includes(parsed.hostname)
        ? parsed.searchParams.get("v") || parsed.pathname.match(/^\/embed\/([^/]+)$/)?.[1]
        : null;
    if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch {
    // fallback abajo
  }
  return url.replace("watch?v=", "embed/");
}

export default function PeliculaDetalle({ usuarioActivo }) {
  const { id } = useParams();
  const [pelicula, setPelicula] = useState(null);
  const [resenas, setResenas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Favoritos y bloqueo por edad
  const [esFavorita, setEsFavorita] = useState(false);
  const [resenasReveladas, setResenasReveladas] = useState(false);

  // Formulario nueva reseña
  const [estrellas, setEstrellas] = useState(0);
  const [texto, setTexto] = useState("");
  const [errorForm, setErrorForm] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Estado de edición
  const [editandoId, setEditandoId] = useState(null);
  const [editEstrellas, setEditEstrellas] = useState(5);
  const [editTexto, setEditTexto] = useState("");

  useEffect(() => {
    setResenasReveladas(false);
    setEstrellas(0);
    setErrorForm("");
  }, [id, usuarioActivo]);

  useEffect(() => {
    let cancelado = false;
    async function verificarFavorito() {
      if (!usuarioActivo || !id) {
        setEsFavorita(false);
        return;
      }
      const idNormalizado = String(id).toLowerCase();
      const todosFavoritos = JSON.parse(localStorage.getItem("favoritos_cinebit") || "{}");
      const listaLocal = (todosFavoritos[usuarioActivo] || []).map((x) =>
        String(x).toLowerCase()
      );
      setEsFavorita(listaLocal.includes(idNormalizado));

      try {
        const perfilData = await obtenerPerfil(usuarioActivo);
        if (!cancelado && Array.isArray(perfilData?.favoritos) && perfilData.favoritos.length > 0) {
          const idsBackend = perfilData.favoritos.map((p) =>
            String(typeof p === "string" ? p : p.id).toLowerCase()
          );
          const combinados = Array.from(new Set([...listaLocal, ...idsBackend]));
          setEsFavorita(combinados.includes(idNormalizado));
          todosFavoritos[usuarioActivo] = combinados;
          localStorage.setItem("favoritos_cinebit", JSON.stringify(todosFavoritos));
        }
      } catch {
        // Mantiene los favoritos guardados en localStorage
      }
    }
    verificarFavorito();
    return () => {
      cancelado = true;
    };
  }, [usuarioActivo, id]);

  const alternarFavorito = async () => {
    if (!usuarioActivo || !id) return;
    const idNormalizado = String(id).toLowerCase();
    const todosFavoritos = JSON.parse(localStorage.getItem("favoritos_cinebit") || "{}");
    const listaFavs = (todosFavoritos[usuarioActivo] || []).map((x) =>
      String(x).toLowerCase()
    );
    const indice = listaFavs.indexOf(idNormalizado);

    if (indice === -1) {
      listaFavs.push(idNormalizado);
      setEsFavorita(true);
    } else {
      listaFavs.splice(indice, 1);
      setEsFavorita(false);
    }
    todosFavoritos[usuarioActivo] = listaFavs;
    localStorage.setItem("favoritos_cinebit", JSON.stringify(todosFavoritos));

    try {
      await alternarFavoritoApi(usuarioActivo, id);
    } catch {
      // Mantiene el cambio local si el backend aún no tiene la ruta
    }
  };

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
    if (!estrellas) {
      setErrorForm("Elige de 1 a 5 estrellas para publicar");
      return;
    }
    const textoLimpio = texto.trim();
    if (!textoLimpio) return;

    setErrorForm("");
    try {
      setEnviando(true);
      const creada = await crearResena({
        peliculaId: id,
        autor: usuarioActivo,
        estrellas,
        texto: censurarTexto(textoLimpio)
      });
      setResenas([creada, ...resenas]);
      setTexto("");
      setEstrellas(0);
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
        texto: censurarTexto(editTexto)
      });
      setResenas(resenas.map((r) => (r._id === resenaId ? actualizada : r)));
      setEditandoId(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const manejarEliminar = async (resenaId) => {
    if (!window.confirm("¿Eliminar tu reseña?")) return;
    try {
      await eliminarResena(resenaId, usuarioActivo);
      setResenas(resenas.filter((r) => r._id !== resenaId));
    } catch (err) {
      alert(err.message);
    }
  };

  if (cargando) return <Cargando mensaje="Cargando ficha de película..." />;
  if (error) return <MensajeError mensaje={error} onReintentar={cargarDatos} />;

  // Cálculo de edad y restricción igual que en resenas.js
  let fechaNacimiento = localStorage.getItem("userBirthdate");
  if (!fechaNacimiento && usuarioActivo) {
    const usuarios = JSON.parse(localStorage.getItem("usuarios") || "{}");
    if (usuarios[usuarioActivo]?.fechaNacimiento) {
      fechaNacimiento = usuarios[usuarioActivo].fechaNacimiento;
    }
  }
  const edadMinima = Number(pelicula.edad || 0);
  const edadUsuario = obtenerEdadUsuario(fechaNacimiento);
  const esMenor = usuarioActivo ? edadUsuario < edadMinima : false;
  const mostrarBloqueo = esMenor && edadMinima > 0 && !resenasReveladas;

  const conNota = resenas.filter((r) => r.estrellas > 0);
  const promedio =
    conNota.length > 0
      ? (conNota.reduce((acc, r) => acc + r.estrellas, 0) / conNota.length).toFixed(1)
      : null;

  const etiquetaEdad =
    edadMinima === 0 ? "Todo Espectador" : `Clasificación +${edadMinima}`;

  return (
    <div className="pagina-interna" style={{ paddingTop: "1px" }}>
      <Link
        className="volver-inicio-superior"
        to="/"
        aria-label="Volver a la página principal"
      >
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera" style={{ marginTop: "68px" }}>
        <h1>
          {pelicula.titulo} ({pelicula.anio})
        </h1>
        <p>
          {etiquetaEdad} · {pelicula.generos.join(", ").toUpperCase()}
        </p>
      </header>

      <main className="detalle-pelicula">
        {/* Columna 1: Portada, valoración de la comunidad, favoritos e IMDb */}
        <section className="ficha">
          <img src={pelicula.poster} alt={`Portada de ${pelicula.titulo}`} />

          <p>Valoración de la comunidad:</p>
          <div className="promedio">
            {promedio ? (
              <>
                <span
                  className="resena-estrellas"
                  role="img"
                  aria-label={`${Math.round(Number(promedio))} de 5 estrellas`}
                >
                  <span>{"★".repeat(Math.round(Number(promedio)))}</span>
                  <span className="apagadas">
                    {"★".repeat(5 - Math.round(Number(promedio)))}
                  </span>
                </span>
                <p className="promedio-texto">
                  {promedio} / 5 · {conNota.length}{" "}
                  {conNota.length === 1 ? "reseña" : "reseñas"}
                </p>
              </>
            ) : (
              "Aún sin calificaciones"
            )}
          </div>

          <div
            className="ver-ahora"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              marginTop: "14px"
            }}
          >
            <button
              type="button"
              id="botonFavorito"
              className={`boton-favorito ${esFavorita ? "activo" : ""}`}
              disabled={!usuarioActivo}
              onClick={alternarFavorito}
            >
              {!usuarioActivo
                ? "❤ Inicia sesión para guardar"
                : esFavorita
                ? "❤ En tus favoritos"
                : "♡ Añadir a favoritos"}
            </button>

            {pelicula.imdb && (
              <a
                id="linkImdb"
                href={pelicula.imdb}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver en IMDb
              </a>
            )}
          </div>
        </section>

        {/* Columna 2: Tráiler y Sinopsis */}
        <section className="panel-trailer">
          <h2>Tráiler Oficial</h2>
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

        {/* Columna 3: Reseñas con filtro y bloqueo visual por edad */}
        <section
          className="resenas"
          id="filtro-edad-contenedor"
          data-edad={edadMinima}
          style={{ position: "relative" }}
        >
          <h2>Reseñas de la comunidad</h2>

          {/* Capa de bloqueo visual por edad */}
          <div
            id="overlayOjo"
            className={`overlay-ojo ${mostrarBloqueo ? "" : "oculto"}`}
          >
            <p>
              <strong>Contenido restringido por edad</strong>
            </p>
            <p className="advertencia-contenido">
              Las reseñas de esta película están ocultas porque superan tu
              clasificación de edad.
            </p>
            <button
              type="button"
              className="btn-revelar"
              onClick={() => setResenasReveladas(true)}
            >
              Ver de todas formas
            </button>
          </div>

          {usuarioActivo && !esMenor ? (
            <form id="formResena" onSubmit={manejarCrear}>
              <p className="etiqueta-estrellas">Tu calificación:</p>
              <div className="star-rating">
                {[5, 4, 3, 2, 1].map((num) => (
                  <Fragment key={num}>
                    <input
                      type="radio"
                      id={`star${num}`}
                      name="rating"
                      value={num}
                      checked={estrellas === num}
                      onChange={() => {
                        setEstrellas(num);
                        setErrorForm("");
                      }}
                    />
                    <label htmlFor={`star${num}`}>★</label>
                  </Fragment>
                ))}
              </div>

              {errorForm && (
                <p className="error-resena" role="alert">
                  {errorForm}
                </p>
              )}

              <textarea
                name="texto"
                rows="3"
                placeholder="Escribe tu opinión sobre la película..."
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                required
              />

              <button type="submit" disabled={enviando}>
                {enviando ? "Publicando..." : "Publicar reseña"}
              </button>
            </form>
          ) : (
            <p id="avisoResena" className="advertencia-contenido">
              {usuarioActivo && esMenor ? (
                <>
                  <strong>Publicación restringida:</strong> Tu cuenta no cumple
                  con la edad mínima para esta película.
                </>
              ) : (
                <>
                  Inicia sesión para escribir una reseña.{" "}
                  <Link to="/">Ir a iniciar sesión</Link>
                </>
              )}
            </p>
          )}

          <div
            id="listaResenas"
            className={mostrarBloqueo ? "reseñas-bloqueadas" : ""}
            style={{ marginTop: "16px" }}
          >
            {resenas.length === 0 ? (
              <EstadoVacio mensaje="Aún no hay reseñas. ¡Sé el primero!" />
            ) : (
              resenas.map((r) => (
                <article key={r._id} className="resena">
                  <div className="resena-cabecera">
                    <strong>{r.autor}</strong>
                    {r.fecha && <span className="resena-fecha">{r.fecha}</span>}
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
                      <button
                        type="button"
                        onClick={() => guardarEdicion(r._id)}
                        style={{ marginRight: "6px" }}
                      >
                        Guardar
                      </button>
                      <button type="button" onClick={() => setEditandoId(null)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <>
                      {r.estrellas > 0 && (
                        <span
                          className="resena-estrellas"
                          role="img"
                          aria-label={`${r.estrellas} de 5 estrellas`}
                        >
                          <span>{"★".repeat(r.estrellas)}</span>
                          <span className="apagadas">
                            {"★".repeat(5 - r.estrellas)}
                          </span>
                        </span>
                      )}
                      <p>{r.texto}</p>

                      {usuarioActivo === r.autor && (
                        <div
                          style={{
                            marginTop: "8px",
                            display: "flex",
                            gap: "8px"
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => iniciarEdicion(r)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => manejarEliminar(r._id)}
                          >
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

      <footer>
        <p>Películas épicas 2026</p>
      </footer>
    </div>
  );
}