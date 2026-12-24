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
/* la etiqueta del evento de Roblox se quita sola el 7 de enero de 2027 */
var NAVIDAD = new Date() < new Date(2027, 0, 7) ? ['Evento de Navidad'] : [];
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
      portada: M + 'cotacero-portada.webp',
      recorte: 'top',
      galeria: [M + 'cotacero-1.webp', M + 'cotacero-2.webp', M + 'cotacero-3.webp', M + 'cotacero-4.webp', M + 'cotacero-5.webp', M + 'cotacero-6.webp', M + 'cotacero-7.webp'],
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
      clip: M + 'negocio-a23.mp4',
      portada: M + 'negocio-a23-portada.webp',
      recorte: 'top',
      galeria: [M + 'negocio-a23-portada.webp', M + 'negocio-a23-1.webp', M + 'negocio-a23-g2.webp', M + 'negocio-a23-g1.webp', M + 'negocio-a23-2.webp', M + 'negocio-a23-3.webp', M + 'negocio-a23-4.webp', M + 'negocio-a23-5.webp', M + 'negocio-a23-6.webp', M + 'negocio-a23-7.webp'],
      enlace: 'https://funny-studios.itch.io/mi-primer-negocio-demo',
      textoEnlace: 'Jugar en itch.io'
    },

    /* ---------------- Roblox ---------------- */
    {
      nombre: 'DinoMech Arena',
      seccion: 'roblox',
      descripcion: 'Elige entre 20 dinosaurios, móntale láseres, plasma y cohetes, y pelea solo, en dúo o en escuadrón. Derrota al jefe y sube de Bronce a Leyenda en 8 mapas.',
      etiquetas: ['Roblox', 'PvP', 'Multijugador'].concat(NAVIDAD),
      estado: 'Ya publicado',
      color: '#a77bff',
      portada: M + 'dinomech-nav-portada.webp',
      galeria: [M + 'dinomech-nav-1.webp', M + 'dinomech-nav-2.webp', M + 'dinomech-nav-3.webp', M + 'dinomech-nav-4.webp'],
      enlace: 'https://www.roblox.com/games/114054082969641/DinoMech-Arena',
      textoEnlace: 'Jugar en Roblox'
    },
    {
      nombre: 'Rally de Motos',
      seccion: 'roblox',
      descripcion: 'Acelera, derrapa y lanza cohetes en 6 pistas: pradera, desierto, nieve, volcán, playa y ciudad neón. Compra, mejora y pinta 14 motos.',
      etiquetas: ['Roblox', 'Carreras', 'Multijugador'].concat(NAVIDAD),
      estado: 'Recién publicado',
      color: '#ff7a59',
      portada: M + 'motos-nav-portada.webp',
      galeria: [M + 'motos-nav-1.webp', M + 'motos-nav-2.webp', M + 'motos-nav-3.webp', M + 'motos-nav-4.webp', M + 'motos-nav-5.webp', M + 'motos-nav-6.webp', M + 'motos-nav-7.webp', M + 'motos-nav-8.webp'],
      enlace: 'https://www.roblox.com/games/136837735420581/Rally-de-Motos',
      textoEnlace: 'Jugar en Roblox'
    },
    {
      nombre: 'Huevo Caliente',
      seccion: 'roblox',
      descripcion: 'Agarra un huevo de un nido y llévalo a tu base antes de que explote. Mientras más se calienta, más vale. Y cuidado con las olas de lava: escóndete en las trincheras.',
      etiquetas: ['Roblox', 'Mascotas', 'Multijugador'].concat(NAVIDAD),
      estado: 'Próximamente',
      color: '#ff9a3d',
      portada: M + 'huevo-pub-portada.webp',
      galeria: [M + 'huevo-pub-1.webp', M + 'huevo-pub-2.webp', M + 'huevo-pub-3.webp', M + 'huevo-1.webp', M + 'huevo-nav-1.webp', M + 'huevo-nav-2.webp', M + 'huevo-nav-3.webp', M + 'huevo-nav-4.webp', M + 'huevo-nav-5.webp', M + 'huevo-2.webp', M + 'huevo-3.webp', M + 'huevo-4.webp', M + 'huevo-5.webp', M + 'huevo-6.webp']
      /* al abrir en Roblox: https://www.roblox.com/games/93733488867704/Huevo-Caliente */
    },
    {
      nombre: '¡Sé un Tornado!',
      seccion: 'roblox',
      descripcion: 'Eres un tornado que empieza pequeño y crece tragándose todo: vacas, coches y edificios enteros. Explora 9 zonas, evoluciona y cuida tu botín de los tornados rivales.',
      etiquetas: ['Roblox', 'Aventura', 'Multijugador'],
      estado: 'Próximamente',
      color: '#5cc8ff',
      portada: M + 'tornado-portada.webp',
      galeria: [M + 'tornado-1.webp', M + 'tornado-2.webp', M + 'tornado-3.webp', M + 'tornado-4.webp', M + 'tornado-5.webp', M + 'tornado-6.webp']
    },
    {
      nombre: '¡No Te Muevas! El Vigilante',
      seccion: 'roblox',
      descripcion: 'Luz roja, luz verde con un ojo gigante: corre mientras duerme y quédate quieto cuando te mira, o te vuelves piedra. Vota el mapa, elige entre 4 dificultades y rescata o empuja a los demás.',
      etiquetas: ['Roblox', 'Escape', 'Multijugador'],
      estado: 'Próximamente',
      color: '#e0364f',
      portada: M + 'vigilante-portada.webp',
      galeria: [M + 'vigilante-1.webp', M + 'vigilante-2.webp', M + 'vigilante-3.webp', M + 'vigilante-4.webp']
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
      nombre: 'Cubicódigo',
      seccion: 'desarrollo',
      descripcion: 'Aprende a programar jugando: arma el código línea por línea y guía a tu mascota cubo hasta la meta. 7 mundos y 78 niveles, con bucles, condiciones y variables.',
      etiquetas: ['Navegador', 'Celular', 'Para niños'],
      estado: 'Ya se puede jugar',
      color: '#3498db',
      portada: M + 'cubicodigo-portada.webp',
      galeria: [M + 'cubicodigo-1.webp', M + 'cubicodigo-2.webp', M + 'cubicodigo-3.webp', M + 'cubicodigo-4.webp', M + 'cubicodigo-5.webp', M + 'cubicodigo-6.webp', M + 'cubicodigo-7.webp'],
      enlace: 'cubicodigo/index.html',
      textoEnlace: 'Jugar ahora'
    },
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
      descripcion: 'La Profe Chispa enseña electricidad: conecta cables, pilas y focos para prender, una por una, las luces de tu casa.',
      etiquetas: ['Godot', 'Celular', 'Para niños'],
      estado: 'Alpha 9',
      color: '#f2c14e',
      clip: M + 'patos-a9.mp4',
      portada: M + 'patos-a9-portada.webp',
      galeria: [M + 'patos-a9-portada.webp', M + 'patos-a9-2.webp', M + 'patos-a9-3.webp', M + 'patos-a9-4.webp', M + 'patos-a9-5.webp', M + 'patos-a9-7.webp', M + 'patos-a9-6.webp']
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
