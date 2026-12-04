import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { obtenerPeliculas, obtenerResenas, obtenerUsuarios } from "../api/client";
import { Cargando, MensajeError } from "../components/EstadoUI";

const CURIOSIDADES = [
  {
    id: "coraline",
    texto:
      "Coraline utiliza la técnica de stop motion: se fotografían figuras físicas en posiciones ligeramente distintas para crear la ilusión de movimiento."
  },
  {
    id: "shrek",
    texto:
      "Shrek fue la primera película en ganar el Óscar a mejor película de animación, en la ceremonia de 2002."
  },
  {
    id: "toy-story",
    texto:
      "Toy Story fue el primer largometraje animado realizado íntegramente por computadora."
  },
  {
    id: "jurassic",
    texto:
      "Jurassic Park combinó dinosaurios animatrónicos con imágenes generadas por computadora para dar vida a sus criaturas."
  },
  {
    id: "coco",
    texto:
      "Coco está inspirada en la tradición mexicana del Día de Muertos, una celebración que honra la memoria de quienes han fallecido."
  },
  {
    id: "interstellar",
    texto:
      "En Interestelar, el equipo plantó 200 hectáreas reales de maíz para filmar las escenas de la granja y luego vendió la cosecha con ganancias."
  },
  {
    id: "tmdb-238",
    texto:
      "En El Padrino, el gato que sostiene Marlon Brando fue encontrado en el estudio minutos antes de rodar y no estaba en el guion."
  },
  {
    id: "tmdb-120",
    texto:
      "Para El Señor de los Anillos, dos técnicos fabricaron a mano más de 12,5 millones de anillos de cota de malla."
  },
  {
    id: "tmdb-863",
    texto:
      "En Toy Story 2, un comando accidental borró el 90 % de la película y se salvó gracias a una copia de respaldo casera de una directora."
  },
  {
    id: "tmdb-603",
    texto:
      "La icónica lluvia verde de código en Matrix está formada por caracteres invertidos de recetas de sushi escaneadas."
  },
  {
    id: "tmdb-694",
    texto:
      "En El Resplandor, la escena en que Jack Nicholson rompe la puerta con el hacha tomó tres días y destruyó 60 puertas reales."
  },
  {
    id: "tmdb-539",
    texto:
      "Para Psicosis, Alfred Hitchcock usó sirope de chocolate como sangre porque lucía mucho más real en blanco y negro."
  },
  {
    id: "tmdb-10681",
    texto:
      "En WALL·E, el diseñador de sonido Ben Burtt creó la voz de las cucarachas grabando el clic de unas esposas."
  },
  {
    id: "tmdb-578",
    texto:
      "Durante el rodaje de Tiburón, el tiburón mecánico fallaba tanto que Spielberg decidió sugerirlo con la música de John Williams."
  },
  {
    id: "tmdb-27205",
    texto:
      "En Origen (Inception), el pasillo giratorio del hotel fue un set físico real construido sobre una centrifugadora gigante."
  },
  {
    id: "tmdb-105",
    texto:
      "Para Volver al Futuro, el sonido del DeLorean viajando en el tiempo se creó combinando el rugido de un V8 con un órgano eléctrico."
  },
  {
    id: "tmdb-550",
    texto:
      "En El Club de la Pelea, se escondió al menos un vaso de café de Starbucks en casi todas las escenas de la película."
  },
  {
    id: "tmdb-85",
    texto:
      "En Indiana Jones: En busca del arca perdida, Harrison Ford improvisó disparar al espadachín porque tenía intoxicación alimentaria."
  },
  {
    id: "tmdb-78",
    texto:
      "En Blade Runner (1982), Rutger Hauer improvisó una de las frases más recordadas de la película: el famoso discurso sobre los momentos que se perderán como lágrimas en la lluvia."
  },
  {
    id: "alicia1951",
    texto:
      "En Alicia en el país de las maravillas (1951), los animadores estudiaron los movimientos y expresiones de actores reales para utilizarlos como referencia al crear a los personajes animados."
  },
  {
    id: "spider-verso",
    texto:
      "En Spider-Man: A través del Spider-Verso (2023), cada universo tiene un estilo de animación diferente, con técnicas visuales que representan la personalidad y el mundo de cada Spider-Man."
  },
  {
    id: "batman-caballero-noche",
    texto:
      "En Batman: El caballero de la noche, Heath Ledger mantuvo un diario durante la preparación de su personaje, donde anotaba pensamientos, dibujos y características que lo ayudaban a construir la personalidad del Joker."
  },
  {
    id: "soncomoninos",
    texto:
      "En Son como niños (2010), gran parte del elenco ya tenía una amistad fuera de cámaras, por lo que muchas escenas de bromas y discusiones surgieron de la improvisación de los actores."
  },
  {
    id: "salchicha",
    texto:
      "En La fiesta de las salchichas (2016), los animadores tuvieron que crear expresiones y movimientos para alimentos de todo tipo, convirtiendo objetos cotidianos del supermercado en personajes con personalidad propia."
  },
  {
    id: "tmdb-19995",
    texto:
      "En Avatar (2009), James Cameron desarrolló un sistema de captura de movimiento que permitía ver en tiempo real cómo se veían los personajes digitales mientras los actores interpretaban sus escenas."
  },
  {
    id: "tmdb-76600",
    texto:
      "En Avatar: El sentido del agua (2022), los actores tuvieron que aprender buceo libre para filmar las escenas submarinas sin tanques de oxígeno, logrando aguantar la respiración varios minutos bajo el agua."
  },
  {
    id: "deadpool",
    texto:
      "En Deadpool (2016), Ryan Reynolds llevaba años intentando conseguir que se realizara la película. Incluso participó en la filtración de unas imágenes de prueba que ayudaron a convencer al estudio de producirla."
  },
  {
    id: "tmdb-284052",
    texto:
      "En Doctor Strange (2016), los efectos visuales de las dimensiones alternativas se inspiraron en parte en los dibujos psicodélicos de los cómics originales del personaje."
  },
  {
    id: "tmdb-4935",
    texto:
      "En El castillo ambulante (2004), Hayao Miyazaki diseñó el castillo como una enorme estructura mecánica formada por piezas que parecen moverse de manera independiente, dándole una apariencia casi viva."
  },
  {
    id: "el-viaje-de-chihiro",
    texto:
      "En El viaje de Chihiro (2001), la protagonista fue inspirada parcialmente en la hija de diez años de un amigo de Hayao Miyazaki, quien quería crear una película para niñas que estaban entrando en la adolescencia."
  },
  {
    id: "tmdb-346698",
    texto:
      "En Barbie (2023), la producción utilizó tanta pintura rosada de la marca Rosco para construir Barbieland que llegó a provocar una escasez internacional de ese color durante el rodaje."
  },
  {
    id: "tmdb-671",
    texto:
      "En Harry Potter y la piedra filosofal, los productores encargaron miles de objetos y elementos de utilería para construir Hogwarts. Muchos de ellos fueron fabricados a mano y se reutilizaron en las siguientes películas."
  },
  {
    id: "tmdb-424694",
    texto:
      "En Bohemian Rhapsody (2018), Rami Malek utilizó una prótesis dental para reproducir la característica dentadura de Freddie Mercury y modificar su forma de hablar y cantar."
  },
  {
    id: "tmdb-936075",
    texto:
      "En Michael (2026), el protagonista Jaafar Jackson es sobrino del verdadero Michael Jackson. Esta fue su primera gran actuación cinematográfica y su parecido físico y sus movimientos fueron algunos de los aspectos más comentados de su elección."
  },
  {
    id: "tmdb-824",
    texto:
      "En Moulin Rouge! (2001), Nicole Kidman sufrió una lesión en las costillas durante los ensayos de baile y además se fracturó una costilla al intentar entrar en un corsé demasiado ajustado."
  },
  {
    id: "tmdb-8966",
    texto:
      "En Crepúsculo (2008), Robert Pattinson tuvo que utilizar lentes de contacto de color dorado para interpretar a Edward Cullen, pero los lentes eran tan incómodos que le causaban molestias durante el rodaje."
  },
  {
    id: "tmdb-244786",
    texto:
      "En Whiplash (2014), Miles Teller realmente tocó la batería durante muchas de las escenas y terminó con las manos lastimadas y ampollas debido a la intensidad de los ensayos."
  },
  {
    id: "tmdb-162",
    texto:
      "En El joven manos de tijera (1990), Johnny Depp tenía que soportar un traje de cuero bastante incómodo y pesado. Durante el rodaje llegó a desmayarse debido al calor."
  },
  {
    id: "tmdb-152601",
    texto:
      "En Her (2013), Samantha, la inteligencia artificial interpretada por Scarlett Johansson, no fue la voz original del personaje. Durante una parte del rodaje se utilizó otra actriz y posteriormente Johansson grabó sus diálogos."
  },
  {
    id: "tmdb-44214",
    texto:
      "En El cisne negro (2010), Natalie Portman entrenó ballet durante aproximadamente un año antes del rodaje para conseguir la preparación física necesaria para interpretar a una bailarina profesional."
  },
  {
    id: "lalaland",
    texto:
      "En La La Land (2016), la escena del baile en la colina al atardecer se filmó en una sola toma continua, lo que requirió una coreografía y coordinación muy precisas entre los actores y el equipo."
  },
  {
    id: "tmdb-10020",
    texto:
      "En La bella y la bestia (1991), fue la primera película animada en ser nominada al Óscar a mejor película cuando todavía no existía una categoría exclusiva para películas animadas."
  },
  {
    id: "tmdb-854",
    texto:
      "En La máscara (1994), Jim Carrey utilizó su experiencia como comediante e imitador para crear muchas de las expresiones exageradas del personaje, inspirándose también en los dibujos animados clásicos."
  },
  {
    id: "tmdb-3933",
    texto:
      "En El cadáver de la novia (2005), cada segundo de película requirió aproximadamente 24 fotografías individuales, ya que fue realizada mediante la técnica de animación stop motion."
  },
  {
    id: "obsesion",
    texto:
      "En Obsesión (2025), del director Curry Barker, la película se realizó con un presupuesto aproximado de 750.000 dólares y se filmó en Los Ángeles en tan solo unos 20 días."
  }
];

function mezclarCuriosidades(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const NOMBRES_GENEROS = {
  accion: "Acción",
  animacion: "Animación",
  aventura: "Aventura",
  cienciaficcion: "Ciencia ficción",
  comedia: "Comedia",
  drama: "Drama",
  fantasia: "Fantasía",
  musical: "Musical",
  romance: "Romance",
  suspenso: "Suspenso",
  terror: "Terror"
};

function formatearGeneros(generos) {
  if (!Array.isArray(generos) || generos.length === 0) return "";
  return generos
    .map((g) => NOMBRES_GENEROS[g] || g.charAt(0).toUpperCase() + g.slice(1))
    .join(" · ");
}

function calcularEdadActual(usuarioActivo) {
  if (!usuarioActivo) return 0;
  const usuarios = JSON.parse(localStorage.getItem("cinebit_usuarios") || "{}");
  const f =
    localStorage.getItem("userBirthdate") ||
    usuarios[usuarioActivo]?.fechaNacimiento;
  if (!f) return 99;
  // ... el resto queda igual
  const nac = new Date(f.includes("T") ? f : `${f}T00:00:00`);
  const hoy = new Date();
  if (isNaN(nac.getTime()) || nac > hoy) return 0;
  let edad = hoy.getFullYear() - nac.getFullYear();
  if (
    hoy.getMonth() < nac.getMonth() ||
    (hoy.getMonth() === nac.getMonth() && hoy.getDate() < nac.getDate())
  ) {
    edad--;
  }
  return edad;
}

function CarruselPeliculas({ titulo, subtitulo, idTitulo, peliculas, mensajeVacio }) {
  const carruselRef = useRef(null);

  const desplazar = (direccion) => {
    const el = carruselRef.current;
    if (!el) return;
    const distancia = Math.max(260, el.clientWidth * 0.75);
    el.scrollBy({ left: direccion * distancia, behavior: "smooth" });
  };

  return (
    <section className="inicio-bloque" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>{titulo}</h2>
      {subtitulo && <p className="inicio-ayuda">{subtitulo}</p>}

      {peliculas.length === 0 ? (
        <p className="inicio-vacio">
          {mensajeVacio || "Aún no hay películas suficientes en esta sección."}
        </p>
      ) : (
        <div className="carrusel-caja">
          <button
            type="button"
            className="flecha"
            aria-label={`Desplazar ${titulo} hacia la izquierda`}
            onClick={() => desplazar(-1)}
          >
            ‹
          </button>

          <div className="carrusel" ref={carruselRef}>
            {peliculas.map((peli) => {
              const textoGeneros = formatearGeneros(peli.generos);
              return (
                <Link key={peli.id} to={`/pelicula/${peli.id}`} className="tarjeta">
                  <img src={peli.poster || "/logo.png"} alt={`Afiche de ${peli.titulo}`} />
                  <span className="inicio-titulo-peli">
                    {peli.titulo} ({peli.anio})
                  </span>
                  <span className="nota-media">
                    {peli.promedio == null ? (
                      "Sin calificaciones"
                    ) : (
                      <>
                        <span className="inicio-estrellas">
                          <span>{"★".repeat(Math.round(peli.promedio))}</span>
                          <span className="apagadas">
                            {"☆".repeat(5 - Math.round(peli.promedio))}
                          </span>
                        </span>
                        <br />
                        {peli.promedio.toFixed(1)} / 5
                      </>
                    )}
                  </span>
                  {textoGeneros && (
                    <span className="inicio-generos">{textoGeneros}</span>
                  )}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            className="flecha"
            aria-label={`Desplazar ${titulo} hacia la derecha`}
            onClick={() => desplazar(1)}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}

export default function Home({ usuarioActivo, onLogin, onLogout }) {
  const [peliculas, setPeliculas] = useState([]);
  const [todasResenas, setTodasResenas] = useState([]);
  const [usuariosBackend, setUsuariosBackend] = useState([]);
  const [limiteResenas, setLimiteResenas] = useState(7);
  const [busqueda, setBusqueda] = useState("");
  const [genero, setGenero] = useState("todos");
  const [generoAleatoria, setGeneroAleatoria] = useState("todos");
  const [curiosidadesMezcladas, setCuriosidadesMezcladas] = useState(() =>
    mezclarCuriosidades(CURIOSIDADES)
  );
  const [indiceCuriosidad, setIndiceCuriosidad] = useState(0);
  const [semillaAleatoria] = useState(() => Math.random());
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const cargar = async () => {
    try {
      setCargando(true);
      setError(null);

      const [dataPelis, dataResenas, dataUsuarios] = await Promise.all([
        obtenerPeliculas(),
        obtenerResenas(),
        obtenerUsuarios().catch(() => [])
      ]);

      setPeliculas(dataPelis);
      setUsuariosBackend(dataUsuarios);

      const mapaPeliculas = new Map(
        dataPelis.map((p) => [p.id, p])
      );

      const resenasCompletas = dataResenas
        .filter((r) => mapaPeliculas.has(r.peliculaId))
        .map((r) => {
          const pelicula = mapaPeliculas.get(r.peliculaId);

          return {
            ...r,
            peliculaTitulo: pelicula.titulo,
            peliculaEdad: Number(pelicula.edad || 0)
          };
        });

      setTodasResenas(resenasCompletas);

    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  useEffect(() => {
    setLimiteResenas(7);
  }, [usuarioActivo]);

  const abrirAleatoria = () => {
    const candidatas =
      generoAleatoria === "todos"
        ? peliculas
        : peliculas.filter((p) => p.generos && p.generos.includes(generoAleatoria));

    if (candidatas.length === 0) return;
    const elegida = candidatas[Math.floor(Math.random() * candidatas.length)];
    navigate(`/pelicula/${elegida.id}`);
  };

  const peliculasConStats = peliculas.map((p) => {
    const resPeli = todasResenas.filter((r) => r.peliculaId === p.id);
    const notas = resPeli.map((r) => Number(r.estrellas)).filter((n) => n >= 1 && n <= 5);
    const promedio = notas.length
      ? notas.reduce((a, b) => a + b, 0) / notas.length
      : null;
    return { ...p, cantidadResenas: resPeli.length, promedio };
  });

  const filtradas = peliculasConStats.filter((p) => {
    const coincideTexto = p.titulo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideGenero = genero === "todos" || (p.generos && p.generos.includes(genero));
    return coincideTexto && coincideGenero;
  });

  const populares = [...filtradas]
    .sort((a, b) => b.cantidadResenas - a.cantidadResenas || (b.promedio ?? -1) - (a.promedio ?? -1))
    .slice(0, 12);

  const UMBRAL_MEJOR_VALORADAS = 3.5;
  const mejorValoradas = filtradas
    .filter((p) => p.promedio != null && p.promedio >= UMBRAL_MEJOR_VALORADAS)
    .sort((a, b) => (b.promedio ?? -1) - (a.promedio ?? -1))
    .slice(0, 12);

  const usuariosGuardados = JSON.parse(localStorage.getItem("cinebit_usuarios") || "{}");

  const favoritosUsuario = usuarioActivo
    ? usuariosGuardados[usuarioActivo]?.favoritos || []
    : [];
  const setFavoritos = new Set(favoritosUsuario);

  let recomendadas = [];
  let subtituloRecomendadas =
    "Explora nuevas películas; tus favoritos ayudarán a personalizar esta sección.";

  if (favoritosUsuario.length > 0) {
    const conteoGeneros = {};
    peliculas
      .filter((p) => setFavoritos.has(p.id))
      .forEach((p) => {
        (p.generos || []).forEach((g) => {
          conteoGeneros[g] = (conteoGeneros[g] || 0) + 1;
        });
      });

    const candidatos = filtradas.filter((p) => !setFavoritos.has(p.id));

    const afines = candidatos
      .map((p) => {
        const puntajeAfinidad = (p.generos || []).reduce(
          (acc, g) => acc + (conteoGeneros[g] || 0),
          0
        );
        return { ...p, puntajeAfinidad };
      })
      .filter(
        (p) =>
          p.puntajeAfinidad > 0 &&
          p.promedio != null &&
          p.promedio >= UMBRAL_MEJOR_VALORADAS
      )
      .sort((a, b) => {
        const notaA = a.promedio ?? -1;
        const notaB = b.promedio ?? -1;
        if (notaB !== notaA) return notaB - notaA;
        if (b.puntajeAfinidad !== a.puntajeAfinidad) {
          return b.puntajeAfinidad - a.puntajeAfinidad;
        }
        return b.cantidadResenas - a.cantidadResenas;
      });

    if (afines.length > 0) {
      const generoTop = Object.entries(conteoGeneros).sort((a, b) => b[1] - a[1])[0]?.[0];
      const nombreGeneroTop =
        NOMBRES_GENEROS[generoTop] || generoTop;
      subtituloRecomendadas = nombreGeneroTop
        ? `Basadas en tu interés por ${nombreGeneroTop} y tus películas favoritas.`
        : "Personalizadas según los géneros de tus películas favoritas.";

      recomendadas = afines.slice(0, 12);
    }
  }

  if (recomendadas.length === 0) {
    recomendadas = [...filtradas]
      .sort((a, b) => {
        const hashA = Math.sin(a.id.length * 17 + semillaAleatoria * 100);
        const hashB = Math.sin(b.id.length * 17 + semillaAleatoria * 100);
        return hashA - hashB;
      })
      .slice(0, 12);
  }

  const edadUsuario = calcularEdadActual(usuarioActivo);
  const resenasDisponibles = todasResenas
    .filter((r) => r.peliculaEdad <= edadUsuario && r.texto && r.texto.trim())
    .sort((a, b) => Number(b.estrellas || 0) - Number(a.estrellas || 0));

  
  const totalFavoritos = Object.values(usuariosGuardados).reduce(
    (acc, datos) => acc + (Array.isArray(datos?.favoritos) ? datos.favoritos.length : 0),
    0
  );

  const autoresResenas = new Set(
    todasResenas.map((r) => r.usuarioId?._id || r.usuarioId || r.autor).filter(Boolean)
  );
  const totalUsuarios =
    usuariosBackend.length > 0
      ? usuariosBackend.length
      : Math.max(Object.keys(usuariosGuardados).length, autoresResenas.size, usuarioActivo ? 1 : 0);

  const curiosidadActual = curiosidadesMezcladas[indiceCuriosidad];
  const peliCuriosidad = peliculas.find((p) => p.id === curiosidadActual.id);

  const siguienteCuriosidad = () => {
    if (indiceCuriosidad + 1 >= curiosidadesMezcladas.length) {
      setCuriosidadesMezcladas(mezclarCuriosidades(CURIOSIDADES));
      setIndiceCuriosidad(0);
    } else {
      setIndiceCuriosidad((prev) => prev + 1);
    }
  };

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
          <span aria-hidden="true"></span> Ver catálogo <span className="catalogo-flecha" aria-hidden="true">›</span>
        </Link>
        {usuarioActivo && (
          <Link to="/perfil" className="boton-rincon">
            <span aria-hidden="true">★</span> Mi rincón cinéfilo <span aria-hidden="true">›</span>
          </Link>
        )}
      </nav>

      <main className="inicio-layout">
        {/* Columna izquierda */}
        <aside className="inicio-izquierda" aria-label="Descubrir cine">
          <section className="inicio-lateral inicio-aleatoria" aria-labelledby="tituloAleatoria">
            <h2 id="tituloAleatoria">¿Qué vemos?</h2>
            <div className="dado-cine" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i>
            </div>
            <p>¿No sabes qué ver hoy?</p>

            <details className="filtros-aleatoria">
              <summary>
                <span aria-hidden="true">⚙</span> Filtros opcionales <span className="filtro-chevron" aria-hidden="true">▾</span>
              </summary>
              <div className="filtros-aleatoria-panel">
                <label htmlFor="generoAleatoria">Género de la película</label>
                <select
                  id="generoAleatoria"
                  value={generoAleatoria}
                  onChange={(e) => setGeneroAleatoria(e.target.value)}
                >
                  <option value="todos">Todos los géneros</option>
                  <option value="accion">Acción</option>
                  <option value="animacion">Animación</option>
                  <option value="aventura">Aventura</option>
                  <option value="cienciaficcion">Ciencia ficción</option>
                  <option value="comedia">Comedia</option>
                  <option value="drama">Drama</option>
                  <option value="fantasia">Fantasía</option>
                  <option value="musical">Musical</option>
                  <option value="romance">Romance</option>
                  <option value="suspenso">Suspenso</option>
                  <option value="terror">Terror</option>
                </select>
              </div>
            </details>

            <button type="button" onClick={abrirAleatoria} className="boton-aleatoria">
              Película aleatoria
            </button>
            <p className="inicio-ayuda">¡Sorpréndeme!</p>
          </section>

          <section className="inicio-lateral inicio-curiosidades" aria-labelledby="tituloCuriosidades">
            <h2 id="tituloCuriosidades">¿Sabías que...?</h2>
            <div aria-live="polite" className="curiosidad-contenido">
              {peliCuriosidad && (
                <Link to={`/pelicula/${peliCuriosidad.id}`} className="curiosidad-ficha">
                  {peliCuriosidad.poster && (
                    <img
                      src={peliCuriosidad.poster}
                      alt={`Portada de ${peliCuriosidad.titulo}`}
                      loading="lazy"
                    />
                  )}
                  <span>
                    {peliCuriosidad.titulo} ({peliCuriosidad.anio})
                  </span>
                </Link>
              )}
              <p>{curiosidadActual.texto}</p>
            </div>
            <button
              type="button"
              className="boton-lateral"
              onClick={siguienteCuriosidad}
            >
              Otra curiosidad <span aria-hidden="true">↻</span>
            </button>
          </section>

          <section className="inicio-lateral inicio-numeros" aria-labelledby="tituloNumeros">
            <h2 id="tituloNumeros">Cine en números</h2>
            <dl className="lista-estadisticas">
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">🎬</span>Películas disponibles</dt>
                <dd>{peliculas.length}</dd>
              </div>
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">👥</span>Usuarios registrados</dt>
                <dd>{totalUsuarios}</dd>
              </div>
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">💬</span>Reseñas publicadas</dt>
                <dd>{todasResenas.length}</dd>
              </div>
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">♥</span>Favoritos guardados</dt>
                <dd>{totalFavoritos}</dd>
              </div>
            </dl>
            <p className="inicio-ayuda">¡Nuestra comunidad sigue creciendo!</p>
          </section>
        </aside>

        {/* Columna central */}
        <section className="inicio-centro" aria-label="Películas">
          {cargando && <Cargando mensaje="Cargando películas..." />}
          {error && <MensajeError mensaje={error} onReintentar={cargar} />}

          {!cargando && !error && (
            <>
              <CarruselPeliculas
                titulo="PELÍCULAS POPULARES"
                subtitulo="Ordenadas por cantidad de reseñas."
                idTitulo="tituloPopulares"
                peliculas={populares}
              />
              <CarruselPeliculas
                titulo="MEJOR VALORADAS"
                subtitulo="Según el promedio de estrellas de la comunidad."
                idTitulo="tituloPositivas"
                peliculas={mejorValoradas}
                mensajeVacio="Aún no hay películas con promedio de 3.5 estrellas o más."
              />
              <CarruselPeliculas
                titulo="RECOMENDADAS PARA TI"
                subtitulo="Explora nuevas películas; tus favoritos y calificaciones ayudarán a personalizar esta sección"
                idTitulo="tituloRecomendadas"
                peliculas={recomendadas}
              />
            </>
          )}
        </section>

        {/* Columna derecha: Reseñas populares */}
        <aside className="inicio-lateral inicio-resenas" aria-labelledby="tituloResenasPopulares">
          <h2 id="tituloResenasPopulares">Reseñas populares</h2>
          <p className="inicio-ayuda">
            {resenasDisponibles.length > 0
              ? "Destacadas según sus estrellas."
              : "Las opiniones más destacadas de la comunidad"}
          </p>

          <div className="inicio-lista-resenas">
            {resenasDisponibles.length === 0 ? (
              <p className="inicio-vacio">
                Aún no hay reseñas disponibles. ¡Explora una película y comparte tu opinión!
              </p>
            ) : (
              resenasDisponibles.slice(0, limiteResenas).map((r) => {
                const n = Math.max(0, Math.min(5, Math.round(Number(r.estrellas || 0))));
                const texto = r.texto.trim();
                return (
                  <article key={r._id} className="inicio-resena">
                    <Link to={`/pelicula/${r.peliculaId}`}>{r.peliculaTitulo}</Link>
                    <span className="inicio-estrellas">
                      <span>{"★".repeat(n)}</span>
                      <span className="apagadas">{"☆".repeat(5 - n)}</span>
                    </span>
                    <p>{texto.length > 150 ? `${texto.slice(0, 147)}…` : texto}</p>
                    <small>Por {r.autor || "Usuario"}</small>
                  </article>
                );
              })
            )}
          </div>

          {resenasDisponibles.length > limiteResenas && (
            <button
              type="button"
              className="boton-cargar-resenas"
              onClick={() => setLimiteResenas((prev) => prev + 7)}
            >
              Cargar más ↓
            </button>
          )}
        </aside>
      </main>

      <footer>
        <Link to="/about">Más información sobre la página</Link>
        <p>Películas épicas 2026</p>
      </footer>
    </div>
  );
}