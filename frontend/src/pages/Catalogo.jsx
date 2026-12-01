import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { obtenerPeliculas } from "../api/client";
import { Cargando, MensajeError, EstadoVacio } from "../components/EstadoUI";

const GENEROS = [
  { valor: "todos", etiqueta: "Todos los géneros" },
  { valor: "accion", etiqueta: "Acción" },
  { valor: "animacion", etiqueta: "Animación" },
  { valor: "aventura", etiqueta: "Aventura" },
  { valor: "cienciaficcion", etiqueta: "Ciencia ficción" },
  { valor: "comedia", etiqueta: "Comedia" },
  { valor: "drama", etiqueta: "Drama" },
  { valor: "fantasia", etiqueta: "Fantasía" },
  { valor: "musical", etiqueta: "Musical" },
  { valor: "romance", etiqueta: "Romance" },
  { valor: "suspenso", etiqueta: "Suspenso" },
  { valor: "terror", etiqueta: "Terror" }
];

export default function Catalogo() {
  const [peliculas, setPeliculas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [genero, setGenero] = useState("todos");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarPeliculas = async () => {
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
    cargarPeliculas();
  }, []);

  const normalizar = (texto) =>
    (texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "");

  const peliculasFiltradas = peliculas.filter((p) => {
    const coincideTexto = p.titulo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideGenero = genero === "todos" || (p.generos && p.generos.includes(genero));
    return coincideTexto && coincideGenero;
  });

  return (
    <>
      <Link className="volver-inicio-superior" to="/" aria-label="Volver al inicio">
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>Catálogo de Películas</h1>
        <p>Explora por género o busca tu película favorita</p>
      </header>

      <nav className="barra" aria-label="Filtros del catálogo">
        <input
          type="search"
          aria-label="Buscar película"
          placeholder="Buscar película..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <select
          aria-label="Filtrar por género"
          value={genero}
          onChange={(e) => setGenero(e.target.value)}
        >
          {GENEROS.map((g) => (
            <option key={g.valor} value={g.valor}>
              {g.etiqueta}
            </option>
          ))}
        </select>
      </nav>

      <main className="contenedor-principal">
        {cargando && <Cargando mensaje="Cargando catálogo de películas..." />}
        {error && <MensajeError mensaje={error} onReintentar={cargarPeliculas} />}

        {!cargando && !error && peliculasFiltradas.length === 0 && (
          <EstadoVacio mensaje="No se encontraron películas con esos filtros." />
        )}

        {!cargando && !error && peliculasFiltradas.length > 0 && (
          <div className="grid-genero">
            {peliculasFiltradas.map((peli) => (
              <article key={peli.id} className="tarjeta-pelicula">
                <Link to={`/pelicula/${peli.id}`}>
                  <div className="caja-poster">
                    <img src={peli.poster || "/logo.png"} alt={`Afiche de ${peli.titulo}`} />
                    <span className="badget-genero">{peli.genero}</span>
                  </div>
                  <div className="info-pelicula">
                    <h3>{peli.titulo}</h3>
                    <span className="anio">{peli.anio}</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="pie-pagina">
        <Link to="/about">Más información sobre la página</Link>
        <p>&copy; 2026 CineBit — Películas Épicas</p>
      </footer>
    </>
  );
}