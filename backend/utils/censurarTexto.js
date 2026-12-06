const palabrasProhibidas = [
  "mierda",
  "puta",
  "wea",
  "conchetumare",
  "maricon"
];

function censurarTexto(texto) {
  let textoFiltrado = texto;

  palabrasProhibidas.forEach((palabra) => {
    const regex = new RegExp(palabra, "gi");

    const corazones = palabra.length < 5
      ? "❤ ❤"
      : "❤ ❤ ❤";

    textoFiltrado = textoFiltrado.replace(regex, corazones);
  });

  return textoFiltrado;
}

module.exports = censurarTexto;