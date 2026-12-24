// Mundos y niveles.
// Mapa: cada casilla es altura (0-3) + letras. "." = vacío.
//   S inicio, G meta, c comida, x obstáculo, b/r/y casilla azul/roja/amarilla
// d = hacia dónde mira al empezar: 0 arriba, 1 derecha, 2 abajo, 3 izquierda
// Programas en texto: F avanza, L izquierda, R derecha, J salta, T truco,
//   3(...) repite, *(...) mientras no llegue a la meta, b?(...) si la casilla es azul
//   X(...) si no (justo después de una condición). Sensores: o?(...) obstáculo enfrente,
//   p?(...) libre enfrente, i?(...) libre a la izquierda, d?(...) libre a la derecha
//   =3 pasos = 3, + pasos = pasos + 1, - pasos = pasos - 1, #(...) repetir "pasos" veces
// sol = solución de referencia, fn = contenido del truco, par = bloques para la 3.ª estrella
// id = nombre fijo del nivel (con él se guardan las estrellas: no lo cambies ni lo repitas en un mundo)
// tipo: predice (tocar la casilla final), completa (llenar huecos), ordena (acomodar líneas); sin tipo = escribir
//   mas = más tableros [{ mapa, d }]: el mismo código tiene que ganar en todos
//   base / baseFn = código con el que empieza. _ es un hueco y ! deja cambiar el número que sigue
const MUNDOS = [
  { nombre: 'La granja', idea: 'Secuencias', fondo: '#79c257', oscuro: '#3f7d2b', piso: ['#f6dca6', '#eecb8a'], lado: '#b97f4b',
    niveles: [
      { id: '0', mapa: ['0S 0c 0G'], d: 1, sol: 'FF', max: 4, usa: 'F', di: '¡Hola! Toca avanzar y luego toca Probar.', tip: 'Cuenta las casillas hasta la bandera. Cada Avanza mueve una casilla.' },
      { id: '1', mapa: ['0S 0 0c 0 0G'], d: 1, sol: 'FFFF', max: 6, usa: 'F', di: 'Ahora la bandera está más lejos. ¿Cuántos pasos necesito?', tip: 'Son cuatro casillas: necesitas cuatro bloques Avanza.' },
      { id: 'a', mapa: ['0S 0 0 0 0'], d: 1, sol: 'FFF', tipo: 'predice', usa: '', di: 'Lee el código. ¿Dónde termino? Toca la casilla.', tip: 'Cada avanzar() es una casilla. Cuenta cuántas veces aparece.' },
      { id: '2', mapa: ['0S 0 0c', '. . 0', '. . 0G'], d: 1, sol: 'FFRFF', max: 8, usa: 'FLR', di: 'El camino dobla. Girar me da vuelta, pero no avanzo.', tip: 'Avanza hasta la esquina, gira a la derecha y sigue avanzando.' },
      { id: '3', mapa: ['. . 0G', '. . 0c', '0S 0 0'], d: 1, sol: 'FFLFF', max: 8, usa: 'FLR', di: '¿Hacia qué lado tengo que girar esta vez?', tip: 'Imagina que caminas conmigo: en la esquina giras a la izquierda.' },
      { id: 'b', mapa: ['0 0c 0G', '0 . .', '0S . .'], d: 0, sol: 'FFRFF', base: 'F__FF', tipo: 'completa', usa: 'FLR', di: 'A este código le faltan dos líneas. ¡Complétalo!', tip: 'Primero falta un paso para llegar a la esquina. Después falta el giro.' },
      { id: 'd', mapa: ['0S 0 .', '. 0c 0G'], d: 1, sol: 'FRFLF', max: 7, usa: 'FLR', di: 'Un zigzag cortito. Gira, avanza y vuelve a girar.', tip: 'Avanza, derecha, avanza, izquierda, avanza.' },
      { id: 'c', mapa: ['. 0c 0G', '0S 0 .'], d: 1, sol: 'FLFRF', base: 'FFFLR', tipo: 'ordena', usa: '', di: '¡Qué desorden! Arrastra las líneas para ordenarlas.', tip: 'Entre un avanzar() y otro va un giro: primero izquierda y después derecha.' },
      { id: '4', mapa: ['0S 0 . .', '. 0c 0 .', '. . 0 0G'], d: 1, sol: 'FRFLFRFLF', max: 11, usa: 'FLR', di: '¡Zigzag! Piensa un paso a la vez.', tip: 'Alterna: avanza, derecha, avanza, izquierda… y vuelve a empezar.' },
      { id: '5', mapa: ['0 0 0c 0', '0 0x . 0', '0S . . 0G'], d: 0, sol: 'FFRFFFRFF', max: 11, usa: 'FLR', di: 'Hay una roca en medio. Rodéala y recoge la manzana.', tip: 'Sube dos casillas, gira a la derecha, cruza por arriba y baja.' },
    ] },
  { nombre: 'La cocina', idea: 'Depurar errores', fondo: '#ef8b5b', oscuro: '#a8431c', piso: ['#fff2de', '#ffdcae'], lado: '#c9774a',
    niveles: [
      { id: '0', mapa: ['0S 1c 1 0G'], d: 1, sol: 'JFJ', max: 5, usa: 'FJ', di: 'Con Salta puedo subir o bajar un escalón.', tip: 'Salta para subir, avanza arriba y salta para bajar.' },
      { id: '1', mapa: ['0S 0 0x 0c 0G'], d: 1, sol: 'FJF', max: 5, usa: 'FJ', di: 'También puedo saltar por encima de un obstáculo.', tip: 'Ponte justo antes del obstáculo y salta: caerás del otro lado.' },
      { id: 'a', mapa: ['0S 0x 0 0 0 0'], d: 1, sol: 'JFJ', tipo: 'predice', usa: '', di: 'Saltar cruza el obstáculo. ¿Dónde termino?', tip: 'El primer salto cruza la barrera. El último no tiene nada que cruzar.' },
      { id: 'b', mapa: ['0S 0x 0c 1 1G'], d: 1, sol: 'JJF', base: 'J__', tipo: 'completa', usa: 'FJ', di: 'Faltan dos líneas. Mira bien el escalón.', tip: 'Después de la comida hay que subir un escalón y luego avanzar.' },
      { id: '2', mapa: ['0S 0 0c', '. . 0', '. . 0G'], d: 1, sol: 'FFRFF', mal: 'FFLFF', max: 7, usa: 'FLRJ', di: 'Este código tiene un error. Pruébalo y arréglalo.', tip: 'El giro va hacia el lado equivocado. Cámbialo por Derecha.' },
      { id: 'd', mapa: ['0S 1c', '. 0', '. 0G'], d: 1, sol: 'JRJF', mal: 'JRFF', max: 6, usa: 'FLRJ', di: 'Hay un error al bajar. Encuentra la línea y cámbiala.', tip: 'Para bajar un escalón también se usa saltar().' },
      { id: '3', mapa: ['0S 0 1c 1 0G'], d: 1, sol: 'FJFJ', mal: 'FFFJ', max: 6, usa: 'FLRJ', di: 'Otro error escondido. Mira bien qué bloque se pone rojo.', tip: 'Avanzar no sirve para subir escalones. El segundo bloque debe ser Salta.' },
      { id: 'c', mapa: ['0S 0 .', '. 0x .', '. 0c 1G'], d: 1, sol: 'FRJLJ', base: 'JLFJR', tipo: 'ordena', usa: '', di: 'Ordena las líneas: un salto cruza y el otro sube.', tip: 'Avanza, derecha, salta, izquierda y salta.' },
      { id: '4', mapa: ['0S 1 2c', '. . 1', '. . 0G'], d: 1, sol: 'JJRJJ', max: 7, usa: 'FLRJ', di: '¡Una montaña de escalones! Arriba y abajo.', tip: 'Dos saltos para subir, gira a la derecha y dos saltos para bajar.' },
      { id: '5', mapa: ['0S 0 0x 0c', '. . . 1', '. 0G 0 1c'], d: 1, sol: 'FJRJFRJF', mal: 'FFRJFLJF', max: 10, usa: 'FLRJ', di: '¡Hay dos errores! Arregla uno y busca el otro.', tip: 'El segundo bloque debe ser Salta. El otro error es el último giro.' },
    ] },
  { nombre: 'El arcade', idea: 'Bucles', fondo: '#4a4358', oscuro: '#2f2a3a', piso: ['#8f80d6', '#7c6dc4'], lado: '#574a94',
    niveles: [
      { id: '0', mapa: ['0S 0 0 0c 0 0G'], d: 1, sol: '5(F)', max: 4, usa: 'FN', di: 'Pon avanzar dentro de repetir. Luego toca el número.', tip: 'Pon Repite, mete un Avanza dentro y toca el número hasta que diga 5.' },
      { id: '1', mapa: ['0S 1 2c 3G'], d: 1, sol: '3(J)', max: 2, usa: 'FJN', di: 'Una escalera completa con solo 2 bloques. ¿Podrás?', tip: 'Repite 3 veces Salta.' },
      { id: 'a', mapa: ['0S 0 0 0 0', '0 0 0 0 0', '0 0 0 0 0'], d: 1, sol: '3(F)R2(F)', tipo: 'predice', usa: '', di: 'Lee los bucles. ¿En qué casilla termino?', tip: 'El primer bucle avanza 3. Después giro a la derecha y avanzo 2.' },
      { id: 'e', mapa: ['0S 0 0c 0', '. . . 0G'], d: 1, sol: '3(F)RF', max: 4, usa: 'FLRN', di: 'Primero un bucle, y después dos líneas que no se repiten.', tip: 'Repite 3 veces avanzar. Fuera del bucle: derecha y avanzar.' },
      { id: 'b', mapa: ['0S 0 0c 0 0', '. . . . 0G'], d: 1, sol: '4(F)RF', base: '!2(F)_F', tipo: 'completa', usa: 'FLR', di: 'Falta una línea y el número está mal. Tócalo.', tip: 'Hay cuatro casillas hasta la esquina. Ahí se gira a la derecha.' },
      { id: 'd', mapa: ['0S 0 0x 0c 0 0x 0G'], d: 1, sol: '2(FJ)', max: 3, usa: 'FJN', di: '¿Qué dos líneas se repiten?', tip: 'Repite 2 veces: avanzar y saltar.' },
      { id: 'f', mapa: ['0S 0 0 0', '0 0 0 0', '0 0 0 0'], d: 1, sol: '2(FFR)', tipo: 'predice', usa: '', di: 'Este bucle tiene tres líneas adentro. ¿Dónde termino?', tip: 'Haz las tres líneas una vez y luego otra vez desde donde quedaste.' },
      { id: 'c', mapa: ['0S 0 .', '. 0c 0', '. . 0G'], d: 1, sol: '2(FRFL)', base: '2(LFRF)', tipo: 'ordena', usa: '', di: 'El bucle está bien, pero sus líneas están revueltas.', tip: 'Una vuelta del bucle es: avanza, derecha, avanza, izquierda.' },
      { id: '2', mapa: ['0S 0 . .', '. 0c 0 .', '. . 0c 0', '. . . 0G'], d: 1, sol: '3(FRFL)', max: 7, usa: 'FLRN', di: 'Busca el dibujo que se repite en el camino.', tip: 'Dentro de Repite pon: avanza, derecha, avanza, izquierda. Tres veces.' },
      { id: '3', mapa: ['0 0 0c', '0 . 0', '0S 0G 0c'], d: 0, sol: '3(FFR)F', max: 7, usa: 'FLRN', di: 'Repite casi todo. Al final falta un paso.', tip: 'Repite 3 veces: avanza, avanza, derecha. Después, fuera del bucle, un Avanza.' },
      { id: '4', mapa: ['0S 0 0x 0c', '. . . 0', '. . . 0x', '0G 0x 0 0c'], d: 1, sol: '3(FJR)', max: 6, usa: 'FLRJN', di: 'Tres lados iguales, cada uno con su obstáculo.', tip: 'Cada lado es: avanza, salta, derecha.' },
      { id: '5', mapa: ['0S 0 0c 0 0', '. . . . 1', '. . . . 2c', '. . . . 3G'], d: 1, sol: '4(F)R3(J)', max: 6, usa: 'FLRJN', di: 'Se repiten dos cosas. Usa dos bucles.', tip: 'Repite 4 Avanza, gira a la derecha y repite 3 Salta.' },
    ] },
  { nombre: 'La tienda', idea: 'Funciones', fondo: '#2f9e8f', oscuro: '#14665b', piso: ['#eef3f8', '#d3e0ec'], lado: '#8fa6bd',
    niveles: [
      { id: 'a', mapa: ['0S 0 0 0', '0 0 0 0', '0 0 0 0'], d: 1, sol: 'TRT', fn: 'FF', tipo: 'predice', usa: '', di: 'Cada truco hace todos sus pasos. ¿Dónde termino?', tip: 'truco() avanza dos casillas. Se usa dos veces, con un giro en medio.' },
      { id: 'e', mapa: ['0S 1 1 2c 2 3 3G'], d: 1, sol: 'TTT', fn: 'JF', max: 6, usa: 'FJT', di: 'Enséñame un truco arriba. Luego úsalo abajo.', tip: 'El truco es: saltar y avanzar. En el programa escribe truco tres veces.' },
      { id: '0', mapa: ['0S 0 0c', '. . 0', '0G 0 0c'], d: 1, sol: 'TTT', fn: 'FFR', max: 7, usa: 'FLRT', di: 'Este truco también gira. Úsalo varias veces.', tip: 'El truco es: avanza, avanza, derecha. En el programa pon Truco tres veces.' },
      { id: 'd', mapa: ['0S 0 0c 0', '. . . 0', '. . . 0', '. . . 0G'], d: 1, sol: 'TRT', fn: 'FFF', max: 6, usa: 'FLRT', di: 'Dos lados iguales y un giro. ¿Qué parte se vuelve truco?', tip: 'El truco es avanzar tres veces. Programa: truco, derecha, truco.' },
      { id: 'b', mapa: ['0S 0 0x 0c', '. . . 0', '. . . 1G'], d: 1, sol: 'TRT', fn: 'FJ', base: 'T__', tipo: 'completa', usa: 'LRT', di: 'El truco ya está hecho. Completa el programa que lo usa.', tip: 'Gira hacia la bandera y vuelve a llamar al truco.' },
      { id: '1', mapa: ['0S 0 1c . .', '. . 1 . .', '. . 2c 2 3G'], d: 1, sol: 'TRTLT', fn: 'FJ', max: 7, usa: 'FLRJT', di: 'Usa el mismo truco, con giros en medio.', tip: 'El truco es: avanza, salta. Programa: truco, derecha, truco, izquierda, truco.' },
      { id: 'f', mapa: ['0S 0 0', '0 0 0', '0 0 0'], d: 1, sol: 'TT', fn: 'FRF', tipo: 'predice', usa: '', di: 'Este truco gira por dentro. ¿Dónde termino?', tip: 'Fíjate hacia dónde miro cuando empieza el segundo truco.' },
      { id: 'c', mapa: ['0S 0 .', '. 0c 0', '. . 0G'], d: 1, sol: 'TLT', fn: 'FRF', baseFn: 'RFF', base: 'TLT', tipo: 'ordena', usa: '', di: 'El programa está bien. Lo revuelto es el truco: ordénalo.', tip: 'El truco es: avanza, derecha, avanza.' },
      { id: '2', mapa: ['0S 1 . .', '. 1c 2 .', '. . 2c 3', '. . . 3G'], d: 1, sol: 'TTT', fn: 'JRFL', max: 8, usa: 'FLRJT', di: 'Una escalera torcida. ¿Qué truco sube un piso?', tip: 'El truco es: salta, derecha, avanza, izquierda. Úsalo tres veces.' },
      { id: '3', mapa: ['0S 0 0x 0c', '. . . 0', '. . . 0x', '0c 0x 0 0c', '0 . . .', '1G . . .'], d: 1, sol: 'TRTRTLT', fn: 'FJ', max: 9, usa: 'FLRJT', di: 'Camino largo. Divídelo en pedazos iguales.', tip: 'Cada pedazo es avanza y salta. Los giros van: derecha, derecha, izquierda.' },
      { id: '4', mapa: ['0S 0 0 0c', '. . . 0', '. . . 0', '0c 0 0 0', '0 . . .', '0 . . .', '0G . . .'], d: 1, sol: 'TRTRTLT', fn: '3(F)', max: 10, usa: 'FLRNT', di: '¡Un bucle también puede ir dentro de un truco!', tip: 'El truco es: repite 3 veces avanza. Los giros van: derecha, derecha, izquierda.' },
      { id: '5', mapa: ['0S 0 .', '. 0c 0', '. . 0c', '. 0 0', '0G 0c .'], d: 1, sol: 'TTRTT', fn: 'FRFL', max: 10, usa: 'FLRNT', di: 'Dos zigzags que doblan a la mitad. Tú puedes.', tip: 'El truco es: avanza, derecha, avanza, izquierda. Dos trucos, un giro a la derecha y dos trucos más.' },
    ] },
  { nombre: 'El laboratorio', idea: 'Condiciones', fondo: '#3f6fd1', oscuro: '#23428a', piso: ['#dfe5f7', '#c6d0ee'], lado: '#8493c4',
    niveles: [
      { id: '0', mapa: ['0S 0 0 0c 0 0G'], d: 1, sol: '*(F)', max: 3, usa: 'FU', di: 'Mientras repite todo hasta llegar a la bandera.', tip: 'Pon Avanza dentro de Mientras.' },
      { id: 'a', mapa: ['0S 0 0b 0', '0 0 0 0', '0 0 0 0'], d: 1, sol: '4(Fb?(R))', tipo: 'predice', usa: '', di: 'Solo giro en el círculo azul. ¿Dónde termino?', tip: 'Avanzo 4 veces en total. Al pisar el azul, giro a la derecha.' },
      { id: '1', mapa: ['0S 0 0c 0b', '. 0G . 0', '. 0b 0c 0b'], d: 1, sol: '*(Fb?(R))', max: 6, usa: 'FLRUb', di: 'El azul es una señal: si lo piso, giro.', tip: 'Dentro de Mientras pon Avanza y luego Si azul, con Derecha adentro.' },
      { id: 'b', mapa: ['. . 0G', '. . 0c', '0S 0 0b'], d: 1, sol: '*(Fb?(L))', base: '*(Fb?(_))', tipo: 'completa', usa: 'LRJ', di: '¿Qué hago al pisar el azul?', tip: 'En el círculo azul el camino dobla hacia la izquierda.' },
      { id: 'd', mapa: ['0G 0 0r', '. . 0c', '0S 0 0r'], d: 1, sol: '*(Fr?(L))', max: 5, usa: 'FLRUr', di: 'Ahora la señal es roja y aparece dos veces.', tip: 'Dentro de mientras: avanzar y si rojo, con izquierda adentro.' },
      { id: '2', mapa: ['0S 0 0b . .', '. . 0c . .', '. . 0r 0c 0b', '. . . . 0G'], d: 1, sol: '*(Fb?(R)r?(L))', max: 7, usa: 'FLRUbr', di: 'Ahora hay dos señales. Cada una pide un giro distinto.', tip: 'Si azul: derecha. Si rojo: izquierda. Las dos van dentro de Mientras.' },
      { id: '3', mapa: ['0S 0y 0x 0c 0y 1 1G'], d: 1, sol: '*(Fy?(J))', max: 4, usa: 'FJUy', di: 'El cuadrado amarillo avisa que hay que saltar.', tip: 'Dentro de Mientras: Avanza y Si amarillo, con Salta adentro.' },
      { id: 'c', mapa: ['0S 0c 0b', '. . 0y', '. . 0x', '. . 0G'], d: 1, sol: '*(Fb?(R)y?(J))', base: '*(Fb?(J)y?(R))', tipo: 'ordena', usa: '', di: 'Las órdenes de adentro están cambiadas. Ordénalas.', tip: 'En el azul se gira a la derecha y en el amarillo se salta.' },
      { id: '4', mapa: ['. . 0b 0c 0b', '0b 0 0r . 0', '0 . . . 0G', '0S . . . .'], d: 0, sol: '*(Fb?(R)r?(L))', mal: '*(Fb?(L)r?(R))', max: 8, usa: 'FLRUbr', di: 'Las señales están al revés. ¡Arréglalo!', tip: 'Los giros están al revés: azul debe ser derecha y rojo, izquierda.' },
      { id: '5', mapa: ['0S 0b . . .', '. 0y . 1b 1G', '. 0x . 1c .', '. 0c . 0y .', '. 0r 0 0r .'], d: 1, sol: '*(Fb?(R)r?(L)y?(J))', max: 9, usa: 'FLRJUbry', di: '¡Tres señales! ¿Qué hago en cada una?', tip: 'Avanza, si azul derecha, si rojo izquierda, si amarillo salta.' },
    ] },
  { nombre: 'El espacio', idea: 'Variables', fondo: '#6a4bb0', oscuro: '#432b7d', piso: ['#ece6ff', '#d6caf7'], lado: '#8f7bc9',
    niveles: [
      { id: '0', mapa: ['0S 0 0c 0 0G'], d: 1, sol: '=4#(F)', max: 3, usa: 'FAV', di: 'Guarda un número en pasos. Luego repite pasos.', tip: 'Escribe pasos = 4. Luego Repite pasos, con Avanza adentro.' },
      { id: 'a', mapa: ['0S 0 0 0 0 0 0'], d: 1, sol: '=2#(F)+#(F)', tipo: 'predice', usa: '', di: 'El valor de pasos cambia a la mitad. ¿Dónde termino?', tip: 'Primero avanzo 2. Después pasos vale 3 y avanzo 3 más.' },
      { id: '1', mapa: ['0S 0 0 0c', '. . . 0', '. . . 0', '. . . 0G'], d: 1, sol: '=3#(F)R#(F)', max: 6, usa: 'FLRAV', di: 'Los dos lados miden igual. Usa pasos dos veces.', tip: 'pasos = 3, repite pasos Avanza, gira a la derecha y repite pasos Avanza otra vez.' },
      { id: 'b', mapa: ['. . 0G', '. . 0', '0S 0c 0'], d: 1, sol: '=2#(F)L#(F)', base: '!=4#(F)_#(F)', tipo: 'completa', usa: 'FLR', di: 'La variable tiene un valor equivocado y falta una línea.', tip: 'Los dos lados miden 2. En la esquina se gira a la izquierda.' },
      { id: 'd', mapa: ['0S 0 0c 0 0', '. . . . 0', '. . . . 0', '. . . . 0G'], d: 1, sol: '=4#(F)R-#(F)', max: 7, usa: 'FLRAMDV', di: 'Un lado mide 4 y el otro 3. Cambia pasos.', tip: 'pasos = 4, repite pasos avanzar, derecha, pasos - 1 y repite pasos avanzar.' },
      { id: 'e', mapa: ['0S 0 0 0c', '. . . 0', '. . . 0', '0G 0 0 0'], d: 1, sol: '=33(#(F)R)', max: 6, usa: 'FLRNAV', di: 'Tres lados iguales: un bucle dentro de otro bucle.', tip: 'pasos = 3. Repite 3 veces: repite pasos avanzar y derecha.' },
      { id: 'f', mapa: ['0S 0 0', '0 0 0', '0 0 0'], d: 1, sol: '=12(#(F)R+)', tipo: 'predice', usa: '', di: 'La variable crece en cada vuelta. ¿Dónde termino?', tip: 'En la primera vuelta avanzo 1. En la segunda, 2.' },
      { id: 'c', mapa: ['0G 0 0 0', '. . . 0c', '. . 0S 0'], d: 1, sol: '=13(#(F)L+)', base: '=13(+L#(F))', tipo: 'ordena', usa: '', di: '¿Pasos crece antes o después de avanzar? Ordena.', tip: 'Primero repite avanzar, luego gira y al final suma 1 a pasos.' },
      { id: '2', mapa: ['. . 0S 0', '. . . 0c', '0G 0 0 0'], d: 1, sol: '=1 3(#(F)R+)', max: 7, usa: 'FLRNAMV', di: 'Los lados miden 1, 2 y 3. ¡Haz crecer pasos!', tip: 'pasos = 1. Repite 3 veces: repite pasos Avanza, derecha y pasos + 1.' },
      { id: '3', mapa: ['0G . . .', '0 . . .', '0 . 0S 0', '0 . . 0c', '0c 0 0 0'], d: 1, sol: '=1 4(#(F)R+)', max: 7, usa: 'FLRNAMV', di: 'Una espiral que crece. Mira cómo cambia el valor de pasos.', tip: 'Es como el nivel anterior, pero con cuatro lados.' },
      { id: '4', mapa: ['0S 0 0 0c 0', '. . . . 0', '. . 0G . 0', '. . 0 0c 0'], d: 1, sol: '=4 4(#(F)R-)', mal: '=4 4(#(F)R+)', max: 7, usa: 'FLRNAMDV', di: '¡Hay un error! Los lados se hacen más cortos.', tip: 'Los lados miden 4, 3, 2 y 1. Cambia pasos + 1 por pasos - 1.' },
      { id: '5', mapa: ['. . 0S 1', '. . . 2c', '0G 1 2c 3'], d: 1, sol: '=1 3(#(J)R+)', max: 6, usa: 'FLRJNAMV', di: '¡Gran final! Usa variable, bucle y saltos.', tip: 'Es la espiral que crece, pero con Salta en lugar de Avanza.' },
    ] },
  { nombre: 'La ciudad', idea: 'Sensores y si no', fondo: '#c8505f', oscuro: '#8a2c3a', piso: ['#eef1f6', '#d3dae6'], lado: '#8d97aa',
    niveles: [
      { id: '0', mapa: ['0S 0 0c 0x', '. . 0 .', '. . 0G .'], d: 1, mas: [{ mapa: ['0S 0 0 0c 0x', '. . . 0 .', '. . . 0 .', '. . . 0G .'], d: 1 }], sol: '*(Fo?(R))', max: 6, usa: 'FLRUo', di: '¡Un código para dos tableros! Si hay obstáculo, gira.', tip: 'Dentro de mientras: avanzar y si obstáculo, con derecha adentro.' },
      { id: 'a', mapa: ['0S 0 0x', '0 0 0', '0 0 0'], d: 1, sol: '4(o?(R)X(F))', tipo: 'predice', usa: '', di: 'Si hay obstáculo, giro. Si no, avanzo. ¿Dónde termino?', tip: 'En cada vuelta hago una sola cosa: girar si hay obstáculo, o avanzar si no hay.' },
      { id: '1', mapa: ['0S 0 0 0x', '. . 0c .', '. . 0G .'], d: 1, mas: [{ mapa: ['0G 0c 0 0S 0x', '. . . 0x .'], d: 1 }], sol: '*(o?(R)X(F))', max: 7, usa: 'FLRUXo', di: 'Si hay obstáculo, gira. Si no, avanza.', tip: 'Dentro de mientras: si obstáculo, derecha. Si no, avanzar.' },
      { id: 'b', mapa: ['. . 0G .', '. . 0c .', '0S 0 0 0x'], d: 1, mas: [{ mapa: ['. . 0x .', '0G 0 0c .', '. 0S 0 0x'], d: 1 }], sol: '*(o?(L)X(F))', base: '*(o?(_)X(_))', tipo: 'completa', usa: 'FLRJ', di: '¿Qué hago si hay obstáculo? ¿Y si no?', tip: 'En los dos tableros el camino dobla a la izquierda cuando aparece un obstáculo.' },
      { id: '2', mapa: ['0S 0 0', '. . 0c', '0G 0 0'], d: 1, mas: [{ mapa: ['0S 0 0 0c', '. . . 0', '. . . 0G'], d: 1 }], sol: '*(p?(F)X(R))', max: 7, usa: 'FLRUXp', di: 'Si está libre, avanza. Si no, gira.', tip: 'Si libre, avanzar. Si no, derecha. Todo dentro de mientras.' },
      { id: 'c', mapa: ['0G 0 0c', '. . 0', '0S 0 0'], d: 1, mas: [{ mapa: ['. 0G', '. 0c', '. 0', '0S 0'], d: 1 }], sol: '*(p?(F)X(L))', base: '*(p?(L)X(F))', tipo: 'ordena', usa: '', di: 'Gira cuando debería avanzar. Ordena las líneas.', tip: 'Si está libre hay que avanzar. Si no, girar a la izquierda.' },
      { id: '3', mapa: ['0S 0 0c .', '. . 0 .', '. . 0 0G'], d: 1, mas: [{ mapa: ['. . 0 0G', '. . 0 .', '0S 0 0c .'], d: 1 }], sol: '*(p?(F)X(i?(L)X(R)))', max: 9, usa: 'FLRUXpi', di: 'Dobla a los dos lados. ¡Mira antes de girar!', tip: 'Si libre, avanzar. Si no: si libre izquierda, izquierda; y si no, derecha.' },
      { id: '4', mapa: ['0G . .', '0 0 0c', '. . 0', '. 0S 0'], d: 1, mas: [{ mapa: ['0S 0 .', '. 0c .', '. 0 0', '. . 0G'], d: 1 }], sol: '*(p?(F)X(d?(R)X(L)))', mal: '*(p?(F)X(d?(L)X(R)))', max: 9, usa: 'FLRUXpd', di: 'Gira para el lado equivocado. ¡Arréglalo!', tip: 'Los dos giros están cambiados: si libre derecha, hay que girar a la derecha.' },
      { id: '5', mapa: ['0S 0x 0 0c', '. . . 0', '. . . 0G'], d: 1, mas: [{ mapa: ['0S 0 0x 0', '. . . 0x', '0G 0c 0 0'], d: 1 }], sol: '*(o?(J)p?(F)X(R))', max: 10, usa: 'FLRJUXop', di: 'Obstáculo, libre o esquina: ¿qué hago en cada caso?', tip: 'Si obstáculo, saltar. Después: si libre, avanzar, y si no, derecha.' },
      { id: 'e', mapa: ['. 0 0c 0G', '. 0 . .', '0S 0 0 0'], d: 1, mas: [{ mapa: ['0G 0c 0 .', '. . 0 0', '0S 0 0 .'], d: 1 }], sol: '*(i?(L)p?(F)X(R))', base: '*(i?(_)p?(_)X(_))', tipo: 'completa', usa: 'FLR', di: '¡Laberinto! Sigue siempre la pared izquierda.', tip: 'Si la izquierda está libre, gira a la izquierda. Luego, si libre, avanza; si no, derecha.' },
      { id: '6', mapa: ['0S 0 0 0', '. 0 . .', '. 0 0c 0G'], d: 1, mas: [{ mapa: ['. 0G . .', '. 0 0 0', '. . . 0', '0S 0 0 0c'], d: 1 }, { mapa: ['0G 0 0', '. . 0', '0S 0 0', '. 0c .'], d: 1 }], sol: '*(d?(R)p?(F)X(L))', max: 10, usa: 'FLRUXpd', di: '¡Tres laberintos! Ahora sigue la pared derecha.', tip: 'Es la regla del nivel anterior al revés: primero pregunta si la derecha está libre.' },
      { id: '7', mapa: ['0S 0x 0 0', '. . 0 .', '. . 0c 0G'], d: 1, mas: [{ mapa: ['. . 0G', '. . 0x', '0S 0 0c'], d: 1 }, { mapa: ['0S 0 0x 0', '. . . 0', '0G 0x 0c 0'], d: 1 }], sol: '*(o?(J)d?(R)p?(F)X(L))', max: 12, usa: 'FLRJUXopd', di: '¡Gran reto! Laberintos con obstáculos.', tip: 'Usa la regla de la pared derecha y agrega al principio: si obstáculo, saltar.' },
    ] },
];

// Lección animada de cada mundo: d = una frase corta, ej = programa que se ve correr en ese mapa.
// malo = versión con error que se muestra antes de la correcta.
const LECCIONES = [
  { t: 'Órdenes', d: 'El código son órdenes. Las hago una por una, en orden.', mapa: ['0S 0 0', '. . 0G'], ej: 'FFRF' },
  { t: 'Arreglar errores', d: 'Si algo falla, busca la línea roja y arréglala.', mapa: ['0S 0 0x 0 0G'], ej: 'FJF', malo: 'FFF' },
  { t: 'Repetir', d: 'Un bucle repite lo que tiene adentro.', mapa: ['0S 0 0 0 0G'], ej: '4(F)' },
  { t: 'Trucos', d: 'Un truco guarda varios pasos con un solo nombre.', mapa: ['0S 0 0x 0', '. . . 0', '. . . 0x', '. . . 0G'], ej: 'TRT', fn: 'FJ' },
  { t: 'Decidir', d: 'Con si, hago lo de adentro solo cuando es verdad.', mapa: ['0S 0 0b', '. . 0', '. . 0G'], ej: '*(Fb?(R))' },
  { t: 'Variables', d: 'Una variable guarda un número para usarlo después.', mapa: ['0S 0 0', '. . 0', '. . 0G'], ej: '=2#(F)R#(F)' },
  { t: 'Si no', d: 'Si está libre, avanzo. Si no, giro.', mapa: ['0S 0 0', '. . 0', '. . 0G'], ej: '*(p?(F)X(R))' },
];

// Repaso de cada mundo: 3 retos sin pistas ni solución. No dan estrellas; miden qué idea se entendió.
// tema = número del mundo donde se enseñó la idea que pide el reto (mezclan lo nuevo con lo de antes).
const REPASOS = [
  [
    { tema: 0, mapa: ['0S 0 0 0', '0 0 0 0', '0 0 0 0'], d: 1, sol: 'FRFFLF', tipo: 'predice', usa: '', di: 'Lee el código con calma. ¿Dónde termino?' },
    { tema: 0, mapa: ['. 0 0G', '. 0 .', '0S 0 .'], d: 1, sol: 'FLFFRF', base: 'LFFFRF', tipo: 'ordena', usa: '', di: 'Una línea está fuera de lugar. ¡Ordénalas!' },
    { tema: 0, mapa: ['0S . .', '0 0 0', '. . 0G'], d: 2, sol: 'FLFFRF', max: 8, usa: 'FLR', di: '¡Cuidado! Empiezo mirando hacia abajo.' },
  ],
  [
    { tema: 0, mapa: ['0S 0x 0 0', '0 0 0 0x', '0 0 0 0'], d: 1, sol: 'JFRJ', tipo: 'predice', usa: '', di: 'Hay dos saltos en este código. ¿Dónde termino?' },
    { tema: 1, mapa: ['0S 0 1', '. . 1', '. . 0G'], d: 1, sol: 'FJRFJ', mal: 'FJRFF', max: 7, usa: 'FLRJ', di: 'Este código falla casi al final. Arréglalo.' },
    { tema: 1, mapa: ['0S 0x 0 .', '. . 0 .', '. . 0x .', '. . 0 0G'], d: 1, sol: 'JRFJLF', mal: 'JRFFRF', max: 8, usa: 'FLRJ', di: 'Aquí hay dos errores. ¡Encuéntralos!' },
  ],
  [
    { tema: 2, mapa: ['0 0 0 0 0', '0 0 0 0 0', '0 0 0 0 0', '0S 0 0 0 0'], d: 1, sol: '2(FF)L2(F)', tipo: 'predice', usa: '', di: 'Cuenta bien cada bucle. ¿Dónde termino?' },
    { tema: 2, mapa: ['. . . . 0G', '. . . . 0', '. . 0 0 0', '. . 0 . .', '0S 0 0 . .'], d: 1, sol: '2(FFLFFR)', max: 8, usa: 'FLRN', di: '¿Qué parte del camino se repite?' },
    { tema: 1, mapa: ['0S 0 0 0', '. . . 0x', '. . . 0', '. . . 0G'], d: 1, sol: '3(F)RJF', mal: '2(F)LJF', max: 6, usa: 'FLRJN', di: 'Hay dos errores: revisa también el número.' },
  ],
  [
    { tema: 3, mapa: ['0 0 0 0', '0 0 0 0', '0 0 0 0', '0S 0 0 0'], d: 1, sol: 'TTF', fn: 'FFL', tipo: 'predice', usa: '', di: 'El truco gira al final. ¿Dónde termino?' },
    { tema: 3, mapa: ['. . . 3G', '. . 2 2', '. 1 1 .', '0S 0 . .'], d: 1, sol: 'TTT', fn: 'FLJR', max: 8, usa: 'FLRJT', di: 'Inventa un truco que suba un piso.' },
    { tema: 2, mapa: ['. 0G 0', '. . 0', '0S 0 0'], d: 1, sol: '2(TL)F', fn: 'FF', base: '!3(T_)F', tipo: 'completa', usa: 'LRJ', di: 'Falta una línea y el número está mal.' },
  ],
  [
    { tema: 4, mapa: ['0 0 0r 0', '0 0 0 0', '0S 0 0r 0'], d: 1, sol: '5(Fr?(L))', tipo: 'predice', usa: '', di: 'Giro solo en el rojo. ¿Dónde termino?' },
    { tema: 4, mapa: ['0G 0 0x 0y 0b', '. . . . 0', '. . . . 0x', '. . . . 0y', '0S 0y 0x 0 0b'], d: 1, sol: '*(Fb?(L)y?(J))', max: 8, usa: 'FLRJUby', di: 'Dos señales. ¿Qué hago en cada una?' },
    { tema: 3, mapa: ['. . 0G', '. 0r 0b', '0S 0b .'], d: 1, sol: '*(FT)', fn: 'b?(L)r?(R)', base: '*(FT)', baseFn: 'b?(_)r?(_)', tipo: 'completa', usa: 'LRJ', di: 'El truco decide para dónde girar. Complétalo.' },
  ],
  [
    { tema: 5, mapa: ['0S 0 0 0 0', '0 0 0 0 0', '0 0 0 0 0', '0 0 0 0 0'], d: 1, sol: '=3#(F)R-#(F)', tipo: 'predice', usa: '', di: 'Fíjate cuánto vale pasos. ¿Dónde termino?' },
    { tema: 5, mapa: ['0G 0 0 0 0', '. . . . 0', '. . . . 0', '. . 0S 0 0'], d: 1, sol: '=2 3(#(F)L+)', max: 8, usa: 'FLRNAMV', di: 'Los lados crecen, pero no empiezan en 1.' },
    { tema: 4, mapa: ['0S 0 0b . .', '. . 0 . .', '. . 0r 0 0b', '. . . . 0', '. . . . 0G'], d: 1, sol: '=2*(#(F)b?(R)r?(L))', base: '!=3*(#(F)b?(_)r?(_))', tipo: 'completa', usa: 'LRJ', di: 'Arregla el valor y completa las señales.' },
  ],
  [
    { tema: 6, mapa: ['0 0 0', '0 0 0x', '0S 0 0'], d: 1, sol: '5(p?(F)X(L))', tipo: 'predice', usa: '', di: 'En cada vuelta avanzo o giro. ¿Dónde termino?' },
    { tema: 6, mapa: ['. . 0G', '. . 0', '. . 0x', '0S 0 0'], d: 1, mas: [{ mapa: ['0G 0x 0 0', '. . . 0', '. . . 0', '. 0S 0x 0'], d: 1 }], sol: '*(o?(J)p?(F)X(L))', max: 8, usa: 'FLRJUXop', di: 'Un código para los dos tableros. ¡Tú puedes!' },
    { tema: 4, mapa: ['. . . . 0G', '0S 0 0x 0 0b'], d: 1, mas: [{ mapa: ['0G 0 0x 0 0b', '. . . . 0', '. . . . 0S'], d: 0 }], sol: '*(Fb?(L)X(o?(J)))', base: '*(Fb?(J)X(o?(L)))', tipo: 'ordena', usa: '', di: 'Las órdenes están cambiadas de lugar. Ordénalas.' },
  ],
];
