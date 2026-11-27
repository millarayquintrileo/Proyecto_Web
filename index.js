    const carrusel = document.getElementById("carrusel");     // guarda el carrusel en una variable
    document.getElementById("izq").onclick = () => carrusel.scrollBy(-280, 0); // flecha izq: mueve 280px a la izquierda
    document.getElementById("der").onclick = () => carrusel.scrollBy(280, 0);  // flecha der: mueve 280px a la derecha
    //Obtener elementos a través de un identificador
    const inputBusqueda = document.getElementById('inputBusqueda');
    const selectGenero = document.getElementById('selectGenero');
    const tarjetaPeli = document.querySelectorAll('.tarjeta'); // Permite seleccionar varios elementos 

    function normalizar(texto){  // Permite quitar tildes para facilitar la búsqueda 
      return (texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
 // 1. DIBUJAR TARJETAS DEL CARRUSEL PRINCIPAL DESDE peliculas.js
  function cargarCarruselPrincipal() {
  if (!carrusel || typeof PELICULAS === "undefined") return;
  carrusel.innerHTML = "";

  PELICULAS.forEach(peli => {
    const a = document.createElement("a");
    a.className = "tarjeta";
    // Apunta a la plantilla única pasando el id
    a.href = `pelicula.html?id=${peli.id}`;
    a.setAttribute("data-titulo", normalizar(peli.titulo));
    a.setAttribute("data-genero", peli.generos.join(" ").toLowerCase());

    const img = document.createElement("img");
    img.src = peli.poster;
    img.alt = "Portada de " + peli.titulo;
    img.loading = "lazy";

    const span = document.createElement("span");
    span.textContent = `${peli.titulo} (${peli.anio})`;

    a.append(img, span);
    carrusel.appendChild(a);
  });
}
cargarCarruselPrincipal();

    function filtrarPeliculas(){
      const texto = inputBusqueda ? inputBusqueda.value.toLowerCase().trim(): ""; // Obtiene los filtros de búsqueda, eliminanod espacios en blanco al prinipio y al final
      const genero = selectGenero ? selectGenero.value.toLowerCase(): "todos"; // Permite que al escribir por ejemplo SHREK, shrek, Shrek, etc, funcione de igual manera
      const tarjetaPeli = document.querySelectorAll("#carrusel .tarjeta");

      tarjetaPeli.forEach(tarjeta => { // Revisa cada tarjeta de película, recorre todas las tarjetas de a una
        const titulo = tarjeta.getAttribute("data-titulo") ? tarjeta.getAttribute("data-titulo").toLowerCase(): ""; // Bysca el atributo data-titulo y obtiene su contenido
        const generosP = tarjeta.getAttribute("data-genero") ? tarjeta.getAttribute("data-genero").toLocaleLowerCase():""; // Lo mismo que lo anterior pero con el atributo de data-genero
        const coincideTexto = titulo.includes(texto); // Verifica que la película coincida con la búsqueda
        const coincideGenero = genero === "todos" || generosP.includes(genero); // Verifica que la película coincida con el género seleccionado, la película coincidirá si el usuario seleccionó por género "todos" o el respectivogénero de la película
        if(coincideGenero && coincideTexto){ // Si efectivamente la película coincide con la buscada
          tarjeta.classList.remove("oculto"); // Permite que se muestre, eliminando la parte oculta de la tarjeta en CSS
        }else{
          tarjeta.classList.add("oculto"); // Si alguna de las condiciones anteriores no se cumple, se esconde la tarjeta, por lo que las películas que no coincidan con la búsqueda o género seleccionado no aparecerán visualmnete
        }
      });
    }
    if(inputBusqueda)inputBusqueda.addEventListener("input", filtrarPeliculas); // Permite que las películas se filtren mientras el usurio escribe en la barra de búsqueda, dejando de lado la necesidad de presionar un botón adicional para filtrar
    if(selectGenero)selectGenero.addEventListener("change", filtrarPeliculas); // Hace lo mismo que lo anterior pero con los géneros de las películas

    const form = document.getElementById("formLogin");        // guarda el formulario
    const msg = document.getElementById("mensaje");           // guarda el párrafo de mensajes
    const usuarios = JSON.parse(localStorage.getItem("usuarios") || "{}"); // lee cuentas guardadas en el navegador ({} si no hay)

    function mostrarSesion() {                                // muestra u oculta cosas según haya sesión
      const actual = localStorage.getItem("sesion");          // ¿quién está conectado?
      if(form)form.hidden = !!actual;                                 // oculta el formulario si hay sesión
      const btnPerfil = document.getElementById("perfil");
      if (btnPerfil)btnPerfil.hidden = !actual;
      const btnSalir = document.getElementById("salir");
      if(btnSalir)btnSalir.hidden = !actual; // El botón para cerrar sesión solo se mostrará cuando hay un usuario conectado
      const tituloLogin = document.getElementById("titulo-login");
      if (tituloLogin) tituloLogin.textContent = actual ? "Hola, " + actual : "Inicia sesión"; // Cambia el título según el usuario
      const resumenSesion = document.getElementById("resumenSesion"); // Se muestra el inicio de sesión del usuario
      if(resumenSesion)resumenSesion.textContent = (actual ? actual : "Iniciar sesión") + " ▾"; // el botón pequeño muestra tu nombre
    }
    if(form){

    }
    form.onsubmit = (e) => {                                  // al pulsar "Entrar"
      e.preventDefault();                                     // evita que la página se recargue
      const u = form.usuario.value.trim();                    // usuario escrito
      const c = form.clave.value; // Obtiene la contraseña escrita
      const usuarios = JSON.parse(localStorage.getItem("usuarios") || "{}"); // Recupera los usuarios guardados en el navegador
      const userObj = usuarios[u]; // Busca al usuario ingresado
      const claveValida = typeof userObj === "object" ? userObj.clave === c : userObj === c; // Comprueba que la contraseña sea correcta

      if(userObj && claveValida){                             // ¿existe y la clave coincide?
        localStorage.setItem("sesion", u);                    // guarda quién inició sesión
      const fechaGuardada = typeof userObj === "object" ? userObj.fechaNacimiento : ""; // Si el usuario agregó fecha de nacimiento, queda esa. AGREGAR MANEJO DE UNA FECHA VACÍA PARA EL CALCULO DE EDAD
      localStorage.setItem("userBirthdate", fechaGuardada); // Guarda la fecha de nacimiento
      if(msg)msg.textContent = "";                                 // limpia mensajes
      mostrarSesion();                                      // actualiza la pantalla
      const sesionCaja = document.getElementById("sesionCaja") // cierra la cajita después de entrar
      if(sesionCaja)sesionCaja.open = false;
      }else{
        if(msg)msg.textContent = "Usuario o contraseña incorrectos"; // Si la clave es incorrecta o el usuario no existe..
      }
    };

    const btnSalir = document.getElementById("salir");
    if(btnSalir){
      btnSalir.onclick = () => {        // al pulsar "Cerrar sesión"
      localStorage.removeItem("sesion");                      // borra la sesión
      localStorage.removeItem("userBirthdate");               // Borra la fecha de nacimiento
      mostrarSesion();                                        // vuelve a mostrar el formulario
    };
    }
    
    const btnPerfil = document.getElementById("perfil");
    if(btnPerfil){
      btnPerfil.onclick = () => {
        window.location.href = "user.html";
      }
    }

    mostrarSesion();                                          // al abrir la página, revisa si ya había sesión

    // SCRIPT DE LOS RANKINGS (2.º y 3.º carrusel)
  (function () {                                              // función que se ejecuta sola, así no choca con las variables del otro script
    const NOTA_MINIMA = 3;                                    // el 2.º carrusel solo incluye películas con promedio de 3 estrellas o más
    const GENERO_TOP = "terror";                              // ← género del 3.º carrusel (ej: "accion", "comedia", "fantasia"...)
    const NOMBRE_GENERO = "terror";                           // ← cómo se escribe ese género en el título
    const todas = JSON.parse(localStorage.getItem("resenas") || "{}");

    // Calcula promedio y cantidad de reseñas usando directamente el id de cada película
  const base = PELICULAS.map(p => {
    const resenasPeli = todas[p.id] || [];
    const notas = resenasPeli.filter(r => r.estrellas > 0).map(r => r.estrellas);
    return {
      id: p.id,
      href: `pelicula.html?id=${p.id}`,
      titulo: `${p.titulo} (${p.anio})`,
      img: p.poster,
      generos: p.generos,
      cantidad: notas.length,
      promedio: notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : 0
    };
  });
  const porNota = (a, b) => b.promedio - a.promedio || b.cantidad - a.cantidad;

    // 3. Dibuja un carrusel dentro de una caja
    function dibujar(idCaja, lista, vacio) {                  // idCaja = dónde va, lista = películas, vacio = mensaje si no hay
      const caja = document.getElementById(idCaja);           // la caja vacía del HTML
      if (!lista.length) { caja.className = "mensaje-carrusel"; caja.textContent = vacio; return; } // sin datos: muestra el aviso
      const izq = document.createElement("button");           // flecha izquierda
      izq.className = "flecha"; izq.textContent = "‹";        // misma clase y dibujo que el primer carrusel
      const der = document.createElement("button");           // flecha derecha
      der.className = "flecha"; der.textContent = "›";        // misma clase y dibujo que el primer carrusel
      const pista = document.createElement("div");            // la lista horizontal
      pista.className = "carrusel";                           // reutiliza TU mismo CSS del carrusel
      lista.forEach((p, i) => {                               // una tarjeta por película (i = posición, empieza en 0)
        const a = document.createElement("a");                // tarjeta clicable
        a.className = "tarjeta"; a.href = p.href;             // mismo diseño que las otras tarjetas, lleva a su ficha
        const img = document.createElement("img");            // afiche
        img.src = p.img; img.alt = "Portada de " + p.titulo;  // imagen y texto alternativo
        const t = document.createElement("span");             // título con su puesto
        t.textContent = (i + 1) + ". " + p.titulo;            // ej: "1. Shrek (2001)"
        a.append(img, t);                                     // arma la tarjeta
        if (p.cantidad) {                                     // si tiene reseñas, muestra su nota
          const n = document.createElement("span");           // línea de la nota
          n.className = "nota-media";                         // clase del CSS (dorado y pequeño)
          n.textContent = "★ " + p.promedio.toFixed(1) + " · " + p.cantidad + (p.cantidad === 1 ? " reseña" : " reseñas"); // ej: ★ 4.5 · 2 reseñas
          a.append(n);                                        // la agrega bajo el título
        }
        pista.append(a);                                      // mete la tarjeta en la lista
      });
      izq.onclick = () => pista.scrollBy(-280, 0);            // flecha izquierda: 280px a la izquierda
      der.onclick = () => pista.scrollBy(280, 0);             // flecha derecha: 280px a la derecha
      caja.append(izq, pista, der);                           // arma el carrusel completo
    }

    // 4. 2.º carrusel: Top 10 con reseñas más positivas
    const positivas = base.filter(p => p.cantidad > 0 && p.promedio >= NOTA_MINIMA).sort(porNota).slice(0, 10); // las mejor valoradas
    document.getElementById("tituloPositivas").textContent = "Top " + (positivas.length || 10) + " películas con reseñas más positivas"; // el número se ajusta si hay menos de 10
    dibujar("cajaPositivas", positivas, "Aún no hay películas con reseñas positivas (" + NOTA_MINIMA + " estrellas o más). ¡Publica la primera reseña!");

    // 5. 3.º carrusel: Top 10 de un género
    const delGenero = base.filter(p => p.generos.includes(GENERO_TOP)).sort(porNota).slice(0, 10); // las de ese género, mejor valoradas primero (las sin reseñas quedan al final, en el orden del catálogo)
    document.getElementById("tituloGenero").textContent = "Top " + (delGenero.length || 10) + " de películas de " + NOMBRE_GENERO; // ej: "Top 5 de películas de terror"
    dibujar("cajaGenero", delGenero, "Todavía no hay películas de " + NOMBRE_GENERO + " en el catálogo.");
  })();