import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header>
      <nav aria-label="Navegación principal">
        <Link to="/">Inicio</Link>
        <Link to="/catalogo">Catálogo</Link>
      </nav>
    </header>
  );
}