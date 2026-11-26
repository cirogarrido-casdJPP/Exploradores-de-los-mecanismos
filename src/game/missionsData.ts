import {
  GameBadgeDefinition,
  MapId,
  MinigameId,
  MissionId,
  WorkshopPartId,
  ZoneId,
} from '../types/game';

export interface MissionQuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string];
  correctIndex: number;
  hint: string;
  wrongExplanation: string;
  correctExplanation: string;
}

export interface MissionDefinition {
  id: MissionId;
  number: number;
  title: string;
  topic: string;
  zoneId: ZoneId;
  mapId: MapId;
  locationLabel: string;
  npcName: string;
  npcRole: string;
  storyIntro: string;
  problemStatement: string;
  conceptTitle: string;
  conceptExplanation: string;
  conceptFormula: string;
  unlockRequirement?: MissionId[];
  unlockLabel?: string;
  rewardXp: number;
  rewardCoins: number;
  badgeId: string;
  quiz: MissionQuizQuestion[];
}

export const GAME_BADGES: GameBadgeDefinition[] = [
  {
    id: 'medalla-pozo-poleas',
    title: 'Maestro de las Poleas',
    description: 'Completaste la Misión 1 levantando el balde del pozo con polipasto.',
    kind: 'medalla',
  },
  {
    id: 'medalla-carretilla-palancas',
    title: 'Ingeniero de Palancas',
    description: 'Completaste la Misión 2 equilibrando la carretilla de segundo género.',
    kind: 'medalla',
  },
  {
    id: 'medalla-montana-rampa',
    title: 'Escalador del Plano Inclinado',
    description: 'Completaste la Misión 3 construyendo una rampa eficiente.',
    kind: 'medalla',
  },
  {
    id: 'medalla-bosque-cuna',
    title: 'Forjador de Cuñas',
    description: 'Completaste la Misión 4 partiendo el tronco con una cuña aguda.',
    kind: 'medalla',
  },
  {
    id: 'medalla-taller-tornillo',
    title: 'Maestro del Tornillo',
    description: 'Completaste la Misión 5 calibrando la prensa de tornillo.',
    kind: 'medalla',
  },
  {
    id: 'medalla-fabrica-engranajes',
    title: 'Sincronizador de Engranajes',
    description: 'Completaste la Misión 6 reactivando la transmisión de la fábrica.',
    kind: 'medalla',
  },
  {
    id: 'medalla-granja-ruedas',
    title: 'Arquitecto de Ruedas',
    description: 'Completaste la Misión 7 diseñando el carro de transporte.',
    kind: 'medalla',
  },
  {
    id: 'medalla-gran-invento',
    title: 'Gran Inventor CASD',
    description: 'Completaste la Misión 8 integrando una máquina compuesta.',
    kind: 'medalla',
  },
  {
    id: 'insignia-constructor-taller',
    title: 'Constructor de Máquinas',
    description: 'Construiste y probaste exitosamente una máquina en el Taller.',
    kind: 'insignia',
  },
  {
    id: 'insignia-mente-agil',
    title: 'Mente Ágil de Mecanismos',
    description: 'Superaste al menos 4 minijuegos educativos en Mechanic Valley.',
    kind: 'insignia',
  },
  {
    id: 'logro-explorador-activo',
    title: 'Explorador Destacado',
    description: 'Completaste 4 misiones educativas en Mechanic Valley.',
    kind: 'logro',
  },
  {
    id: 'logro-maestro-inventor',
    title: 'Arquitecto del Taller',
    description: 'Resolviste los 3 retos del Taller de Construcción.',
    kind: 'logro',
  },
  {
    id: 'logro-campeon-minijuegos',
    title: 'Campeón de Desafíos',
    description: 'Completaste los 7 minijuegos educativos del valle.',
    kind: 'logro',
  },
  {
    id: 'logro-heroe-mechanic-valley',
    title: 'Héroe de Mechanic Valley',
    description: 'Completaste las 8 misiones principales de Mechanic Valley.',
    kind: 'logro',
  },
];

export const MISSIONS_DATA: MissionDefinition[] = [
  {
    id: 'mision-1-pozo',
    number: 1,
    title: 'Misión 1: El pozo del pueblo',
    topic: 'Poleas',
    zoneId: 'plaza',
    mapId: 'pueblo',
    locationLabel: 'Plaza Central · Pozo de agua',
    npcName: 'Valeria',
    npcRole: 'La mecánica del pueblo',
    storyIntro:
      'El tanque comunitario de la Plaza Central necesita agua fresca, pero el balde lleno pesa 400 N (40 kg) y una persona solo puede halar cómodamente hasta 120 N.',
    problemStatement:
      'Selecciona el sistema de poleas adecuado para levantar el balde de 400 N sin superar el límite de 120 N de esfuerzo.',
    conceptTitle: 'Poleas simples y polipastos',
    conceptExplanation:
      'Una polea fija cambia la dirección de la fuerza, pero no la reduce. Al añadir poleas móviles (polipasto), el peso se reparte entre el número de tramos de cuerda que sostienen la carga.',
    conceptFormula: 'Fuerza = Peso ÷ Número de poleas o tramos que sostienen',
    rewardXp: 120,
    rewardCoins: 50,
    badgeId: 'medalla-pozo-poleas',
    quiz: [
      {
        id: 'm1-q1',
        prompt: 'Si usamos un polipasto con 4 tramos de cuerda para levantar 400 N, ¿qué fuerza aplicamos?',
        options: ['400 N', '100 N', '200 N'],
        correctIndex: 1,
        hint: 'Divide el peso total (400 N) entre los 4 tramos de cuerda.',
        wrongExplanation: 'Con 4 tramos de cuerda el peso se reparte en cuatro partes iguales.',
        correctExplanation: '¡Exacto! 400 N ÷ 4 = 100 N, reduciendo el esfuerzo a la cuarta parte.',
      },
      {
        id: 'm1-q2',
        prompt: '¿Qué ventaja ofrece una sola polea fija en el techo del pozo?',
        options: [
          'Divide el peso a la mitad',
          'Cambia el sentido de la fuerza para halar hacia abajo',
          'Aumenta la masa del balde',
        ],
        correctIndex: 1,
        hint: 'Recuerda que en una polea fija la cuerda pasa por un solo canal fijo.',
        wrongExplanation: 'Una polea fija tiene ventaja mecánica 1: no divide el peso, solo hace más cómodo halar.',
        correctExplanation: '¡Correcto! Permite aprovechar el peso del cuerpo halando hacia abajo.',
      },
    ],
  },
  {
    id: 'mision-2-carretilla',
    number: 2,
    title: 'Misión 2: La carretilla del granjero',
    topic: 'Palancas',
    zoneId: 'granja',
    mapId: 'pueblo',
    locationLabel: 'Granja Mecánica · Sendero de cultivo',
    npcName: 'Don Tomás',
    npcRole: 'El carpintero y apoyo de granja',
    storyIntro:
      'En la Granja Mecánica hay sacos pesados de maíz que transportar. Don Tomás preparó una carretilla de obra, pero necesitamos identificar sus partes correctamente.',
    problemStatement:
      'Ubica el punto de apoyo (fulcro), la resistencia y la potencia en la carretilla y comprueba cómo cambia la fuerza al acercar la carga a la rueda.',
    conceptTitle: 'Palanca de segundo género',
    conceptExplanation:
      'En una palanca de segundo género, la resistencia (carga) está siempre entre el punto de apoyo (rueda) y la potencia (tus manos en los mangos). Así el brazo de potencia siempre es mayor que el de resistencia.',
    conceptFormula: 'Potencia × Brazo de Potencia = Resistencia × Brazo de Resistencia',
    rewardXp: 120,
    rewardCoins: 50,
    badgeId: 'medalla-carretilla-palancas',
    quiz: [
      {
        id: 'm2-q1',
        prompt: 'En una carretilla, ¿qué elemento actúa como punto de apoyo?',
        options: ['Los mangos donde agarras', 'La rueda delantera', 'La carga dentro de la tolva'],
        correctIndex: 1,
        hint: 'Piensa sobre qué parte gira toda la carretilla cuando la levantas.',
        wrongExplanation: 'La carga es la resistencia y tus manos aplican la potencia.',
        correctExplanation: '¡Muy bien! La rueda delantera es el punto de apoyo fijo contra el suelo.',
      },
      {
        id: 'm2-q2',
        prompt: '¿Por qué la carretilla es una palanca de segundo género?',
        options: [
          'Porque la resistencia queda en el centro, entre apoyo y potencia',
          'Porque el apoyo está en el centro',
          'Porque no tiene brazo de fuerza',
        ],
        correctIndex: 0,
        hint: 'Orden de elementos en 2do género: Apoyo — Resistencia — Potencia.',
        wrongExplanation: 'Cuando el apoyo está en el centro (como en unas tijeras) es de primer género.',
        correctExplanation: '¡Correcto! Al estar la carga en medio, siempre multiplica nuestra fuerza.',
      },
    ],
  },
  {
    id: 'mision-3-montana',
    number: 3,
    title: 'Misión 3: El camino de la montaña',
    topic: 'Plano inclinado',
    zoneId: 'montana',
    mapId: 'pueblo',
    locationLabel: 'Montaña del Plano Inclinado',
    npcName: 'Ing. Sofía',
    npcRole: 'La ingeniera CASD',
    storyIntro:
      'Debemos subir una caja de herramientas de 300 N hasta la plataforma del mirador ubicada a 3 metros de altura sin exceder 100 N de fuerza.',
    problemStatement:
      'Construye una rampa con la longitud adecuada para reducir el esfuerzo por debajo de 100 N.',
    conceptTitle: 'El plano inclinado y su pendiente',
    conceptExplanation:
      'Una rampa permite elevar cargas pesadas aplicando menos fuerza a cambio de recorrer una mayor distancia horizontal. A menor inclinación (rampa más larga), menor esfuerzo.',
    conceptFormula: 'Fuerza = (Peso × Altura) ÷ Longitud de la rampa',
    unlockRequirement: ['mision-1-pozo'],
    unlockLabel: 'Completa la Misión 1 (El pozo del pueblo)',
    rewardXp: 130,
    rewardCoins: 60,
    badgeId: 'medalla-montana-rampa',
    quiz: [
      {
        id: 'm3-q1',
        prompt: 'Para subir 300 N a 3 m de altura aplicando máximo 75 N, ¿qué longitud mínima necesita la rampa?',
        options: ['4 metros', '12 metros', '6 metros'],
        correctIndex: 1,
        hint: 'Usa Longitud = (300 × 3) ÷ 75.',
        wrongExplanation: 'Con 6 m necesitarías (300 × 3) ÷ 6 = 150 N, que aún es demasiado esfuerzo.',
        correctExplanation: '¡Excelente cálculo! (300 × 3) ÷ 12 = 75 N.',
      },
      {
        id: 'm3-q2',
        prompt: 'Si haces la rampa más corta manteniendo la misma altura, ¿qué ocurre con el esfuerzo?',
        options: ['Aumenta porque la pendiente es más empinada', 'Disminuye a la mitad', 'Se vuelve cero'],
        correctIndex: 0,
        hint: 'Piensa si cuesta más subir una escalera muy inclinada o una rampa suave.',
        wrongExplanation: 'Al acortar la rampa sube el ángulo de inclinación y exige más fuerza.',
        correctExplanation: '¡Exacto! Mayor pendiente siempre implica mayor fuerza para subir.',
      },
    ],
  },
  {
    id: 'mision-4-cuna',
    number: 4,
    title: 'Misión 4: El bosque y la cuña',
    topic: 'Cuñas',
    zoneId: 'bosque',
    mapId: 'pueblo',
    locationLabel: 'Bosque de las Palancas · Tronco caído',
    npcName: 'Don Tomás',
    npcRole: 'El carpintero del valle',
    storyIntro:
      'Un tronco grueso bloquea el camino hacia la cabaña del bosque. Necesitamos dividirlo usando la física de las máquinas simples.',
    problemStatement:
      'Elige la herramienta con el ángulo de cuña adecuado para generar la mayor fuerza lateral y partir el tronco.',
    conceptTitle: 'La cuña: doble plano inclinado',
    conceptExplanation:
      'La cuña transforma una fuerza vertical aplicada en su base en dos fuerzas laterales muy potentes perpendiculares a sus caras inclinadas. Cuanto más afilada (menor ángulo), más multiplica la fuerza.',
    conceptFormula: 'Ventaja mecánica ≈ Largo de la cuña ÷ Ancho de la cabeza',
    unlockRequirement: ['mision-1-pozo'],
    unlockLabel: 'Completa la Misión 1 (El pozo del pueblo)',
    rewardXp: 120,
    rewardCoins: 50,
    badgeId: 'medalla-bosque-cuna',
    quiz: [
      {
        id: 'm4-q1',
        prompt: '¿Con qué máquina simple está directamente emparentada la cuña?',
        options: ['Con el plano inclinado', 'Con la polea móvil', 'Con el resorte'],
        correctIndex: 0,
        hint: 'Observa el perfil triangular de un hacha o un cincel.',
        wrongExplanation: 'Una cuña está formada por dos planos inclinados unidos por sus bases.',
        correctExplanation: '¡Correcto! Es un doble plano inclinado móvil que penetra materiales.',
      },
      {
        id: 'm4-q2',
        prompt: '¿Qué cuña separa la madera con menor fuerza de martillo?',
        options: ['Una cuña ancha y chata', 'Una cuña delgada y afilada', 'Un cilindro plano sin punta'],
        correctIndex: 1,
        hint: 'Relaciona el filo del hacha con la concentración de fuerza.',
        wrongExplanation: 'Una cuña muy ancha choca con demasiada resistencia frontal.',
        correctExplanation: '¡Así es! Menor espesor y ángulo más agudo generan mayor fuerza lateral.',
      },
    ],
  },
  {
    id: 'mision-5-tornillo',
    number: 5,
    title: 'Misión 5: El taller del carpintero',
    topic: 'Tornillos',
    zoneId: 'taller',
    mapId: 'taller',
    locationLabel: 'Taller de Inventores (Interior)',
    npcName: 'Don Aurelio',
    npcRole: 'El inventor del pueblo',
    storyIntro:
      'En el taller necesitamos sujetar con firmeza una viga metálica sobre el banco usando una prensa de tornillo de banco.',
    problemStatement:
      'Selecciona el paso de rosca adecuado y gira la manivela las vueltas necesarias para alcanzar 480 N de presión de sujeción.',
    conceptTitle: 'El tornillo: plano inclinado helicoidal',
    conceptExplanation:
      'Un tornillo es un plano inclinado enrollado alrededor de un eje. El paso de rosca es la distancia entre dos filetes consecutivos. Un paso fino requiere más vueltas, pero multiplica muchísimo la fuerza.',
    conceptFormula: 'Ventaja mecánica = Circunferencia de giro ÷ Paso de rosca',
    unlockRequirement: ['mision-2-carretilla'],
    unlockLabel: 'Completa la Misión 2 (La carretilla del granjero)',
    rewardXp: 130,
    rewardCoins: 60,
    badgeId: 'medalla-taller-tornillo',
    quiz: [
      {
        id: 'm5-q1',
        prompt: '¿Qué es un tornillo desde el punto de vista mecánico?',
        options: [
          'Un plano inclinado enrollado en espiral alrededor de un cilindro',
          'Una palanca de tercer género',
          'Un conjunto de dos poleas fijas',
        ],
        correctIndex: 0,
        hint: 'Imagina envolver un triángulo de papel alrededor de un lápiz.',
        wrongExplanation: 'La rosca helicoidal funciona exactamente igual que una rampa en espiral.',
        correctExplanation: '¡Exacto! Transforma movimiento circular en desplazamiento lineal con gran fuerza.',
      },
      {
        id: 'm5-q2',
        prompt: 'Si comparamos un tornillo de rosca fina con uno de rosca muy separada:',
        options: [
          'El de rosca fina da menos fuerza',
          'El de rosca fina multiplica más la fuerza pero necesita más vueltas',
          'Ambos generan exactamente la misma fuerza por vuelta',
        ],
        correctIndex: 1,
        hint: 'A menor paso de rosca, menor pendiente de la espiral.',
        wrongExplanation: 'Igual que una rampa larga, recorrer más vueltas con menor pendiente da mayor fuerza.',
        correctExplanation: '¡Correcto! Más vueltas permiten apretar o levantar cargas mucho mayores.',
      },
    ],
  },
  {
    id: 'mision-6-engranajes',
    number: 6,
    title: 'Misión 6: La fábrica detenida',
    topic: 'Engranajes',
    zoneId: 'fabrica',
    mapId: 'fabrica',
    locationLabel: 'Fábrica de Engranajes (Interior)',
    npcName: 'Valeria',
    npcRole: 'La mecánica del pueblo',
    storyIntro:
      'La línea principal de la fábrica se detuvo. El motor gira rápido pero necesita duplicar su torque (fuerza de giro) en el eje de salida.',
    problemStatement:
      'Configura los dientes del engranaje motriz y del conducido para lograr una reducción de velocidad de al menos 2:1.',
    conceptTitle: 'Transmisión por engranajes',
    conceptExplanation:
      'Dos engranajes acoplados giran en sentidos opuestos. Si el engranaje motriz es pequeño y mueve a uno más grande, la velocidad se reduce pero la fuerza (torque) se multiplica.',
    conceptFormula: 'Relación de transmisión = Dientes motriz ÷ Dientes conducida',
    unlockRequirement: ['mision-2-carretilla'],
    unlockLabel: 'Completa la Misión 2 (La carretilla del granjero)',
    rewardXp: 140,
    rewardCoins: 70,
    badgeId: 'medalla-fabrica-engranajes',
    quiz: [
      {
        id: 'm6-q1',
        prompt: 'Si un engranaje de 10 dientes mueve a uno de 30 dientes, ¿cuántas vueltas da el pequeño para que el grande dé 1 vuelta?',
        options: ['1 vuelta', '3 vueltas', '10 vueltas'],
        correctIndex: 1,
        hint: 'Divide 30 dientes entre 10 dientes.',
        wrongExplanation: 'Cada diente del grande engrana con uno del pequeño, así que necesita 30 dientes en total.',
        correctExplanation: '¡Muy bien! 30 ÷ 10 = 3 vueltas completas del pequeño por 1 del grande.',
      },
      {
        id: 'm6-q2',
        prompt: 'Cuando dos engranajes externos engranan directamente entre sí:',
        options: [
          'Giran siempre en el mismo sentido',
          'Giran en sentidos contrarios',
          'Uno se detiene automáticamente',
        ],
        correctIndex: 1,
        hint: 'Si el de la izquierda gira en sentido horario, hacia dónde empuja los dientes del derecho.',
        wrongExplanation: 'Los dientes al encontrarse empujan el borde contrario, invirtiendo el giro.',
        correctExplanation: '¡Correcto! Si uno gira a favor de las manecillas del reloj, el otro gira en contra.',
      },
    ],
  },
  {
    id: 'mision-7-ruedas',
    number: 7,
    title: 'Misión 7: El transporte de la granja',
    topic: 'Ruedas y ejes',
    zoneId: 'granja',
    mapId: 'granja',
    locationLabel: 'Granero de la Granja Mecánica',
    npcName: 'Mateo',
    npcRole: 'El minero y transportista',
    storyIntro:
      'Tenemos que mover cajas de 500 N desde el granero hasta la plaza, pero arrastrarlas directamente sobre la tierra requiere 350 N por la fricción.',
    problemStatement:
      'Ensambla el carro de transporte eligiendo la forma de rueda, posición del eje y lubricación adecuadas para bajar el esfuerzo por debajo de 80 N.',
    conceptTitle: 'Rueda, eje y reducción de fricción',
    conceptExplanation:
      'La rueda montada sobre un eje centrado sustituye la fricción por deslizamiento (muy alta) por fricción de rodadura (muy baja), permitiendo transportar grandes cargas con mínimo esfuerzo.',
    conceptFormula: 'Fuerza de rodadura << Fuerza de deslizamiento',
    unlockRequirement: ['mision-5-tornillo'],
    unlockLabel: 'Completa la Misión 5 (El taller del carpintero)',
    rewardXp: 140,
    rewardCoins: 70,
    badgeId: 'medalla-granja-ruedas',
    quiz: [
      {
        id: 'm7-q1',
        prompt: '¿Por qué un carro con ruedas circulares y eje centrado requiere mucho menos esfuerzo que arrastrar un cajón?',
        options: [
          'Porque la rueda elimina la gravedad',
          'Porque cambia la fricción de deslizamiento por rodadura',
          'Porque las cajas pesan menos al subirlas',
        ],
        correctIndex: 1,
        hint: 'Piensa en el contacto continuo del piso contra una caja frente al giro sobre un eje.',
        wrongExplanation: 'La gravedad actúa igual; lo que disminuye drásticamente es la fuerza de rozamiento.',
        correctExplanation: '¡Exacto! Rodar sobre un eje lubricado reduce la fricción hasta en un 80%.',
      },
      {
        id: 'm7-q2',
        prompt: '¿Qué sucede si colocas el eje fuera del centro de la rueda?',
        options: [
          'El carro gira suave y nivelado',
          'El carro salta irregularmente y se atasca',
          'Aumenta la velocidad al doble',
        ],
        correctIndex: 1,
        hint: 'El radio de giro cambiaría en cada ángulo.',
        wrongExplanation: 'Una rueda excéntrica sube y baja constantemente como una leva.',
        correctExplanation: '¡Correcto! Para rodar suavemente, el eje debe estar exactamente en el centro geométrico.',
      },
    ],
  },
  {
    id: 'mision-8-invento',
    number: 8,
    title: 'Misión 8: El gran invento',
    topic: 'Máquinas compuestas',
    zoneId: 'laboratorio',
    mapId: 'laboratorio',
    locationLabel: 'Laboratorio Tecnológico CASD',
    npcName: 'Ing. Sofía',
    npcRole: 'La ingeniera CASD',
    storyIntro:
      '¡Es momento del proyecto final del valle! Construiremos la Grúa Elevadora Automática CASD combinando máquinas simples en una cadena funcional.',
    problemStatement:
      'Conecta en orden lógico los 3 subsistemas (Entrada manual → Multiplicación de torque → Elevación vertical) para levantar el módulo pesado del laboratorio.',
    conceptTitle: 'Máquinas compuestas integradas',
    conceptExplanation:
      'Una máquina compuesta encadena dos o más máquinas simples para que la salida de una alimente a la siguiente, sumando sus ventajas mecánicas y controlando velocidad, dirección y fuerza.',
    conceptFormula: 'Ventaja Total = VM₁ × VM₂ × VM₃',
    unlockRequirement: ['mision-3-montana', 'mision-6-engranajes'],
    unlockLabel: 'Completa las Misiones 3 y 6',
    rewardXp: 200,
    rewardCoins: 120,
    badgeId: 'medalla-gran-invento',
    quiz: [
      {
        id: 'm8-q1',
        prompt: '¿Qué define mejor a una máquina compuesta?',
        options: [
          'Una máquina hecha solo de metal',
          'La unión coordinada de dos o más máquinas simples trabajando juntas',
          'Un objeto sin piezas móviles',
        ],
        correctIndex: 1,
        hint: 'Piensa en una bicicleta o una grúa.',
        wrongExplanation: 'El material no define si es compuesta; lo define la combinación de varios mecanismos.',
        correctExplanation: '¡Excelente! Las máquinas compuestas integran varias máquinas simples en secuencia.',
      },
      {
        id: 'm8-q2',
        prompt: 'En la grúa del laboratorio, si la manivela (rueda-eje) multiplica ×2 y los engranajes multiplican ×3, ¿cuál es la ventaja combinada antes del polipasto?',
        options: ['5×', '6×', '1.5×'],
        correctIndex: 1,
        hint: 'Las ventajas mecánicas en serie se multiplican entre sí.',
        wrongExplanation: 'Cuando las etapas transmiten fuerza en serie, sus factores se multiplican (2 × 3).',
        correctExplanation: '¡Brillante! 2 × 3 = 6× de multiplicación combinada de fuerza.',
      },
    ],
  },
];

// === TALLER DE CONSTRUCCIÓN DATA ===
export interface WorkshopPartDef {
  id: WorkshopPartId;
  name: string;
  shortDesc: string;
  roleHint: string;
  color: string;
  vmFactor: number;
}

export const WORKSHOP_PARTS: WorkshopPartDef[] = [
  {
    id: 'palanca',
    name: 'Palanca',
    shortDesc: 'Barra con punto de apoyo que multiplica fuerza',
    roleHint: 'Ideal para entrada manual o prensa',
    color: '#0B6E3D',
    vmFactor: 2.5,
  },
  {
    id: 'polea',
    name: 'Poleas / Polipasto',
    shortDesc: 'Cuerda y ruedas acanaladas para elevar cargas',
    roleHint: 'Ideal para salida de elevación vertical',
    color: '#0284C7',
    vmFactor: 3,
  },
  {
    id: 'engranaje',
    name: 'Engranajes',
    shortDesc: 'Ruedas dentadas que transmiten y multiplican torque',
    roleHint: 'Ideal para etapa de transmisión central',
    color: '#D97706',
    vmFactor: 3,
  },
  {
    id: 'rueda_eje',
    name: 'Rueda y eje',
    shortDesc: 'Manivela o ruedas rodantes para girar o rodar',
    roleHint: 'Ideal como manivela de entrada o base móvil',
    color: '#7C3AED',
    vmFactor: 2,
  },
  {
    id: 'tornillo',
    name: 'Tornillo',
    shortDesc: 'Rosca helicoidal de alta fuerza de presión o sujeción',
    roleHint: 'Ideal para entrada o prensa de sujeción',
    color: '#475569',
    vmFactor: 4,
  },
  {
    id: 'cuna',
    name: 'Cuña',
    shortDesc: 'Doble plano inclinado para cortar o partir',
    roleHint: 'Ideal como herramienta de corte en salida',
    color: '#B91C1C',
    vmFactor: 3.5,
  },
  {
    id: 'plano_inclinado',
    name: 'Plano inclinado',
    shortDesc: 'Rampa suave para subir cargas pesadas rodando',
    roleHint: 'Ideal para trayecto de salida elevado',
    color: '#65A30D',
    vmFactor: 2.5,
  },
];

export interface ConstructionChallengeDef {
  id: string;
  title: string;
  goal: string;
  slots: [string, string, string];
  validCombinations: {
    slot0: WorkshopPartId[];
    slot1: WorkshopPartId[];
    slot2: WorkshopPartId[];
  };
  successMessage: string;
  hint: string;
}

export const CONSTRUCTION_CHALLENGES: ConstructionChallengeDef[] = [
  {
    id: 'reto-ascensor-mina',
    title: 'Reto 1: Ascensor de Mina CASD',
    goal: 'Construye una máquina de 3 etapas capaz de girar manualmente, multiplicar el torque y elevar verticalmente un balde de mineral.',
    slots: ['1. Entrada de giro', '2. Transmisión', '3. Salida elevadora'],
    validCombinations: {
      slot0: ['rueda_eje', 'palanca'],
      slot1: ['engranaje', 'tornillo'],
      slot2: ['polea'],
    },
    successMessage:
      '¡Ascensor funcional! La manivela (rueda/eje o palanca) impulsa los engranajes reductores y el polipasto eleva la carga suavemente.',
    hint: 'Usa Rueda y eje (o Palanca) para entrar, Engranajes para transmitir fuerza, y Poleas para elevar.',
  },
  {
    id: 'reto-carro-montana',
    title: 'Reto 2: Transporte de Montaña',
    goal: 'Diseña un sistema que impulse cajas pesadas, reduzca la fricción del suelo y las suba a una plataforma elevada.',
    slots: ['1. Empuje / Impulso', '2. Base móvil sin fricción', '3. Acceso elevado'],
    validCombinations: {
      slot0: ['palanca', 'polea', 'engranaje'],
      slot1: ['rueda_eje'],
      slot2: ['plano_inclinado'],
    },
    successMessage:
      '¡Sistema de transporte perfecto! Las ruedas con eje eliminan el deslizamiento y el plano inclinado permite subir la carga con mínimo esfuerzo.',
    hint: 'Para rodar sin fricción necesitas Rueda y eje en el centro, y para subir a una plataforma usa Plano inclinado en la salida.',
  },
  {
    id: 'reto-prensa-carpintero',
    title: 'Reto 3: Prensa Cortadora de Madera',
    goal: 'Combina mecanismos para aplicar presión de giro, amplificar fuerza lineal y partir troncos con precisión.',
    slots: ['1. Mando de giro', '2. Amplificador de presión', '3. Cabezal de corte'],
    validCombinations: {
      slot0: ['palanca', 'rueda_eje'],
      slot1: ['tornillo', 'engranaje'],
      slot2: ['cuna'],
    },
    successMessage:
      '¡Prensa cortadora operativa! El giro se convierte en enorme fuerza lineal mediante el tornillo y la cuña parte la madera sin esfuerzo.',
    hint: 'Necesitas Tornillo (o Engranaje) para amplificar la presión y una Cuña afilada en el cabezal de corte.',
  },
];

// === 7 MINIJUEGOS DE MECHANIC VALLEY ===
export interface ValleyMinigameMeta {
  id: MinigameId;
  title: string;
  topic: string;
  instructions: string;
  xpReward: number;
  coinsReward: number;
}

export const VALLEY_MINIGAMES_META: ValleyMinigameMeta[] = [
  {
    id: 'identifica-mecanismo',
    title: '1. Identifica el mecanismo',
    topic: 'Máquinas simples',
    instructions: 'Lee cada situación cotidiana y selecciona el mecanismo principal que la hace funcionar.',
    xpReward: 70,
    coinsReward: 35,
  },
  {
    id: 'une-conceptos',
    title: '2. Une conceptos con imágenes',
    topic: 'Conceptos mecánicos',
    instructions: 'Selecciona un mecanismo ilustrado a la izquierda y conéctalo con su definición correcta a la derecha.',
    xpReward: 80,
    coinsReward: 40,
  },
  {
    id: 'completa-mecanismo',
    title: '3. Completa el mecanismo',
    topic: 'Análisis estructural',
    instructions: 'A cada máquina le falta una pieza clave para operar. Elige la pieza correcta que completa el sistema.',
    xpReward: 75,
    coinsReward: 35,
  },
  {
    id: 'encuentra-error',
    title: '4. Encuentra el error',
    topic: 'Diagnóstico técnico',
    instructions: 'Inspecciona cada diseño defectuoso en Mechanic Valley y detecta cuál es la falla física que impide su funcionamiento.',
    xpReward: 85,
    coinsReward: 45,
  },
  {
    id: 'desafio-poleas',
    title: '5. Desafío de las poleas',
    topic: 'Poleas y polipastos',
    instructions: 'Configura la cantidad exacta de poleas/tramos para levantar cada carga del valle dentro del límite de fuerza.',
    xpReward: 90,
    coinsReward: 45,
  },
  {
    id: 'transmision-correcta',
    title: '6. Transmisión correcta',
    topic: 'Engranajes',
    instructions: 'Ajusta el engranaje conducido para cumplir el sentido de giro y la relación de velocidad solicitada.',
    xpReward: 90,
    coinsReward: 45,
  },
  {
    id: 'clasifica-maquinas',
    title: '7. Clasifica las máquinas simples',
    topic: 'Clasificación general',
    instructions: 'Clasifica cada herramienta real del taller en la familia de máquina simple a la que pertenece.',
    xpReward: 85,
    coinsReward: 40,
  },
];
