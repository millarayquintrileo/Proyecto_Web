import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registrarUsuario, iniciarSesion } from "../api/client";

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
    return { valida: false, mensaje: "La edad debe estar entre 5 y 100 años." };
  }

  return { valida: true, edad };
}

export default function Registro({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [correo, setCorreo] = useState("");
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
    const c = correo.trim();

    if (!u || !c || !clave || !fechaNac) {
      setMensaje({ texto: "Completa todos los campos.", exito: false });
      return;
    }
    if (u.length < 6 || u.length > 20) {
      setMensaje({ texto: "El usuario debe tener entre 6 y 20 caracteres.", exito: false });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) {
      setMensaje({ texto: "El formato del correo no es válido.", exito: false });
      return;
    }
    if (clave.length < 6 || clave.length > 20) {
      setMensaje({ texto: "La contraseña debe tener entre 6 y 20 caracteres.", exito: false });
      return;
    }

    const validacionFecha = validarFechaNacimiento(fechaNac);
    if (!validacionFecha.valida) {
      setMensaje({ texto: validacionFecha.mensaje, exito: false });
      return;
    }

    try {
      setEnviando(true);
      const creado = await registrarUsuario({
        usuario: u,
        correo: c,
        clave,
        fechaNacimiento: fechaNac
      });
      await iniciarSesion({ usuario: creado.usuario, clave });
      localStorage.setItem("userBirthdate", fechaNac);
      setMensaje({ texto: "¡Cuenta creada! Redirigiendo...", exito: true });
      if (onLogin) onLogin(creado.usuario);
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
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>CREAR CUENTA</h1>
        <p>Regístrate para guardar favoritos y publicar tus propias reseñas</p>
      </header>

      <main className="contenido" style={{ maxWidth: "460px" }}>
        <form onSubmit={manejarSubmit} className="resena" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label>
            Usuario (6 a 20 caracteres, sin espacios):
            <input
              type="text"
              value={usuario}
              onChange={manejarCambioSinEspacios(setUsuario)}
              placeholder="ej. cinefilo_777"
              required
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>

          <label>
            Correo electrónico:
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="tu@correo.com"
              required
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>

          <label>
            Contraseña (6 a 20 caracteres):
            <input
              type="password"
              value={clave}
              onChange={manejarCambioSinEspacios(setClave)}
              placeholder="••••••"
              required
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>

          <label>
            Fecha de nacimiento:
            <input
              type="date"
              value={fechaNac}
              onChange={(e) => setFechaNac(e.target.value)}
              required
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>

          {mensaje.texto && (
            <p style={{ color: mensaje.exito ? "#4ade80" : "#f87171", margin: 0 }}>
              {mensaje.texto}
            </p>
          )}

          <button type="submit" disabled={enviando}>
            {enviando ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>
      </main>
    </div>
  );
}