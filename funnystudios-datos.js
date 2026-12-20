/* =====================================================================
   FUNNY STUDIOS: aquí se editan los juegos de la página funnystudios.html

   Cada juego va entre { } y lleva:
     nombre       el título del juego
     seccion      'itch'       → publicado en itch.io
                  'roblox'     → juego de Roblox
                  'mods'       → mod o mapa de Minecraft
                  'video'      → juego hecho para un video
                  'desarrollo' → juego de celular/PC todavía en desarrollo
     descripcion  una o dos frases
     etiquetas    lista corta, ej. ['Godot', 'Celular']
     estado       texto chiquito arriba de la tarjeta, ej. 'Alpha 9' o 'Gratis'
     color        color de la tarjeta, ej. '#ff5fa2'
     clip         (opcional) video corto que se repite como GIF, ej. 'funnystudios-media/conejo.mp4'
     portada      (opcional) imagen fija (si hay clip, se usa mientras carga)
     galeria      (opcional) fotos que se ven al tocar la tarjeta
     enlace       (opcional) link para jugar (itch.io, Roblox, descarga)
     textoEnlace  (opcional) texto del botón, ej. 'Jugar gratis'
     video        (opcional) link al video de YouTube donde sale

   Para publicar un juego: cambia su seccion y pon su enlace.
   ===================================================================== */
var M = 'funnystudios-media/';
window.FUNNY = {
  /* tu perfil de itch.io */
  itch: 'https://funny-studios.itch.io',

  juegos: [
    /* ---------------- publicados en itch.io ---------------- */
    {
      nombre: 'Mi Taller Mecánico',
      seccion: 'itch',
      descripcion: 'Corre de noche por el desierto, la nieve, la playa o el volcán. Cuando algo se descompone, tú eres el mecánico: adivina qué falló y repáralo en el taller.',
      etiquetas: ['Godot', 'Navegador', 'Para niños'],
      estado: 'Demo gratis',
      color: '#5fb4ff',
      clip: M + 'taller.mp4',
      portada: M + 'taller.jpg',
      galeria: [M + 'taller-2.webp', M + 'taller-3.webp', M + 'taller-4.webp', M + 'taller-5.webp', M + 'taller-6.webp', M + 'taller-7.webp', M + 'taller-1.webp'],
      enlace: 'https://funny-studios.itch.io/mi-taller-mecanico',
      textoEnlace: 'Jugar en itch.io'
    },

    /* ---------------- Roblox ---------------- */
    {
      nombre: 'Juego de motos',
      seccion: 'roblox',
      descripcion: 'Compra tu moto en el concesionario, corre rally, motocross y contrarreloj por la ciudad y la montaña, y mejórala en el taller.',
      etiquetas: ['Roblox', 'Carreras', 'Multijugador'],
      estado: 'Próximamente',
      color: '#ff7a59'
    },
    {
      nombre: 'Dino Royal',
      seccion: 'roblox',
      descripcion: 'PvP de dinosaurios con prótesis robóticas: armas en los brazos, cohetes y torretas en los hombros.',
      etiquetas: ['Roblox', 'PvP'],
      estado: 'En desarrollo',
      color: '#a77bff'
    },

    /* ---------------- mods de Minecraft ---------------- */
    {
      nombre: 'Vigía Horror',
      seccion: 'mods',
      descripcion: 'Mod de terror: el Vigía, una criatura alta de ojos brillantes, te observa desde los árboles y las ventanas.',
      etiquetas: ['Forge 1.20.1', 'Terror'],
      estado: 'Para mis videos',
      color: '#b3243c',
      portada: M + 'vigia-1.webp',
      galeria: [M + 'vigia-1.webp']
    },
    {
      nombre: 'El último ritual',
      seccion: 'mods',
      descripcion: 'Mapa de aventura de terror con su propio mod: baja a la ciudad, lee los diarios y escapa del Coloso de la Niebla.',
      etiquetas: ['Forge 1.20.1', 'Mapa', 'Terror'],
      estado: 'Para mis videos',
      color: '#5d6b8a'
    },

    /* ---------------- en desarrollo ---------------- */
    {
      nombre: 'Patos con Chispa',
      seccion: 'desarrollo',
      descripcion: 'La Profe Chispa enseña electricidad: conecta cables, pilas y focos para devolverle la luz al estanque de los patitos.',
      etiquetas: ['Godot', 'Celular', 'Para niños'],
      estado: 'Alpha 8',
      color: '#f2c14e',
      clip: M + 'patos.mp4',
      portada: M + 'patos.jpg',
      galeria: [M + 'patos-1.webp', M + 'patos-2.webp']
    },
    {
      nombre: 'Conejo Salta la Cuerda',
      seccion: 'desarrollo',
      descripcion: 'Cálculo mental: resuelve la operación antes de que pase la cuerda. Cada acierto es un salto, cada error te tumba.',
      etiquetas: ['Godot', 'Celular', 'Para niños'],
      estado: 'Alpha 9',
      color: '#ff8cbd',
      clip: M + 'conejo.mp4',
      portada: M + 'conejo.jpg',
      galeria: [M + 'conejo-1.webp', M + 'conejo-2.webp', M + 'conejo-3.webp', M + 'conejo-4.webp']
    },
    {
      nombre: 'Juego del dinero',
      seccion: 'desarrollo',
      descripcion: 'Maneja tu dinero, tu tiempo y tu energía mientras tu negocio crece de un puesto de limonada a una empresa.',
      etiquetas: ['Godot', 'Celular', 'Para niños'],
      estado: 'Alpha 21',
      color: '#5fd39a',
      clip: M + 'dinero.mp4',
      portada: M + 'dinero.jpg',
      galeria: [M + 'dinero-1.webp', M + 'dinero-2.webp', M + 'dinero-3.webp', M + 'dinero-4.webp']
    }
  ]
};
