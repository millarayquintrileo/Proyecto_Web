import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Header({ usuarioActivo, onLogin, onLogout }) {
  const [nombreInput, setNombreInput] = useState("");
  const [claveInput, setClaveInput] = useState("");
  const [errorLogin, setErrorLogin] = useState("");
  const detailsRef = useRef(null);
  const navigate = useNavigate();

  const cerrarPanel = () => {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  };

  const manejarLogin = (e) => {
    e.preventDefault();
    const nombre = nombreInput.trim();
    if (!nombre || !claveInput) {
      setErrorLogin("Completa usuario y contraseña.");
      return;
    }
    setErrorLogin("");
    onLogin(nombre);
    setNombreInput("");
    setClaveInput("");
    cerrarPanel();
  };

  const manejarSalir = () => {
    onLogout();
    cerrarPanel();
  };

  return (
    <header className="cabecera con-sesion">
      <details className="sesion-caja" id="sesionCaja" ref={detailsRef}>
        <summary id="resumenSesion">
          {usuarioActivo ? `${usuarioActivo} ▾` : "Iniciar sesión ▾"}
        </summary>

        <div className="sesion-panel">
          <h3 id="titulo-login">
            {usuarioActivo ? `Hola, ${usuarioActivo}` : "Inicia sesión"}
          </h3>

          {!usuarioActivo ? (
            <form id="formLogin" onSubmit={manejarLogin}>
              <input
                id="usuario"
                type="text"
                placeholder="Nombre de usuario"
                value={nombreInput}
                onChange={(e) => setNombreInput(e.target.value)}
                required
              />
              <input
                id="clave"
                type="password"
                placeholder="Contraseña"
                value={claveInput}
                onChange={(e) => setClaveInput(e.target.value)}
                required
              />
              <button type="submit">Entrar</button>
              <Link
                to="/registro"
                onClick={cerrarPanel}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  marginTop: "10px",
                  fontSize: "0.85rem",
                  color: "var(--dorado)",
                  textDecoration: "underline",
                }}
              >
                ¿No tienes cuenta?
              </Link>
            </form>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
              <button
                type="button"
                id="perfil"
                onClick={() => {
                  cerrarPanel();
                  navigate("/perfil");
                }}
              >
                Ver perfil
              </button>
              <button type="button" id="salir" onClick={manejarSalir}>
                Cerrar sesión
              </button>
            </div>
          )}

          {errorLogin && <p id="mensaje">{errorLogin}</p>}

          <p>
            <Link to="/" onClick={cerrarPanel}>
              Entrar como invitado
            </Link>
          </p>
        </div>
      </details>

      <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
        <h1>
          <img className="logo" src="/logo.png" alt="Logo CineBit" />
          Películas épicas 777
        </h1>
      </Link>
      <p>Donde la magia del cine es mágica</p>
    </header>
  );
}