import { useState } from "react";
import { Link } from "react-router-dom";

export default function Header({ usuarioActivo, onLogin, onLogout }) {
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [nombreInput, setNombreInput] = useState("");
  const [claveInput, setClaveInput] = useState("");
  const [errorLogin, setErrorLogin] = useState("");

  const manejarLogin = (e) => {
    e.preventDefault();
    const nombre = nombreInput.trim();
    if (!nombre || !claveInput) {
      setErrorLogin("Completa usuario y contraseña.");
      return;
    }
    setErrorLogin("");
    onLogin(nombre);
    setMostrarLogin(false);
    setNombreInput("");
    setClaveInput("");
  };

  return (
    <header className="cabecera">
      <div className="sesion-superior">
        {usuarioActivo ? (
          <div className="sesion-activa">
            <Link to="/perfil" className="usuario-nombre">
              Hola, {usuarioActivo}
            </Link>
            <button type="button" onClick={onLogout} className="btn-sesion">
              Cerrar sesión
            </button>
          </div>
        ) : (
          <div className="sesion-invitado">
            <button
              type="button"
              onClick={() => setMostrarLogin(!mostrarLogin)}
              className="btn-sesion"
            >
              Iniciar sesión
            </button>
            <Link to="/registro" className="btn-registro">
              Crear cuenta
            </Link>
          </div>
        )}

        {mostrarLogin && !usuarioActivo && (
          <form onSubmit={manejarLogin} className="login-desplegable">
            <input
              type="text"
              placeholder="Usuario"
              aria-label="Usuario"
              value={nombreInput}
              onChange={(e) => setNombreInput(e.target.value)}
            />
            <input
              type="password"
              placeholder="Contraseña"
              aria-label="Contraseña"
              value={claveInput}
              onChange={(e) => setClaveInput(e.target.value)}
            />
            {errorLogin && <p className="error-login">{errorLogin}</p>}
            <button type="submit">Entrar</button>
          </form>
        )}
      </div>

      <Link to="/" className="marca-inicio">
        <img src="/logo.png" alt="Logo de CineBit" className="logo-cabecera" />
        <h1>CINEBIT</h1>
      </Link>
      <p className="subtitulo">Tu comunidad para descubrir, valorar y compartir cine</p>
    </header>
  );
}