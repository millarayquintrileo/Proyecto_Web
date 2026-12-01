import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registrarUsuario } from "../api/client";

function validarFechaNacimiento(fechaNacStr) {
  if (!fechaNacStr) {
    return { valida: false, mensaje: "Debes ingresar tu fecha de nacimiento." };
  }

  const nac = new Date(fechaNacStr + "T00:00:00");
  if (isNaN(nac.getTime())) {
    return { valida: false, mensaje: "La fecha ingresada no es válida." };
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (nac > hoy) {
    return { valida: false, mensaje: "Fecha de nacimiento inválida." };
  }

  let edad = hoy.getFullYear() - nac.getFullYear();
  const mes = hoy.getMonth() - nac.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nac.getDate())) {
    edad--;
  }

  if (edad < 5 || edad > 100) {
    return { valida: false, mensaje: "Fecha de nacimiento inválida." };
  }

  return { valida: true, edad };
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
      setMensaje({ texto: "Completa todos los campos", exito: false });
      return;
    }
    if (u.length < 6 || u.length > 20) {
      setMensaje({ texto: "Debe de tener entre 6 y 20 caracteres.", exito: false });
      return;
    }
    if (clave.length < 6 || clave.length > 20) {
      setMensaje({ texto: "Debe de tener entre 6 y 20 caracteres.", exito: false });
      return;
    }

    const validacionFecha = validarFechaNacimiento(fechaNac);
    if (!validacionFecha.valida) {
      setMensaje({ texto: validacionFecha.mensaje, exito: false });
      return;
    }

    try {
      setEnviando(true);
      await registrarUsuario({ usuario: u, clave, fechaNacimiento: fechaNac });
      localStorage.setItem("userBirthdate", fechaNac);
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
    <div className="pagina-interna" style={{ paddingTop: "60px" }}>
      <Link to="/" className="volver-inicio-superior">
        <span>←</span> Inicio
      </Link>

      <main>
        <div
          className="ficha"
          style={{ maxWidth: "420px", margin: "40px auto", textAlign: "left" }}
        >
          <h2 style={{ textAlign: "center", color: "var(--dorado)" }}>
            Crear Cuenta
          </h2>

          <form
            id="formRegistro"
            onSubmit={manejarSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            <label htmlFor="usuario">Nombre de usuario:</label>
            <input
              id="usuario"
              type="text"
              value={usuario}
              onChange={manejarCambioSinEspacios(setUsuario)}
              required
            />

            <label htmlFor="clave">Contraseña:</label>
            <input
              id="clave"
              type="password"
              value={clave}
              onChange={manejarCambioSinEspacios(setClave)}
              required
            />

            <label htmlFor="fechaNac">Fecha de nacimiento:</label>
            <input
              id="fechaNac"
              type="date"
              value={fechaNac}
              onChange={(e) => setFechaNac(e.target.value)}
              style={{ fontFamily: "inherit" }}
              required
            />

            {mensaje.texto && (
              <p
                id="mensaje"
                style={{
                  color: mensaje.exito ? "#4caf50" : "var(--dorado)",
                  textAlign: "center",
                  fontWeight: "bold"
                }}
              >
                {mensaje.texto}
              </p>
            )}

            <button
              type="submit"
              disabled={enviando}
              style={{ marginTop: "10px" }}
            >
              {enviando ? "Creando cuenta..." : "Registrarme"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}