import { MechanismId } from '../types/app';

export interface GuessMechanismItem {
  id: string;
  mechanism: MechanismId;
  clue: string;
  options: { id: MechanismId; label: string }[];
  explanation: string;
}

export interface MatchPairItem {
  id: string;
  concept: string;
  definition: string;
}

export interface WhatMechanismItem {
  id: string;
  machineName: string;
  description: string;
  visualMechanism: MechanismId;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BuildMachinePuzzle {
  id: string;
  missionTitle: string;
  problem: string;
  availableParts: { id: string; label: string }[];
  requiredParts: string[];
  explanation: string;
}

export interface TrueFalseItem {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export const GUESS_MECHANISM_ITEMS: GuessMechanismItem[] = [
  {
    id: 'gm-1',
    mechanism: 'palancas',
    clue: 'Tiene una barra rígida que gira sobre un punto de apoyo triangular llamado fulcro.',
    options: [
      { id: 'palancas', label: 'Palanca' },
      { id: 'poleas', label: 'Polea' },
      { id: 'tornillo', label: 'Tornillo' },
      { id: 'cuna', label: 'Cuña' },
    ],
    explanation: 'La barra apoyada sobre un fulcro para equilibrar o multiplicar fuerza es la palanca.',
  },
  {
    id: 'gm-2',
    mechanism: 'poleas',
    clue: 'Rueda con una garganta acanalada por donde pasa una cuerda para izar cargas.',
    options: [
      { id: 'engranajes', label: 'Engranaje' },
      { id: 'poleas', label: 'Polea' },
      { id: 'plano-inclinado', label: 'Plano inclinado' },
      { id: 'ruedas-ejes', label: 'Rueda y eje' },
    ],
    explanation: 'La polea guía cuerdas y, combinada en polipastos, reduce el esfuerzo al levantar objetos.',
  },
  {
    id: 'gm-3',
    mechanism: 'plano-inclinado',
    clue: 'Superficie recta inclinada respecto al suelo que permite subir cargas con menos fuerza.',
    options: [
      { id: 'cuna', label: 'Cuña' },
      { id: 'tornillo', label: 'Tornillo' },
      { id: 'plano-inclinado', label: 'Plano inclinado' },
      { id: 'palancas', label: 'Palanca' },
    ],
    explanation: 'Una rampa o plano inclinado alarga el recorrido para reducir la fuerza vertical necesaria.',
  },
  {
    id: 'gm-4',
    mechanism: 'cuna',
    clue: 'Pieza triangular afilada que transforma un empuje frontal en fuerzas que separan o cortan.',
    options: [
      { id: 'cuna', label: 'Cuña' },
      { id: 'poleas', label: 'Polea' },
      { id: 'ruedas-ejes', label: 'Rueda y eje' },
      { id: 'engranajes', label: 'Engranajes' },
    ],
    explanation: 'La cuña está formada por dos planos inclinados unidos, ideales para cortar o dividir materiales.',
  },
  {
    id: 'gm-5',
    mechanism: 'tornillo',
    clue: 'Cilindro con rosca helicoidal que transforma vueltas giratorias en avance recto.',
    options: [
      { id: 'engranajes', label: 'Engranajes' },
      { id: 'tornillo', label: 'Tornillo' },
      { id: 'palancas', label: 'Palanca' },
      { id: 'poleas', label: 'Polea' },
    ],
    explanation: 'La rosca del tornillo convierte rotación continua en desplazamiento lineal potente.',
  },
  {
    id: 'gm-6',
    mechanism: 'engranajes',
    clue: 'Ruedas dentadas que encajan entre sí para transmitir giro sin resbalar e invertir el sentido.',
    options: [
      { id: 'ruedas-ejes', label: 'Rueda y eje' },
      { id: 'poleas', label: 'Polea' },
      { id: 'engranajes', label: 'Engranajes' },
      { id: 'cuna', label: 'Cuña' },
    ],
    explanation: 'Los engranajes transmiten potencia con precisión mediante el encaje de sus dientes.',
  },
];

export const MATCH_PAIRS_DATA: MatchPairItem[] = [
  { id: 'mp-1', concept: 'Fulcro', definition: 'Punto de apoyo fijo sobre el cual gira una palanca' },
  { id: 'mp-2', concept: 'Polipasto', definition: 'Combinación de poleas fijas y móviles para multiplicar fuerza' },
  { id: 'mp-3', concept: 'Paso de rosca', definition: 'Distancia lineal que avanza un tornillo en una vuelta' },
  { id: 'mp-4', concept: 'Cuña', definition: 'Doble plano inclinado móvil que corta o separa materiales' },
  { id: 'mp-5', concept: 'Engranaje cónico', definition: 'Rueda dentada para transmitir giro entre ejes a 90°' },
  { id: 'mp-6', concept: 'Torno (Rueda y eje)', definition: 'Manivela amplia unida a un cilindro delgado para enrollar cable' },
];

export const WHAT_MECHANISM_ITEMS: WhatMechanismItem[] = [
  {
    id: 'wm-1',
    machineName: 'Carretilla de construcción',
    description: 'La rueda delantera apoya, la arena va en el centro y tus manos levantan los mangos.',
    visualMechanism: 'palancas',
    options: [
      'Palanca de segundo género',
      'Palanca de tercer género',
      'Polipasto de 4 poleas',
      'Tornillo sin fin',
    ],
    correctIndex: 0,
    explanation: 'La carretilla es una palanca de segundo género porque la carga (resistencia) está entre el fulcro y tus manos.',
  },
  {
    id: 'wm-2',
    machineName: 'Gato mecánico de tijera para carro',
    description: 'Al girar la manivela, una barra roscada central acerca los brazos y eleva el vehículo.',
    visualMechanism: 'tornillo',
    options: [
      'Tornillo de potencia (con rosca)',
      'Plano inclinado sin rosca',
      'Cuña de impacto',
      'Polea fija simple',
    ],
    correctIndex: 0,
    explanation: 'La barra roscada convierte el movimiento giratorio de la manivela en fuerza vertical capaz de levantar toneladas.',
  },
  {
    id: 'wm-3',
    machineName: 'Reloj mecánico de pared',
    description: 'Sus agujas avanzan a velocidades exactas gracias a varias ruedas dentadas conectadas.',
    visualMechanism: 'engranajes',
    options: [
      'Tren de engranajes rectos',
      'Rampas de acceso',
      'Cuñas de madera',
      'Palancas de tercer género',
    ],
    correctIndex: 0,
    explanation: 'Los relojes usan trenes de engranajes con diferentes números de dientes para controlar cada aguja.',
  },
  {
    id: 'wm-4',
    machineName: 'Hacha de leñador',
    description: 'Su cabeza metálica termina en un borde afilado en V que parte troncos al golpear.',
    visualMechanism: 'cuna',
    options: ['Cuña', 'Polea móvil', 'Torno', 'Cadena y piñón'],
    correctIndex: 0,
    explanation: 'El filo del hacha actúa como una cuña que desvía el golpe hacia los costados para separar la madera.',
  },
  {
    id: 'wm-5',
    machineName: 'Pozo de agua con manivela',
    description: 'Giras una manivela de radio amplio conectada a un cilindro donde se enrolla la cuerda del balde.',
    visualMechanism: 'ruedas-ejes',
    options: [
      'Mecanismo de rueda y eje (torno)',
      'Engranaje cónico',
      'Palanca de tercer género',
      'Cuña doble',
    ],
    correctIndex: 0,
    explanation: 'El torno aplica el principio de rueda y eje: el radio grande de la manivela multiplica la fuerza en el cilindro.',
  },
];

export const BUILD_MACHINE_PUZZLES: BuildMachinePuzzle[] = [
  {
    id: 'bm-1',
    missionTitle: 'Misión 1: Subir cajas pesadas al segundo piso del taller',
    problem: 'Debes elevar cajas de 80 kg hasta el balcón superior haciendo la mitad de esfuerzo y jalando desde el suelo.',
    availableParts: [
      { id: 'polea-fija', label: 'Polea fija superior' },
      { id: 'polea-movil', label: 'Polea móvil en la carga' },
      { id: 'cuerda', label: 'Cuerda resistente' },
      { id: 'cuna', label: 'Cuña de acero' },
      { id: 'tornillo', label: 'Tornillo de mesa' },
    ],
    requiredParts: ['polea-fija', 'polea-movil', 'cuerda'],
    explanation: '¡Polipasto armado! La polea móvil divide el esfuerzo a la mitad y la polea fija permite tirar cómodamente hacia abajo con la cuerda.',
  },
  {
    id: 'bm-2',
    missionTitle: 'Misión 2: Construir una bicicleta veloz',
    problem: 'Necesitas transmitir el giro de los pedales hasta la rueda trasera manteniendo el mismo sentido de rotación a distancia.',
    availableParts: [
      { id: 'plato', label: 'Plato dentado delantero' },
      { id: 'pinon', label: 'Piñón trasero' },
      { id: 'cadena', label: 'Cadena articulada' },
      { id: 'rampa', label: 'Rampa de madera' },
      { id: 'hacha', label: 'Cuña de corte' },
    ],
    requiredParts: ['plato', 'pinon', 'cadena'],
    explanation: '¡Transmisión lista! El sistema de plato, cadena y piñón conecta ejes distantes conservando el mismo sentido de giro.',
  },
  {
    id: 'bm-3',
    missionTitle: 'Misión 3: Subir un carro de herramientas a una camioneta',
    problem: 'El carro tiene ruedas y pesa 90 kg. No tienes grúa, pero puedes deslizarlo gradualmente desde la calle hasta el platón.',
    availableParts: [
      { id: 'rampa-larga', label: 'Tabla larga (Plano inclinado)' },
      { id: 'ruedas', label: 'Ruedas y ejes del carro' },
      { id: 'tijeras', label: 'Tijeras escolares' },
      { id: 'engranaje-conico', label: 'Engranaje cónico' },
    ],
    requiredParts: ['rampa-larga', 'ruedas'],
    explanation: '¡Solución eficiente! Combinando las ruedas (que reducen la fricción) con una rampa larga (plano inclinado) subes el carro con mínimo esfuerzo.',
  },
];

export const TRUE_FALSE_ARCADE: TrueFalseItem[] = [
  {
    id: 'tf-1',
    statement: 'Una polea fija reduce el peso real de la carga a la mitad.',
    isTrue: false,
    explanation: 'Falso: la polea fija solo cambia la dirección de la fuerza (ventaja mecánica = 1). La polea móvil es la que divide el esfuerzo.',
  },
  {
    id: 'tf-2',
    statement: 'Las pinzas de laboratorio son un ejemplo de palanca de tercer género.',
    isTrue: true,
    explanation: 'Verdadero: en las pinzas aplicas la potencia en el centro, entre el punto de apoyo trasero y la carga en la punta.',
  },
  {
    id: 'tf-3',
    statement: 'Dos engranajes rectos en contacto directo siempre giran en sentidos opuestos.',
    isTrue: true,
    explanation: 'Verdadero: si el motriz gira en sentido horario, sus dientes empujan al conducido en sentido antihorario.',
  },
  {
    id: 'tf-4',
    statement: 'Un tornillo es en realidad una polea conectada a una cuerda.',
    isTrue: false,
    explanation: 'Falso: la rosca de un tornillo equivale a un plano inclinado enrollado alrededor de un cilindro.',
  },
  {
    id: 'tf-5',
    statement: 'Cuanto más larga sea una rampa para alcanzar la misma altura, menor fuerza necesitas para subir.',
    isTrue: true,
    explanation: 'Verdadero: al aumentar la longitud se suaviza la pendiente y se distribuye el trabajo en más distancia.',
  },
  {
    id: 'tf-6',
    statement: 'En una transmisión por correa abierta o cadena, ambas ruedas giran en sentidos contrarios.',
    isTrue: false,
    explanation: 'Falso: las cadenas y correas abiertas mantienen exactamente el mismo sentido de giro en ambas ruedas.',
  },
  {
    id: 'tf-7',
    statement: 'La cuña transforma una fuerza de empuje o golpe en dos fuerzas laterales que separan el material.',
    isTrue: true,
    explanation: 'Verdadero: así funcionan los cuchillos, hachas, cinceles y clavos.',
  },
  {
    id: 'tf-8',
    statement: 'Si un engranaje grande mueve a un engranaje pequeño, el pequeño gira más rápido.',
    isTrue: true,
    explanation: 'Verdadero: por cada vuelta del engranaje grande, el pequeño debe dar varias vueltas para encajar todos sus dientes.',
  },
];
