import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registrarUsuario } from "../api/client";

function validarFechaNacimiento(fechaStr) {
  if (!fechaStr) return { valida: false, mensaje: "Ingresa tu fecha de nacimiento." };
  const nac = new Date(fechaStr + "T00:00:00");
  const hoy = new Date();
  if (isNaN(nac.getTime()) || nac > hoy) {
    return { valida: false, mensaje: "La fecha no puede ser futura." };
  }
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  if (edad < 5 || edad > 100) {
    return { valida: false, mensaje: "La edad debe estar entre 5 y 100 años." };
  }
  return { valida: true };
}

export default function Registro({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [fechaNac, setFechaNac] = useState("");
  const [mensaje, setMensaje] = useState({ texto: "", exito: false });
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const manejarCambioSinEspacios = (setter) => (e) => {
    setter(e.target.value.replace(/\s+/g, "_"));
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    const u = usuario.trim();

    if (!u || !clave || !fechaNac) {
      setMensaje({ texto: "Completa todos los campos.", exito: false });
      return;
    }
    if (u.length < 6 || u.length > 20) {
      setMensaje({ texto: "El usuario debe tener entre 6 y 20 caracteres.", exito: false });
      return;
    }
    if (clave.length < 6 || clave.length > 20) {
      setMensaje({ texto: "La contraseña debe tener entre 6 y 20 caracteres.", exito: false });
      return;
    }

    const validacion = validarFechaNacimiento(fechaNac);
    if (!validacion.valida) {
      setMensaje({ texto: validacion.mensaje, exito: false });
      return;
    }

    try {
      setEnviando(true);
      await registrarUsuario({ usuario: u, clave, fechaNacimiento: fechaNac });
      setMensaje({ texto: "¡Cuenta creada! Redirigiendo...", exito: true });
      if (onLogin) onLogin(u);
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      setMensaje({ texto: err.message, exito: false });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pagina-interna">
      <Link to="/" className="volver-inicio-superior">
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <main>
        <div className="ficha" style={{ maxWidth: "420px", margin: "40px auto", textAlign: "left" }}>
          <h2 style={{ textAlign: "center", color: "var(--dorado)" }}>Crear Cuenta</h2>

          <form onSubmit={manejarSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <label htmlFor="reg-usuario">Nombre de usuario:</label>
            <input
              id="reg-usuario"
              type="text"
              value={usuario}
              onChange={manejarCambioSinEspacios(setUsuario)}
              required
            />

            <label htmlFor="reg-clave">Contraseña:</label>
            <input
              id="reg-clave"
              type="password"
              value={clave}
              onChange={manejarCambioSinEspacios(setClave)}
              required
            />

            <label htmlFor="reg-fecha">Fecha de nacimiento:</label>
            <input
              id="reg-fecha"
              type="date"
              value={fechaNac}
              onChange={(e) => setFechaNac(e.target.value)}
              style={{ fontFamily: "inherit" }}
              required
            />

            {mensaje.texto && (
              <p
                role="status"
                style={{
                  color: mensaje.exito ? "#4caf50" : "var(--dorado)",
                  textAlign: "center",
                  fontWeight: "bold"
                }}
              >
                {mensaje.texto}
              </p>
            )}

            <button type="submit" disabled={enviando} style={{ marginTop: "10px" }}>
              {enviando ? "Creando cuenta..." : "Registrarme"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}