import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { obtenerPeliculas } from "../api/client";
import { Cargando, MensajeError } from "../components/EstadoUI";

const CURIOSIDADES = [
  "En Interestelar, el equipo plantó 200 hectáreas reales de maíz para filmar las escenas de la granja.",
  "El rugido del T-Rex en Jurassic Park se creó mezclando sonidos de crías de elefante, tigres y caimanes.",
  "En El Padrino, el gato que sostiene Marlon Brando fue encontrado en el estudio minutos antes de rodar."
];

export default function Home({ usuarioActivo, onLogin, onLogout }) {
  const [peliculas, setPeliculas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [genero, setGenero] = useState("todos");
  const [indiceCuriosidad, setIndiceCuriosidad] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const cargar = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await obtenerPeliculas();
      setPeliculas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirAleatoria = () => {
    if (peliculas.length === 0) return;
    const elegida = peliculas[Math.floor(Math.random() * peliculas.length)];
    navigate(`/pelicula/${elegida.id}`);
  };

  const filtradas = peliculas.filter((p) => {
    const coincideTexto = p.titulo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideGenero = genero === "todos" || (p.generos && p.generos.includes(genero));
    return coincideTexto && coincideGenero;
  });

  return (
    <div className="pagina-inicio">
      <Header usuarioActivo={usuarioActivo} onLogin={onLogin} onLogout={onLogout} />

      <nav className="barra">
        <input
          type="search"
          aria-label="Buscar película"
          placeholder="Buscar película..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <select aria-label="Filtrar por género" value={genero} onChange={(e) => setGenero(e.target.value)}>
          <option value="todos">Todos los géneros</option>
          <option value="accion">Acción</option>
          <option value="fantasia">Fantasía</option>
          <option value="suspenso">Suspenso</option>
          <option value="terror">Terror</option>
          <option value="comedia">Comedia</option>
          <option value="aventura">Aventura</option>
          <option value="animacion">Animación</option>
          <option value="cienciaficcion">Ciencia ficción</option>
          <option value="drama">Drama</option>
          <option value="musical">Musical</option>
          <option value="romance">Romance</option>
        </select>
        <Link to="/catalogo" className="boton-catalogo">
          <span aria-hidden="true">🎬</span> Ver catálogo <span className="catalogo-flecha" aria-hidden="true">›</span>
        </Link>
        {usuarioActivo && (
          <Link to="/perfil" className="boton-rincon">
            <span aria-hidden="true">★</span> Mi rincón cinéfilo <span aria-hidden="true">›</span>
          </Link>
        )}
      </nav>

      <main className="inicio-layout">
        <aside className="inicio-izquierda" aria-label="Descubrir cine">
          <section className="inicio-lateral inicio-aleatoria" aria-labelledby="tituloAleatoria">
            <h2 id="tituloAleatoria">¿Qué vemos?</h2>
            <p>¿No sabes qué ver hoy?</p>
            <button type="button" onClick={abrirAleatoria} className="boton-aleatoria">
              Película aleatoria
            </button>
            <p className="inicio-ayuda">¡Sorpréndeme!</p>
          </section>

          <section className="inicio-lateral inicio-curiosidades" aria-labelledby="tituloCuriosidades">
            <h2 id="tituloCuriosidades">¿Sabías que...?</h2>
            <div aria-live="polite" className="curiosidad-contenido">
              <p>{CURIOSIDADES[indiceCuriosidad]}</p>
            </div>
            <button
              type="button"
              className="boton-lateral"
              onClick={() => setIndiceCuriosidad((i) => (i + 1) % CURIOSIDADES.length)}
            >
              Otra curiosidad <span aria-hidden="true">↻</span>
            </button>
          </section>
        </aside>

        <section className="inicio-centro" aria-label="Películas">
          <h2>Películas destacadas</h2>
          {cargando && <Cargando mensaje="Cargando películas..." />}
          {error && <MensajeError mensaje={error} onReintentar={cargar} />}

          {!cargando && !error && (
            <div className="carrusel-caja">
              <div className="carrusel">
                {filtradas.map((peli) => (
                  <Link key={peli.id} to={`/pelicula/${peli.id}`} className="tarjeta">
                    <img src={peli.poster || "/logo.png"} alt={`Afiche de ${peli.titulo}`} />
                    <span>{peli.titulo}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer>
        <Link to="/about">Más información sobre la página</Link>
        <p>Películas épicas 2026</p>
      </footer>
    </div>
  );
}