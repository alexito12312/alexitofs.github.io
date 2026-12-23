/* =====================================================================
   FUNNY STUDIOS: aquí se editan los juegos de la página funnystudios.html

   Cada juego va entre { } y lleva:
     nombre       el título del juego
     seccion      'itch'       → publicado en itch.io
                  'roblox'     → juego de Roblox
                  'mods'       → mod de Minecraft (Patreon)
                  'video'      → juego hecho para un video
                  'desarrollo' → juego de celular/PC todavía en desarrollo
     descripcion  una o dos frases
     etiquetas    lista corta, ej. ['Godot', 'Celular']
     estado       texto chiquito arriba de la tarjeta, ej. 'Alpha 9' o 'Gratis'
     color        color de la tarjeta, ej. '#ff5fa2'
     clip         (opcional) video corto que se repite como GIF, ej. 'funnystudios-media/conejo.mp4'
     portada      (opcional) imagen fija (si hay clip, se usa mientras carga)
     recorte      (opcional) 'top' muestra la parte de arriba de la portada
     galeria      (opcional) fotos que se ven al tocar la tarjeta
     enlace       (opcional) link para jugar (itch.io, Roblox, descarga)
     enlaces      (opcional) varios botones, ej. [{ texto: 'Java', url: '...' }, { texto: 'Bedrock', url: '...' }]
     textoEnlace  (opcional) texto del botón, ej. 'Jugar gratis'
     video        (opcional) link al video de YouTube donde sale: pone la marca "Tiene video" y el botón "Ver video"

   Para publicar un juego: cambia su seccion y pon su enlace.
   ===================================================================== */
var M = 'funnystudios-media/';
window.FUNNY = {
  /* tu perfil de itch.io */
  itch: 'https://funny-studios.itch.io',

  juegos: [
    /* ---------------- juegos de mis videos ---------------- */
    {
      nombre: 'Cota Cero',
      seccion: 'video',
      descripcion: 'Survival horror en tercera persona en un balneario inundado. Desde los tableros de bombeo decides de qué cuarto sacas el agua y a cuál la mandas: lo que drenas se abre, lo que inundas deja de ser tuyo. La demo dura de 15 a 20 minutos.',
      etiquetas: ['Godot', 'Windows', 'Terror'],
      estado: 'Nuevo · Demo gratis',
      color: '#3f8f9b',
      /* imágenes de la página de itch.io: si las cambias allá, copia aquí los enlaces nuevos */
      portada: 'https://img.itch.zone/aW1nLzM0NTI0NTA3LnBuZw==/original/r%2Ff2XD.png',
      recorte: 'top',
      galeria: [
        'https://img.itch.zone/aW1hZ2UvNTcxMDI0NC8zNDUyNDUyNS5naWY=/original/9USeRX.gif',
        'https://img.itch.zone/aW1hZ2UvNTcxMDI0NC8zNDUyNDUyMy5naWY=/original/atR8nA.gif',
        'https://img.itch.zone/aW1hZ2UvNTcxMDI0NC8zNDUyNDUyNC5naWY=/original/hng4jc.gif',
        'https://img.itch.zone/aW1hZ2UvNTcxMDI0NC8zNDUyNDUyMi5naWY=/original/tiRNti.gif',
        'https://img.itch.zone/aW1hZ2UvNTcxMDI0NC8zNDUyNDUyNy5naWY=/original/xUFYWJ.gif',
        'https://img.itch.zone/aW1hZ2UvNTcxMDI0NC8zNDUyNDUyNi5naWY=/original/klOtYm.gif'
      ],
      enlace: 'https://funny-studios.itch.io/cota-cero-demo',
      textoEnlace: 'Descargar en itch.io'
    },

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
    {
      nombre: 'Mi Primer Negocio',
      seccion: 'itch',
      descripcion: 'Empiezas en la calle con un carrito de limonada y $20. Fija tus precios, da el cambio, ahorra y reparte tus tardes entre trabajar, estudiar y descansar… y cuidado con los fraudes. Para niños y niñas de 10 a 15 años.',
      etiquetas: ['Godot', 'Navegador', 'Para niños'],
      estado: 'Demo gratis',
      color: '#5fd39a',
      clip: M + 'dinero.mp4',
      portada: M + 'dinero.jpg',
      galeria: [M + 'negocio-portada.webp', M + 'negocio-1.webp', M + 'negocio-2.webp', M + 'negocio-3.webp', M + 'negocio-4.webp', M + 'negocio-5.webp', M + 'negocio-6.webp'],
      enlace: 'https://funny-studios.itch.io/mi-primer-negocio-demo',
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

    /* ---------------- mods de Minecraft (en Patreon) ---------------- */
    {
      nombre: 'Tienda del otro lado',
      seccion: 'mods',
      descripcion: 'Simulador de tienda del pueblo: administra tu propia tienda dentro de una gran ciudad medieval. Hay versión para Java y para Bedrock.',
      etiquetas: ['Java', 'Bedrock 1.21+', 'Simulador'],
      estado: 'Patreon',
      color: '#e8a33d',
      portada: M + 'tienda.webp',
      enlaces: [
        { texto: 'Java', url: 'https://www.patreon.com/AlexitoFS/posts/tienda-del-otro-176218100' },
        { texto: 'Bedrock', url: 'https://www.patreon.com/AlexitoFS/posts/tienda-del-otro-176221783' }
      ]
    },
    {
      nombre: 'El ojo del firmamento',
      seccion: 'mods',
      descripcion: 'Mod de terror para Minecraft Java con Forge 1.20.1.',
      etiquetas: ['Forge 1.20.1', 'Terror'],
      estado: 'Patreon',
      color: '#c9962e',
      portada: M + 'ojo.webp',
      enlace: 'https://www.patreon.com/AlexitoFS/posts/el-ojo-del-176029467',
      textoEnlace: 'Descargar en Patreon'
    },
    {
      nombre: 'Obedece al zorro',
      seccion: 'mods',
      descripcion: 'Apareces en un mundo nuevo y, a tu lado, una caja de cartón empieza a abrirse.',
      etiquetas: ['Java', 'Beta 1.7.0'],
      estado: 'Patreon',
      color: '#ff8cbd',
      portada: M + 'zorro.webp',
      enlace: 'https://www.patreon.com/AlexitoFS/posts/obedece-al-zorro-175849822',
      textoEnlace: 'Descargar en Patreon'
    },

    /* ---------------- en desarrollo ---------------- */
    {
      nombre: 'Valle Sereno',
      seccion: 'desarrollo',
      descripcion: 'Juego de granja: empiezas con pala y pico en una parcela llena de hierba, rocas y árboles. Siembra, cosecha, arregla la casa del abuelo y enciende el Corazón del Valle para que la región vuelva a la vida.',
      etiquetas: ['Godot', 'Celular', 'PC'],
      estado: 'Prototipo',
      color: '#7cc56a',
      clip: M + 'granja.mp4',
      portada: M + 'granja.jpg',
      galeria: [M + 'granja-1.webp', M + 'granja-2.webp']
    },
    {
      nombre: 'Agencia BioPista',
      seccion: 'desarrollo',
      descripcion: 'Aventura de investigación científica: eres el nuevo detective de una reserva natural. Junta pistas, compara pruebas y resuelve el misterio del lago al amanecer.',
      etiquetas: ['Godot', 'PC', 'Para niños'],
      estado: 'En desarrollo',
      color: '#e8b65a',
      clip: M + 'biopista.mp4',
      portada: M + 'biopista.jpg',
      galeria: [M + 'biopista-1.webp', M + 'biopista-2.webp', M + 'biopista-3.webp', M + 'biopista-4.webp']
    },
    {
      nombre: 'EcoTaller',
      seccion: 'desarrollo',
      descripcion: 'Recicla de día y crea al atardecer: separa la basura en tu centro de reciclaje, fabrica cosas nuevas con lo que se puede reusar y dale vida al parque del barrio.',
      etiquetas: ['Godot', 'Celular', 'Para niños'],
      estado: 'Versión 0.1',
      color: '#8fd16f',
      clip: M + 'ecotaller.mp4',
      portada: M + 'ecotaller.jpg',
      galeria: [M + 'ecotaller-1.webp', M + 'ecotaller-2.webp', M + 'ecotaller-3.webp', M + 'ecotaller-4.webp']
    },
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
    }
  ]
};
