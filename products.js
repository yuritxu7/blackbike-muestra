/* Catálogo real de blackbike.es (products.json, diciembre 2026).
   Precios, variantes, ids de variante, disponibilidad, fotos y especificaciones tal como están en la tienda.
   Las fichas y el pago siguen en Shopify: los botones añaden la variante exacta al carrito permalink. */
"use strict";
const SHOP = "https://www.blackbike.es";
const img = (path, w) => `${SHOP}/cdn/shop/${path}?width=${w}`;

/* v: [id de variante, etiqueta, disponible]. Con dos opciones la etiqueta es "A / B". */
const PIECES = {
  /* ---------- sillines ---------- */
  "superlight-x": {
    handle: "sillin-de-carbono-superlight-x",
    name: "Superlight X", kind: "Sillín de carbono", grams: 139,
    price: 79.99,
    blurb: "Carcasa y raíles de fibra de carbono, sin acolchado. Pensado para la posición de carrera y para quien cuenta cada gramo.",
    specs: [["139 g", "peso"], ["Carbono", "carcasa y raíles"], ["135 / 150 mm", "anchos"]],
    options: ["Ancho"],
    v: [[48853703721295, "135 mm", true], [48853703754063, "150 mm", false]],
    photos: [
      ["files/blackbike-superlight-x.jpg", "Sillín Superlight X de perfil, sobre fondo gris de estudio"],
      ["files/DSC00685.jpg", "Superlight X visto desde atrás, con el canal central abierto"],
      ["files/sillin-de-carbono-blackbike-superlight-x.jpg", "Superlight X visto desde arriba"],
    ],
  },
  "blackbike-2": {
    handle: "sillin-de-carbono-blackbike-2",
    name: "Blackbike 2", kind: "Sillín de carbono", grams: 120,
    price: 69.95,
    blurb: "Carcasa de carbono T800 con el canal central abierto y el logo grande en la cola. En negro brillo o en blanco.",
    specs: [["120 g", "peso"], ["T800", "carbono"], ["143 × 270 mm", "medidas"], ["7 × 9 mm", "raíles"], ["150 kg", "peso máximo del ciclista"]],
    options: ["Color"],
    v: [[19633460740165, "Negro", true], [19633460707397, "Blanco", true]],
    variantPhoto: { "Negro": 0, "Blanco": 1 },
    photos: [
      ["products/P1010849.jpg", "Sillín Blackbike 2 negro, con el logo BIKE en la cola"],
      ["products/P1010845.jpg", "Sillín Blackbike 2 blanco con el logo en gris"],
      ["products/P1010855.jpg", "Blackbike 2 negro de lado"],
      ["products/P1010846.jpg", "Detalle de la cola del Blackbike 2 blanco"],
    ],
  },

  /* ---------- manillares ---------- */
  "k99": {
    handle: "manillar-integrado-carretera-cableado-interno-k99",
    name: "K99", kind: "Manillar integrado de carretera", use: "Integrado, carretera", grams: 350,
    price: 249, was: 349,
    blurb: "Manillar y potencia en una sola pieza de carbono Toray T800, con el cableado por dentro. Más limpio, más rígido y más aerodinámico.",
    specs: [["350 g", "peso"], ["Toray T800", "carbono"], ["84 mm", "reach"], ["120 mm", "drop"], ["28,6 mm", "tubo de dirección"]],
    options: ["Ancho", "Potencia"],
    v: [[49089249182031, "400 / 80", true], [49089119027535, "400 / 90", false], [49089119060303, "400 / 100", false],
        [49089249280335, "420 / 80", true], [49089119125839, "420 / 90", true], [49089119158607, "420 / 100", false],
        [49089249345871, "440 / 80", true], [49089119224143, "440 / 90", true], [49089119256911, "440 / 100", false]],
    units: ["mm", "mm"],
    photos: [
      ["files/DSC00876entamanomediano.png", "Manillar integrado K99 de frente, sobre fondo de estudio"],
      ["files/DSC00881entamanomediano.png", "Abrazadera de la potencia integrada del K99"],
      ["files/DSC00894entamanomediano.png", "Logo BlackBike grabado en el K99"],
    ],
  },
  "z90": {
    handle: "manillar-z90-de-carbono-con-potencia-integrada",
    name: "Z90", kind: "Manillar MTB con potencia integrada", use: "Integrado, MTB", grams: 270,
    price: 199, was: 250,
    blurb: "Manillar de montaña con la potencia integrada y el cableado interno, en carbono Toray T800. 780 mm de ancho que puedes recortar a tu medida.",
    specs: [["270 g", "peso"], ["Toray T800", "carbono"], ["780 mm", "ancho, recortable"], ["7º", "backsweep"], ["28,6 mm", "tubo de dirección"]],
    options: ["Potencia"],
    v: [[49089314881871, "55 mm", true], [49089282867535, "65 mm", true], [49089282900303, "75 mm", false]],
    photos: [
      ["files/DSC00928entamanomediano.png", "Manillar Z90 con la potencia integrada, sobre fondo de estudio"],
      ["files/DSC00929entamanomediano.png", "Detalle de la potencia del Z90"],
      ["files/DSC01117entamanogrande.png", "Z90 montado en una MTB BlackBike"],
    ],
  },
  "k71": {
    handle: "manillar-integrado-carretera-cableado-interno-k71",
    name: "K71", kind: "Manillar integrado de carretera", use: "Integrado, carretera", grams: 350,
    price: 249, was: 349,
    blurb: "Integrado de carretera en carbono T1000, con cableado interno, marcas de colocación y la parte delantera plana para montar las manetas.",
    specs: [["350 g", "peso"], ["T1000", "carbono"], ["80 mm", "reach"], ["125 mm", "drop"], ["7 Nm", "par máximo"]],
    options: ["Ancho", "Potencia"],
    v: [[39777180221495, "400 / 90", false], [32012467142711, "400 / 100", false], [32012467175479, "400 / 110", false],
        [39777180254263, "420 / 90", false], [32012467241015, "420 / 100", false], [32012467273783, "420 / 110", false],
        [39777180287031, "440 / 90", false], [32012467339319, "440 / 100", false], [32012467372087, "440 / 110", true]],
    units: ["mm", "mm"],
    photos: [
      ["files/MANILLAR-BLACKBIKE-K71.jpg", "Manillar integrado K71 sobre fondo de estudio"],
      ["files/DSC00660.jpg", "Potencia del K71 con tornillos de colores"],
      ["files/MANILLAR-CARBONO-K71-BLACKBIKE.jpg", "Tubo del K71 en primer plano"],
    ],
  },
  "essencial": {
    handle: "manillar-de-fibra-de-carbono-de-carretera-ulcy-2",
    name: "Essencial", kind: "Manillar de carretera", use: "Clásico, carretera", grams: 210,
    price: 79.9,
    blurb: "Manillar de carretera de toda la vida, para potencia de 31,8 mm. Carbono Torayca T1000 y las medidas impresas en el propio tubo.",
    specs: [["210 g", "peso, en 420 mm"], ["T1000", "carbono"], ["80 mm", "reach"], ["125 mm", "drop"], ["31,8 mm", "potencia"]],
    options: ["Ancho"],
    v: [[16738020294725, "400", false], [16744563540037, "420", false], [16744564097093, "440", true], [39774247092279, "460", true]],
    units: ["mm"],
    photos: [
      ["files/DSC00694.jpg", "Manillar de carretera Essencial sobre fondo de estudio"],
      ["files/DSC00648.jpg", "Medidas impresas en el centro del Essencial"],
      ["files/DSC00697.jpg", "Curva del manillar Essencial"],
    ],
  },
  "super-black": {
    handle: "manillar-carbono-mtb",
    name: "Super Black", kind: "Manillar MTB", use: "Plano o doble altura, MTB", grams: 130,
    price: 94.95,
    blurb: "Manillar de montaña en carbono Torayca de alta resistencia, con el tejido a la vista. 130 gramos.",
    specs: [["130 g", "peso"], ["Torayca", "carbono"], ["740 mm", "doble altura, recortable"], ["18 mm / 5º", "rise y back"], ["31,8 mm", "potencia"]],
    options: ["Tipo"],
    v: [[19633403035717, "Doble altura", true], [19633403002949, "Plano", false]],
    photos: [
      ["local:assets/manillar-super-black.webp", "Manillares Super Black de doble altura y plano, con el tejido de carbono a la vista"],
    ],
    cutout: true,
  },
  "j3": {
    handle: "manillar-gravel-de-carbono-j3",
    name: "J3", kind: "Manillar gravel", use: "Gravel", grams: null,
    price: 99, was: 150,
    specs: [["T1000", "carbono"], ["79 mm", "reach"], ["127 mm", "drop"], ["25º", "flare"]],
    options: ["Ancho"],
    v: [],
    photos: [["files/MANILLAR-CARBONO-GRAVEL-BLACKBIKE.jpg", "Manillar gravel J3"]],
    soldOut: true,
  },

  /* ---------- horquilla ---------- */
  "t35": {
    handle: "horquilla-boost-mtb-29er-de-fibra-de-carbono-blackbike-t35",
    name: "T35", kind: "Horquilla rígida MTB 29\"", grams: 699,
    price: 249, was: 299,
    blurb: "Horquilla rígida de carbono T1000 para MTB de 29 pulgadas, con eje pasante Boost. Viene con el eje, lista para montar.",
    specs: [["699 g", "peso"], ["T1000", "carbono"], ["29\"", "rueda"], ["Boost 110 × 15", "eje pasante"], ["2.8\"", "neumático máximo"], ["1-1/8\" a 1-1/2\"", "dirección"]],
    options: [],
    v: [[49054695194959, "", true]],
    photos: [
      ["files/DSC00949entamanomediano.png", "Horquilla de carbono T35 de pie, sobre fondo de estudio"],
      ["files/DSC00947entamanomediano.png", "Brazos de la T35 vistos de cerca"],
    ],
    drawing: ["files/IMG_C7D6D0658193-1.jpg", "Plano de la horquilla T35 con sus cotas: tubo de dirección, longitud, anchura Boost de 110 mm y disco"],
  },

  /* ---------- complementos ---------- */
  "g30": {
    handle: "portabidones-lateral-g30",
    name: "Portabidones lateral G30", grams: 13, price: 34.95,
    blurb: "Se saca el bidón de lado y lo sujeta bien, sea del tamaño que sea.",
    options: [], v: [[39728670179383, "", true]],
    photos: [["products/image_5cd367b9-6b95-4a6e-9635-0f01b851a5c3.jpg", "Portabidones lateral G30 de carbono"]],
  },
  "espaciadores": {
    handle: "espaciador-de-carbono",
    name: "Espaciadores de carbono", price: 14.9,
    blurb: "Separadores para la dirección. 28,6 mm por dentro, 35 mm por fuera.",
    options: [], v: [[19414023405637, "", true]],
    photos: [["products/espaciadores_carbono_blackbike.jpg", "Juego de espaciadores de carbono de varias alturas"]],
  },
  "tornillos-potencia": {
    handle: "kit-de-6-tornillos-para-la-potencia-titanio-bicicleta",
    name: "Tornillos para potencia", price: 14.9, was: 19.9,
    blurb: "Kit de 6 tornillos M5 × 18 mm de 3,6 gramos cada uno.",
    options: ["Color"], v: [[31780411441207, "Oro", true], [31780411473975, "Arcoíris", true]],
    variantPhoto: { "Oro": 0, "Arcoíris": 1 },
    photos: [["products/fullsizeoutput_27.jpg", "Tornillos para potencia en oro y arcoíris"], ["products/IMG_6860.jpg", "Seis tornillos para potencia en acabado arcoíris"]],
  },
  "tornillos-k11": {
    handle: "pack-de-2-tornillos-y-contratuercas-para-manillar-k11-blackbike",
    name: "Tornillos para manillar K11", price: 9.99,
    blurb: "Dos tornillos y dos contratuercas de repuesto.",
    options: [], v: [[39984483860535, "", true]],
    photos: [["products/image_5f2f7bbd-8c22-4524-8e98-a0fdf064616a.jpg", "Potencia del manillar K11 con sus dos tornillos"]],
  },
};

/* Sin stock en la tienda ahora mismo: se nombran, con enlace a su ficha, pero no se venden aquí. */
const SOLD_OUT = [
  ["horquilla-mtb-29er-de-fibra-de-carbono", "Horquilla T23"],
  ["tija-de-fibra-de-carbono-super-t4", "Tija T4"],
  ["portabidones-de-carbono-orbea-scott-specialized", "Portabidones Blacky"],
  ["soporte-manillar-k11-garmin", "Soporte K11 para Garmin"],
  ["soporte-garmin", "Soporte GPS para la tapa de la horquilla"],
  ["soporte-para-la-tapa-de-la-potencia-garmin-cateye-bryton-movil-gps", "Soporte GPS para la tapa de la potencia"],
];

const BAR_ORDER = ["k99", "z90", "k71", "essencial", "super-black"];
const EXTRAS = ["g30", "espaciadores", "tornillos-potencia", "tornillos-k11"];
