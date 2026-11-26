import { BadgeDefinition } from '../types/app';

export const BADGES: BadgeDefinition[] = [
  {
    id: 'badge-mod-introduccion',
    title: 'Observador de Máquinas',
    category: 'modulo',
    description: 'Completaste el Módulo 1: Introducción a las Máquinas y Mecanismos.',
    iconKey: 'compass',
  },
  {
    id: 'badge-mod-palancas',
    title: 'Maestro del Fulcro',
    category: 'modulo',
    description: 'Completaste el Módulo 2: Las Palancas y sus tres géneros.',
    iconKey: 'scale',
  },
  {
    id: 'badge-mod-poleas',
    title: 'Arquitecto de Izaje',
    category: 'modulo',
    description: 'Completaste el Módulo 3: Las Poleas y los Polipastos.',
    iconKey: 'arrow-up-circle',
  },
  {
    id: 'badge-mod-plano-inclinado',
    title: 'Estratega de Rampas',
    category: 'modulo',
    description: 'Completaste el Módulo 4: El Plano Inclinado.',
    iconKey: 'triangle',
  },
  {
    id: 'badge-mod-cuna',
    title: 'Fuerza Divisora',
    category: 'modulo',
    description: 'Completaste el Módulo 5: La Cuña.',
    iconKey: 'scissors',
  },
  {
    id: 'badge-mod-tornillo',
    title: 'Espiral de Precisión',
    category: 'modulo',
    description: 'Completaste el Módulo 6: El Tornillo.',
    iconKey: 'wrench',
  },
  {
    id: 'badge-mod-ruedas-ejes',
    title: 'Impulsor Dinámico',
    category: 'modulo',
    description: 'Completaste el Módulo 7: Ruedas y Ejes.',
    iconKey: 'disc',
  },
  {
    id: 'badge-mod-engranajes',
    title: 'Relojero Mecánico',
    category: 'modulo',
    description: 'Completaste el Módulo 8: Engranajes y Transmisión.',
    iconKey: 'cog',
  },
  {
    id: 'badge-lab-palanca',
    title: 'Científico de Equilibrio',
    category: 'laboratorio',
    description: 'Finalizaste el experimento de Palancas en el Laboratorio Virtual.',
    iconKey: 'flask',
  },
  {
    id: 'badge-lab-polea',
    title: 'Experimentador de Cargas',
    category: 'laboratorio',
    description: 'Finalizaste el experimento de Poleas en el Laboratorio Virtual.',
    iconKey: 'flask',
  },
  {
    id: 'badge-lab-rampa',
    title: 'Analista de Pendientes',
    category: 'laboratorio',
    description: 'Finalizaste el experimento del Plano Inclinado en el Laboratorio Virtual.',
    iconKey: 'flask',
  },
  {
    id: 'badge-lab-engranajes',
    title: 'Ingeniero de Transmisión',
    category: 'laboratorio',
    description: 'Finalizaste el experimento de Engranajes en el Laboratorio Virtual.',
    iconKey: 'flask',
  },
  {
    id: 'medal-nivel-1',
    title: 'Medalla Aprendiz',
    category: 'reto',
    description: 'Superaste el Nivel 1 de Retos: Aprendiz de mecanismos.',
    iconKey: 'award',
  },
  {
    id: 'medal-nivel-2',
    title: 'Medalla Explorador',
    category: 'reto',
    description: 'Superaste el Nivel 2 de Retos: Explorador de máquinas.',
    iconKey: 'award',
  },
  {
    id: 'medal-nivel-3',
    title: 'Medalla Experto',
    category: 'reto',
    description: 'Superaste el Nivel 3 de Retos: Experto en mecanismos.',
    iconKey: 'award',
  },
  {
    id: 'medal-nivel-4',
    title: 'Medalla Ingeniero Inventor',
    category: 'reto',
    description: 'Superaste el Nivel 4 de Retos: Ingeniero inventor.',
    iconKey: 'trophy',
  },
  {
    id: 'badge-juegos-campeon',
    title: 'Jugador Estratégico',
    category: 'juego',
    description: 'Completaste desafíos en al menos 3 minijuegos educativos.',
    iconKey: 'gamepad',
  },
  {
    id: 'badge-evaluacion-excelencia',
    title: 'Honor Técnico CASD',
    category: 'evaluacion',
    description: 'Aprobaste la Evaluación Final con 80% o más de aciertos.',
    iconKey: 'shield-check',
  },
];

export function getStudentRank(xp: number): {
  title: string;
  nextThreshold: number;
  message: string;
} {
  if (xp < 250) {
    return {
      title: 'Aprendiz Curioso',
      nextThreshold: 250,
      message: '¡Cada gran inventor empieza observando cómo se mueve el mundo!',
    };
  }
  if (xp < 600) {
    return {
      title: 'Explorador de Mecanismos',
      nextThreshold: 600,
      message: '¡Excelente progreso! Ya dominas fuerzas básicas y sigues sumando experiencia.',
    };
  }
  if (xp < 1100) {
    return {
      title: 'Técnico en Formación',
      nextThreshold: 1100,
      message: '¡Impresionante! Tu pensamiento mecánico representa con orgullo al CASD.',
    };
  }
  if (xp < 1600) {
    return {
      title: 'Experto en Máquinas',
      nextThreshold: 1600,
      message: '¡Nivel superior! Comprendes cómo transformar fuerzas y movimientos con precisión.',
    };
  }
  return {
    title: 'Ingeniero Inventor CASD',
    nextThreshold: 2000,
    message: '¡Eres un maestro de los mecanismos! Estás listo para diseñar tus propias máquinas.',
  };
}
