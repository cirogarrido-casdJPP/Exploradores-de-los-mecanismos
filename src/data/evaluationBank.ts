import { MechanismId, QuizQuestion } from '../types/app';

export const EVALUATION_BANK: QuizQuestion[] = [
  // Módulo 1: Introducción
  {
    id: 'ev-1',
    moduleId: 'introduccion',
    prompt: '¿Qué es un mecanismo dentro de una máquina?',
    options: [
      'La pintura exterior que protege la máquina',
      'El conjunto de piezas que transmite y transforma fuerzas y movimientos',
      'Un cable únicamente para conectar a internet',
      'Una caja vacía sin partes móviles',
    ],
    correctIndex: 1,
    explanation: 'Los mecanismos son los elementos internos que transmiten y transforman fuerzas y movimientos.',
  },
  {
    id: 'ev-2',
    moduleId: 'introduccion',
    prompt: '¿Cuál de estas opciones es una máquina compuesta?',
    options: ['Una rampa de madera', 'Una bicicleta', 'Un clavo', 'Una barra simple'],
    correctIndex: 1,
    explanation: 'La bicicleta combina palancas, ruedas, ejes, piñones y cadena; por eso es una máquina compuesta.',
  },
  {
    id: 'ev-3',
    moduleId: 'introduccion',
    prompt: '¿Para qué inventó el ser humano las máquinas simples y los mecanismos?',
    options: [
      'Para realizar trabajos con menor esfuerzo, mayor velocidad o mayor precisión',
      'Para hacer que los objetos pesen el triple',
      'Para eliminar toda forma de movimiento',
      'Para reemplazar el oxígeno',
    ],
    correctIndex: 0,
    explanation: 'Las máquinas facilitan el trabajo humano multiplicando fuerzas, cambiando direcciones o regulando velocidades.',
  },
  {
    id: 'ev-4',
    moduleId: 'introduccion',
    prompt: '¿Cuál combinación describe correctamente unas tijeras escolares?',
    options: [
      'Solo un tornillo sin filo',
      'Dos palancas unidas por un eje con hojas en forma de cuña',
      'Un polipasto doble',
      'Un engranaje cónico',
    ],
    correctIndex: 1,
    explanation: 'Las tijeras integran palancas de primer género con filos en cuña unidos por un tornillo/eje.',
  },

  // Módulo 2: Palancas
  {
    id: 'ev-5',
    moduleId: 'palancas',
    prompt: '¿Cuáles son los tres elementos fundamentales de toda palanca?',
    options: [
      'Garganta, cuerda y roldana',
      'Punto de apoyo (fulcro), potencia y resistencia',
      'Rosca, paso y cabeza',
      'Diente, piñón y cadena',
    ],
    correctIndex: 1,
    explanation: 'Toda palanca opera con un punto de apoyo (fulcro), una potencia aplicada y una resistencia a vencer.',
  },
  {
    id: 'ev-6',
    moduleId: 'palancas',
    prompt: 'En una palanca de primer género (como un balancín), ¿qué elemento queda en el centro?',
    options: ['La resistencia', 'La potencia', 'El punto de apoyo', 'La polea'],
    correctIndex: 2,
    explanation: 'En el primer género, el punto de apoyo o fulcro está entre la potencia y la resistencia.',
  },
  {
    id: 'ev-7',
    moduleId: 'palancas',
    prompt: '¿Qué ejemplo corresponde a una palanca de segundo género?',
    options: ['Carretilla y abrebotellas', 'Pinzas de depilar', 'Caña de pescar', 'Escoba'],
    correctIndex: 0,
    explanation: 'En la carretilla y el abrebotellas, la resistencia se ubica entre el fulcro y la potencia.',
  },
  {
    id: 'ev-8',
    moduleId: 'palancas',
    prompt: 'Si quieres levantar una piedra muy pesada usando una barra, ¿dónde debes poner el punto de apoyo?',
    options: [
      'Lo más cerca posible de la piedra (brazo de resistencia corto)',
      'Lo más cerca posible de tus manos',
      'Afuera de la barra',
      'No importa la posición',
    ],
    correctIndex: 0,
    explanation: 'Al acercar el fulcro a la resistencia, el brazo de potencia es largo y multiplica tu fuerza.',
  },

  // Módulo 3: Poleas
  {
    id: 'ev-9',
    moduleId: 'poleas',
    prompt: '¿Qué función cumple principalmente una polea fija simple?',
    options: [
      'Cambiar la dirección de la fuerza para jalar hacia abajo con comodidad',
      'Dividir el peso a la cuarta parte',
      'Aumentar el peso del objeto',
      'Convertir giro en movimiento en zigzag',
    ],
    correctIndex: 0,
    explanation: 'La polea fija tiene ventaja mecánica 1, pero facilita jalar hacia abajo en lugar de levantar hacia arriba.',
  },
  {
    id: 'ev-10',
    moduleId: 'poleas',
    prompt: '¿Cuánto esfuerzo necesitas para sostener una carga de 100 kg usando una polea móvil (2 tramos de cuerda)?',
    options: ['200 kg', '100 kg', '50 kg', '10 kg'],
    correctIndex: 2,
    explanation: 'Una polea móvil reparte el peso entre dos tramos de cuerda, reduciendo el esfuerzo a la mitad (50 kg).',
  },
  {
    id: 'ev-11',
    moduleId: 'poleas',
    prompt: '¿Cómo se llama el sistema que combina poleas fijas y móviles para obtener gran ventaja mecánica?',
    options: ['Polipasto', 'Fulcro', 'Cincel', 'Torno simple'],
    correctIndex: 0,
    explanation: 'El polipasto combina poleas fijas y móviles conectadas por un cable para multiplicar la fuerza de izaje.',
  },
  {
    id: 'ev-12',
    moduleId: 'poleas',
    prompt: '¿Cómo se llama la rueda acanalada que gira dentro de una polea?',
    options: ['Roldana', 'Filete', 'Fulcro', 'Biela'],
    correctIndex: 0,
    explanation: 'La rueda acanalada se denomina roldana y su surco recibe el nombre de garganta.',
  },

  // Módulo 4: Plano inclinado
  {
    id: 'ev-13',
    moduleId: 'plano-inclinado',
    prompt: '¿Qué ventaja ofrece un plano inclinado respecto a levantar una carga verticalmente?',
    options: [
      'Requiere menos fuerza al repartir el ascenso a lo largo de mayor distancia',
      'Hace el recorrido más corto y más difícil',
      'Aumenta la masa de la carga',
      'Solo funciona con líquidos',
    ],
    correctIndex: 0,
    explanation: 'El plano inclinado reduce la fuerza necesaria aumentando la distancia de desplazamiento.',
  },
  {
    id: 'ev-14',
    moduleId: 'plano-inclinado',
    prompt: 'Para subir una silla de ruedas a una acera de 30 cm de altura con el mínimo esfuerzo, la rampa debe ser:',
    options: [
      'Corta y muy empinada',
      'Larga y de pendiente suave',
      'Totalmente vertical',
      'De forma esférica',
    ],
    correctIndex: 1,
    explanation: 'A mayor longitud para la misma altura, menor es el ángulo de inclinación y menor el esfuerzo.',
  },
  {
    id: 'ev-15',
    moduleId: 'plano-inclinado',
    prompt: 'Si una rampa tiene 6 metros de longitud y 2 metros de altura, su ventaja mecánica ideal es:',
    options: ['3 (6 / 2)', '12 (6 × 2)', '4 (6 - 2)', '0.33'],
    correctIndex: 0,
    explanation: 'La ventaja mecánica ideal del plano inclinado es Longitud / Altura = 6 / 2 = 3.',
  },
  {
    id: 'ev-16',
    moduleId: 'plano-inclinado',
    prompt: '¿Cuál de las siguientes estructuras cotidianas aplica el principio del plano inclinado?',
    options: ['Las carreteras en zigzag de montaña', 'Una aguja de coser', 'Una polea fija', 'Un engranaje'],
    correctIndex: 0,
    explanation: 'Las carreteras de montaña serpentean para alargar el trayecto y reducir la inclinación.',
  },

  // Módulo 5: Cuña
  {
    id: 'ev-17',
    moduleId: 'cuna',
    prompt: '¿Qué máquina simple puede entenderse como dos planos inclinados unidos espalda con espalda?',
    options: ['La cuña', 'La polea fija', 'El eje', 'El engranaje recto'],
    correctIndex: 0,
    explanation: 'La cuña une dos planos inclinados formando un filo capaz de penetrar y separar materiales.',
  },
  {
    id: 'ev-18',
    moduleId: 'cuna',
    prompt: '¿Cómo transforma la fuerza una cuña (como un hacha) al golpear un tronco?',
    options: [
      'Convierte una fuerza hacia abajo en dos fuerzas hacia los lados que separan la madera',
      'Convierte un giro en corriente eléctrica',
      'Devuelve la fuerza únicamente hacia arriba',
      'Anula cualquier movimiento lateral',
    ],
    correctIndex: 0,
    explanation: 'Las caras inclinadas de la cuña redirigen la fuerza vertical en potentes fuerzas laterales.',
  },
  {
    id: 'ev-19',
    moduleId: 'cuna',
    prompt: '¿Cuál de estos objetos NO funciona principalmente como una cuña?',
    options: ['Un cuchillo', 'Un cincel', 'Un clavo', 'Un volante de carro'],
    correctIndex: 3,
    explanation: 'El volante es un mecanismo de rueda y eje; el cuchillo, el cincel y el clavo actúan como cuñas.',
  },
  {
    id: 'ev-20',
    moduleId: 'cuna',
    prompt: 'Una cuña con un ángulo más agudo (filo más fino y largo) logra:',
    options: [
      'Penetrar o cortar con menos fuerza aplicada',
      'Requerir mucha más fuerza',
      'No poder entrar en ningún material',
      'Convertirse en polea',
    ],
    correctIndex: 0,
    explanation: 'Un ángulo más agudo concentra la presión y ofrece mayor ventaja mecánica de corte.',
  },

  // Módulo 6: Tornillo
  {
    id: 'ev-21',
    moduleId: 'tornillo',
    prompt: '¿Qué relación geométrica existe entre el tornillo y el plano inclinado?',
    options: [
      'La rosca del tornillo es un plano inclinado enrollado en espiral sobre un cilindro',
      'No tienen ninguna relación',
      'El plano inclinado es un tornillo aplastado sin ángulo',
      'Ambos giran por imanes',
    ],
    correctIndex: 0,
    explanation: 'Si desenrollaras la hélice de una rosca obtendrías un plano inclinado largo.',
  },
  {
    id: 'ev-22',
    moduleId: 'tornillo',
    prompt: '¿Qué transformación de movimiento realiza un tornillo?',
    options: [
      'De movimiento giratorio a desplazamiento lineal',
      'De línea recta a zigzag',
      'De vibración sonora a luz',
      'De movimiento pendular a térmico',
    ],
    correctIndex: 0,
    explanation: 'Al girar el tornillo o su tuerca, el giro continuo produce un avance en línea recta.',
  },
  {
    id: 'ev-23',
    moduleId: 'tornillo',
    prompt: 'Si un tornillo tiene un paso de rosca de 3 mm, ¿cuánto avanza tras dar 4 vueltas completas?',
    options: ['12 mm', '3 mm', '7 mm', '0.75 mm'],
    correctIndex: 0,
    explanation: 'Avance total = número de vueltas × paso de rosca = 4 × 3 mm = 12 mm.',
  },
  {
    id: 'ev-24',
    moduleId: 'tornillo',
    prompt: '¿En cuál aplicación cotidiana aprovechamos la gran fuerza de elevación de un tornillo?',
    options: ['Gato mecánico de automóvil y prensa de banco', 'Balancín de parque', 'Tobogán infantil', 'Tijeras'],
    correctIndex: 0,
    explanation: 'Los gatos de tornillo y las prensas usan roscas para multiplicar enormemente la fuerza manual.',
  },

  // Módulo 7: Ruedas y Ejes
  {
    id: 'ev-25',
    moduleId: 'ruedas-ejes',
    prompt: '¿Cómo se calcula la ventaja mecánica ideal cuando aplicamos fuerza en la rueda para mover el eje?',
    options: [
      'Radio de la rueda dividido entre el radio del eje',
      'Radio del eje multiplicado por el peso',
      'Suma de dos ruedas',
      'Altura dividida entre masa',
    ],
    correctIndex: 0,
    explanation: 'Ventaja Mecánica = Radio de la rueda / Radio del eje. A mayor diferencia de radios, más torque en el eje.',
  },
  {
    id: 'ev-26',
    moduleId: 'ruedas-ejes',
    prompt: '¿Por qué es más fácil girar una llave de agua con manija ancha que girar el vástago delgado con los dedos?',
    options: [
      'Porque la manija aumenta el radio donde aplicas fuerza, multiplicando el torque en el eje',
      'Porque la manija elimina la gravedad',
      'Porque el agua empuja hacia arriba',
      'Porque el metal cambia de color',
    ],
    correctIndex: 0,
    explanation: 'La manija actúa como rueda amplia que multiplica el efecto de giro sobre el eje interno.',
  },
  {
    id: 'ev-27',
    moduleId: 'ruedas-ejes',
    prompt: 'En un torno de pozo donde la manivela y el tambor están unidos rígidamente, cuando la manivela da 1 vuelta:',
    options: [
      'El tambor (eje) también da exactamente 1 vuelta',
      'El tambor da 10 vueltas',
      'El tambor no se mueve',
      'La manivela gira en sentido contrario al tambor',
    ],
    correctIndex: 0,
    explanation: 'Rueda y eje forman un solo cuerpo rígido y rotan el mismo ángulo simultáneamente.',
  },
  {
    id: 'ev-28',
    moduleId: 'ruedas-ejes',
    prompt: '¿Cuál objeto representa un sistema rueda y eje diseñado para multiplicar la fuerza de giro?',
    options: ['Un destornillador y un volante', 'Un cuchillo', 'Una rampa', 'Un clavo'],
    correctIndex: 0,
    explanation: 'El mango del destornillador y el aro del volante amplifican la fuerza ejercida sobre el eje.',
  },

  // Módulo 8: Engranajes y transmisión
  {
    id: 'ev-29',
    moduleId: 'engranajes',
    prompt: 'Si un engranaje de 20 dientes mueve a otro de 40 dientes a 100 RPM, ¿a qué velocidad gira el segundo?',
    options: ['50 RPM en sentido contrario', '200 RPM en el mismo sentido', '100 RPM en el mismo sentido', '25 RPM'],
    correctIndex: 0,
    explanation: 'N2 = N1 × (Z1 / Z2) = 100 × (20 / 40) = 50 RPM, y por contacto directo gira en sentido opuesto.',
  },
  {
    id: 'ev-30',
    moduleId: 'engranajes',
    prompt: '¿Qué tipo de engranajes permite conectar dos ejes que se cruzan a 90°?',
    options: ['Engranajes cónicos', 'Engranajes rectos planos', 'Poleas acanaladas', 'Tornillos de madera'],
    correctIndex: 0,
    explanation: 'Los engranajes cónicos cambian la orientación del eje de giro, típicamente a 90 grados.',
  },
  {
    id: 'ev-31',
    moduleId: 'engranajes',
    prompt: '¿Qué tienen en común la transmisión por cadena-piñón y la transmisión por correa abierta?',
    options: [
      'Conectan ejes separados y mantienen el mismo sentido de giro',
      'Solo pueden unir ejes pegados e invierten el giro',
      'No transmiten movimiento rotatorio',
      'Se usan únicamente en relojes de arena',
    ],
    correctIndex: 0,
    explanation: 'Tanto la cadena como la correa abierta enlazan ruedas distantes haciéndolas girar hacia el mismo lado.',
  },
  {
    id: 'ev-32',
    moduleId: 'engranajes',
    prompt: 'En un tren de 4 engranajes rectos conectados en fila (1 → 2 → 3 → 4), si el 1 gira en sentido horario, ¿cómo gira el 4?',
    options: [
      'En sentido antihorario',
      'En sentido horario',
      'No gira',
      'Alterna hacia ambos lados cada segundo',
    ],
    correctIndex: 0,
    explanation: 'Cada contacto invierte el sentido: 1 (horario) → 2 (antihorario) → 3 (horario) → 4 (antihorario).',
  },
];

export function buildRandomizedExam(count = 20): QuizQuestion[] {
  // Ensure balanced representation from all 8 modules, then fill randomly to `count`
  const byModule: Record<MechanismId, QuizQuestion[]> = {
    introduccion: [],
    palancas: [],
    poleas: [],
    'plano-inclinado': [],
    cuna: [],
    tornillo: [],
    'ruedas-ejes': [],
    engranajes: [],
  };

  for (const q of EVALUATION_BANK) {
    byModule[q.moduleId].push(q);
  }

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const selected: QuizQuestion[] = [];
  const remaining: QuizQuestion[] = [];

  (Object.keys(byModule) as MechanismId[]).forEach((modId) => {
    const shuffled = shuffle(byModule[modId]);
    // Take 2 guaranteed from each of the 8 modules (= 16), put rest in remaining
    selected.push(...shuffled.slice(0, 2));
    remaining.push(...shuffled.slice(2));
  });

  const extra = shuffle(remaining).slice(0, Math.max(0, count - selected.length));
  const combined = shuffle([...selected, ...extra]).slice(0, count);

  // Also shuffle options for each question while preserving correctIndex
  return combined.map((q) => {
    const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const shuffledOpts = shuffle(indexed);
    return {
      ...q,
      options: [
        shuffledOpts[0].text,
        shuffledOpts[1].text,
        shuffledOpts[2].text,
        shuffledOpts[3].text,
      ],
      correctIndex: shuffledOpts.findIndex((o) => o.isCorrect),
    };
  });
}
