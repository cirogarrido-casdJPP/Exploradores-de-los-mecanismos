import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Gamepad2,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { VALLEY_MINIGAMES_META, ValleyMinigameMeta } from '../../game/missionsData';
import { soundEngine } from '../../game/soundEngine';
import { MinigameId } from '../../types/game';

interface ValleyMinigamesModalProps {
  completedMinigames: MinigameId[];
  onClose: () => void;
  onCompleteMinigame: (
    minigameId: MinigameId,
    title: string,
    topic: string,
    xpReward: number,
    coinsReward: number,
    correctCount: number,
    wrongAttempts: number,
    totalQuestions: number
  ) => void;
}

// === SHARED ROUND FEEDBACK PANEL ===
function MinigameFeedback({
  status,
  message,
  hint,
  onRetry,
  onNext,
  isLast,
}: {
  status: 'idle' | 'wrong' | 'correct';
  message: string;
  hint?: string;
  onRetry?: () => void;
  onNext?: () => void;
  isLast?: boolean;
}) {
  if (status === 'idle') return null;
  if (status === 'wrong') {
    return (
      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 space-y-2 text-xs sm:text-sm text-red-950">
        <div className="flex items-start gap-2">
          <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-extrabold">Respuesta incorrecta — ¡analicemos por qué!</p>
            <p>{message}</p>
            {hint && (
              <p className="text-amber-900 font-semibold flex items-center gap-1 pt-0.5">
                <HelpCircle className="w-4 h-4 shrink-0" />
                Pista: {hint}
              </p>
            )}
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Intentar de nuevo
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="bg-emerald-50 border-2 border-emerald-300 rounded-xl p-4 space-y-2 text-xs sm:text-sm text-emerald-950">
      <div className="flex items-start gap-2">
        <CheckCircle2 className="w-5 h-5 text-[#0B6E3D] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-extrabold">¡Excelente trabajo!</p>
          <p>{message}</p>
        </div>
      </div>
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
        >
          {isLast ? 'Finalizar y reclamar recompensa' : 'Siguiente desafío'}
        </button>
      )}
    </div>
  );
}

// === MINIGAME 1: IDENTIFICA EL MECANISMO ===
const G1_ROUNDS = [
  {
    scenario: 'En el colegio CASD izamos la bandera cada lunes halando una cuerda hacia abajo para subirla hasta lo alto del mástil.',
    options: ['Polea fija', 'Tornillo', 'Cuña'],
    correct: 0,
    hint: 'La cuerda pasa por una rueda acanalada arriba del mástil que cambia la dirección de la fuerza.',
    wrongMsg: 'La bandera sube gracias a una rueda con cuerda que invierte el sentido en que halas.',
    okMsg: '¡Correcto! La polea fija cambia la dirección de tu fuerza hacia abajo para elevar la bandera.',
  },
  {
    scenario: 'Un carpintero parte un bloque grande de leña golpeando un hacha triangular con un mazo.',
    options: ['Rueda y eje', 'Cuña', 'Engranaje'],
    correct: 1,
    hint: 'Tiene filo en forma de doble plano inclinado que empuja la madera hacia los lados.',
    wrongMsg: 'El hacha concentra el golpe vertical en fuerzas laterales gracias a sus dos caras inclinadas.',
    okMsg: '¡Muy bien! El hacha es una cuña: convierte fuerza vertical en separación lateral.',
  },
  {
    scenario: 'Una bicicleta de montaña usa dos platos dentados unidos por una cadena para que el pedaleo mueva la rueda trasera.',
    options: ['Plano inclinado', 'Tornillo', 'Engranajes (transmisión dentada)'],
    correct: 2,
    hint: 'Sus dientes transmiten movimiento circular de un eje a otro multiplicando velocidad o fuerza.',
    wrongMsg: 'Los platos y piñones dentados forman una transmisión por engranajes y cadena.',
    okMsg: '¡Exacto! Los engranajes transmiten el torque del pedaleo hacia la rueda trasera.',
  },
  {
    scenario: 'Para subir a una persona en silla de ruedas a la entrada del edificio sin usar escalones se construye una rampa suave.',
    options: ['Plano inclinado', 'Palanca de 3er género', 'Polea móvil'],
    correct: 0,
    hint: 'Es una superficie plana inclinada que intercambia menor fuerza por un recorrido más largo.',
    wrongMsg: 'Una rampa inclinada permite vencer la altura gradualmente con mucho menos esfuerzo.',
    okMsg: '¡Perfecto! El plano inclinado reduce el esfuerzo necesario para vencer la gravedad.',
  },
];

// === MINIGAME 2: UNE CONCEPTOS CON IMÁGENES ===
const G2_PAIRS = [
  { id: 'palanca', label: 'Palanca', def: 'Barra rígida que gira sobre un punto de apoyo (fulcro)' },
  { id: 'polea', label: 'Polea', def: 'Rueda acanalada por donde corre una cuerda para elevar carga' },
  { id: 'engranaje', label: 'Engranaje', def: 'Ruedas dentadas acopladas que transmiten giro y torque' },
  { id: 'tornillo', label: 'Tornillo', def: 'Plano inclinado helicoidal que convierte giro en empuje lineal' },
  { id: 'cuna', label: 'Cuña', def: 'Doble plano inclinado móvil usado para cortar o dividir' },
];

// === MINIGAME 3: COMPLETA EL MECANISMO ===
const G3_ROUNDS = [
  {
    title: 'Balancín del parque sin eje de giro',
    desc: 'Dos estudiantes intentan equilibrarse en una tabla larga, pero la tabla descansa plana en el piso y no oscila.',
    missing: '¿Qué pieza falta debajo del centro de la tabla?',
    options: ['Un punto de apoyo (fulcro)', 'Un tornillo de rosca fina', 'Una rampa lateral'],
    correct: 0,
    hint: 'Toda palanca necesita un apoyo alrededor del cual pueda girar la barra.',
    wrongMsg: 'Sin fulcro o apoyo fijo debajo de la barra, no hay punto de pivote para hacer palanca.',
    okMsg: '¡Bien visto! El punto de apoyo convierte la tabla en una palanca de primer género funcional.',
  },
  {
    title: 'Reloj mecánico con dos ruedas separadas',
    desc: 'El motor hace girar el engranaje izquierdo, pero el eje derecho (a 20 cm de distancia) permanece totalmente quieto.',
    missing: '¿Qué elemento falta para conectar ambos ejes y transmitir el giro?',
    options: ['Una cuña de madera', 'Un engranaje intermedio acoplado', 'Una piedra plana'],
    correct: 1,
    hint: 'Necesitas dientes que enlacen el movimiento circular desde la rueda izquierda hasta la derecha.',
    wrongMsg: 'Para transmitir el giro entre dos ejes separados sin correa, hace falta acoplar un engranaje intermedio.',
    okMsg: '¡Exacto! El engranaje intermedio enlaza los dientes y transmite el movimiento al eje derecho.',
  },
  {
    title: 'Pozo de la mina con cuerda suelta',
    desc: 'El minero ató un balde de 200 N a una cuerda, pero al halar desde arriba roza contra el borde de madera y casi no sube.',
    missing: '¿Qué mecanismo falta en el travesaño superior para guiar la cuerda y multiplicar fuerza?',
    options: ['Un sistema de poleas', 'Un hacha afilada', 'Un bloque cuadrado sin ruedas'],
    correct: 0,
    hint: 'Reduce la fricción de la cuerda sobre la viga y permite hacer polipasto.',
    wrongMsg: 'Una cuerda rozando madera pierde energía por fricción; necesita ruedas acanaladas.',
    okMsg: '¡Correcto! Un sistema de poleas elimina el roce contra la viga y reduce el esfuerzo.',
  },
];

// === MINIGAME 4: ENCUENTRA EL ERROR ===
const G4_ROUNDS = [
  {
    title: 'Carretilla mal diseñada en la Granja',
    desc: 'Don Tomás dibujó una carretilla con una rueda CUADRADA y el saco de maíz pegado a las manos del operador.',
    options: [
      'La rueda cuadrada impide rodar suavemente y la carga cerca de las manos exige mucha fuerza',
      'La tolva debería ser de color rojo',
      'Los mangos deben apuntar hacia el suelo',
    ],
    correct: 0,
    hint: 'Recuerda qué hace girar suavemente un carro y dónde debe ir la resistencia en una palanca de 2do género.',
    wrongMsg: 'Observa el diseño mecánico: la geometría de la rueda y la posición del peso están dañando la ventaja mecánica.',
    okMsg: '¡Excelente ojo técnico! La rueda debe ser circular y la carga ir lo más cerca posible de la rueda.',
  },
  {
    title: 'Transmisión trabada en la Fábrica',
    desc: 'Un aprendiz instaló dos engranajes con pasos de diente totalmente distintos y ejes demasiado alejados para tocarse.',
    options: [
      'El motor tiene pintura desgastada',
      'Los dientes no engranan entre sí, por lo que no hay transmisión de movimiento',
      'Ambos engranajes son circulares',
    ],
    correct: 1,
    hint: 'Para que dos engranajes transmitan movimiento, sus dientes deben tener el mismo tamaño y engranar.',
    wrongMsg: 'Fíjate en el contacto físico entre los dientes de ambas ruedas.',
    okMsg: '¡Exacto! Si los dientes no coinciden ni se tocan, no existe transmisión mecánica.',
  },
  {
    title: 'Rampa imposible en la Montaña',
    desc: 'Para subir una caja de 300 N a 3 metros de altura, construyeron una rampa cortísima de apenas 1 metro (casi vertical).',
    options: [
      'Tiene tanta pendiente que prácticamente requiere cargar todo el peso verticalmente',
      'La rampa es demasiado larga y ocupa mucho valle',
      'Le falta un tornillo en la punta',
    ],
    correct: 0,
    hint: 'Fuerza = (Peso × Altura) ÷ Longitud. ¿Qué pasa si la rampa es más corta que la altura?',
    wrongMsg: 'Una rampa más corta que la altura sería casi un muro vertical, sin ventaja mecánica.',
    okMsg: '¡Correcto! Un plano inclinado necesita ser más largo que la altura para disminuir el esfuerzo.',
  },
];

// === MINIGAME 5: DESAFÍO DE POLEAS ===
const G5_ROUNDS = [
  { load: 240, maxEffort: 120, hint: '240 N ÷ 2 tramos = 120 N.' },
  { load: 360, maxEffort: 100, hint: 'Con 3 tramos serían 120 N (supera 100 N). Prueba con 4 tramos.' },
  { load: 600, maxEffort: 100, hint: '600 N ÷ 6 tramos = 100 N exactos.' },
];

// === MINIGAME 6: TRANSMISIÓN CORRECTA ===
const G6_ROUNDS = [
  {
    driverTeeth: 10,
    goalText: 'Necesitas duplicar el torque (relación 1:2, el conducido debe girar a la mitad de velocidad) y en sentido OPUESTO al motor.',
    expectedTeeth: 20,
    expectedIdler: false,
    hint: 'Con 2 engranajes acoplados giran en sentido opuesto; 20 dientes ÷ 10 = reducción 2:1.',
  },
  {
    driverTeeth: 10,
    goalText: 'Necesitas triplicar el torque (relación 1:3) y lograr que el eje de salida gire en el MISMO sentido que el motor.',
    expectedTeeth: 30,
    expectedIdler: true,
    hint: 'Para tener el MISMO sentido necesitas un engranaje loco intermedio (3 engranajes en total) y 30 dientes en la salida.',
  },
  {
    driverTeeth: 15,
    goalText: 'Necesitas relación exacta 1:2 (30 dientes) en sentido OPUESTO al motor.',
    expectedTeeth: 30,
    expectedIdler: false,
    hint: 'Dos engranajes externos directos invierten el giro; 30 ÷ 15 = 2.',
  },
];

// === MINIGAME 7: CLASIFICA MÁQUINAS SIMPLES ===
const G7_ITEMS = [
  { item: 'Tijeras escolares', family: 'Palanca', hint: 'Tienen dos barras metálicas que pivotan sobre un tornillo central (fulcro).' },
  { item: 'Rampa de acceso al colegio', family: 'Plano inclinado', hint: 'Es una superficie recta con pendiente suave.' },
  { item: 'Hacha de leñador', family: 'Cuña', hint: 'Doble plano inclinado con filo para separar madera.' },
  { item: 'Prensa de banco con manivela roscada', family: 'Tornillo', hint: 'Su rosca helicoidal transforma giros en fuerza de apriete.' },
  { item: 'Sistema de cuerda del telón del auditorio', family: 'Polea', hint: 'Ruedas acanaladas que guían una cuerda.' },
  { item: 'Perilla redonda de puerta sobre su eje', family: 'Rueda y eje', hint: 'Un cilindro grueso solidario a un eje delgado que gira al mismo tiempo.' },
];

export function ValleyMinigamesModal({
  completedMinigames,
  onClose,
  onCompleteMinigame,
}: ValleyMinigamesModalProps) {
  const [activeId, setActiveId] = useState<MinigameId | null>(null);
  const [finishedBanner, setFinishedBanner] = useState<{
    meta: ValleyMinigameMeta;
    correct: number;
    wrong: number;
    total: number;
  } | null>(null);

  // Generic round state
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [feedback, setFeedback] = useState('');
  const [hintText, setHintText] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Minigame 2 matching states
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);

  // Minigame 5 pulley strands
  const [strands, setStrands] = useState<number>(1);

  // Minigame 6 gear settings
  const [drivenTeeth, setDrivenTeeth] = useState<number>(10);
  const [useIdler, setUseIdler] = useState<boolean>(false);

  const resetPlayState = () => {
    setRoundIdx(0);
    setSelectedIdx(null);
    setStatus('idle');
    setFeedback('');
    setHintText('');
    setWrongAttempts(0);
    setCorrectCount(0);
    setMatchedPairs([]);
    setSelectedLeft(null);
    setStrands(1);
    setDrivenTeeth(10);
    setUseIdler(false);
    setFinishedBanner(null);
  };

  const launchMinigame = (id: MinigameId) => {
    soundEngine.playUiClick();
    resetPlayState();
    setActiveId(id);
  };

  const finishGame = (meta: ValleyMinigameMeta, finalCorrect: number, finalWrong: number, total: number) => {
    soundEngine.playLevelUp();
    onCompleteMinigame(
      meta.id,
      meta.title,
      meta.topic,
      meta.xpReward,
      meta.coinsReward,
      finalCorrect,
      finalWrong,
      total
    );
    setFinishedBanner({ meta, correct: finalCorrect, wrong: finalWrong, total });
  };

  const activeMeta = activeId ? VALLEY_MINIGAMES_META.find((m) => m.id === activeId) ?? null : null;

  // === FINISHED SUMMARY SCREEN ===
  if (finishedBanner) {
    return (
      <div className="fixed inset-0 z-40 bg-slate-900/75 flex items-center justify-center p-4">
        <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-lg w-full p-6 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0B6E3D] text-[#FDE047] flex items-center justify-center">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-[#074D2A]">¡Minijuego Superado!</h2>
          <p className="text-sm font-bold text-slate-800">{finishedBanner.meta.title}</p>
          <div className="grid grid-cols-3 gap-2 bg-white border border-slate-200 rounded-xl p-3 text-xs">
            <div>
              <span className="text-slate-500 block">Aciertos</span>
              <strong className="font-mono text-base text-[#0B6E3D]">
                {finishedBanner.correct}/{finishedBanner.total}
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block">Recompensa</span>
              <strong className="font-mono text-base text-[#D97706]">
                +{finishedBanner.meta.xpReward} XP
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block">Monedas</span>
              <strong className="font-mono text-base text-slate-900">
                +{finishedBanner.meta.coinsReward}
              </strong>
            </div>
          </div>
          <div className="flex justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setFinishedBanner(null);
                setActiveId(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Ver todos los minijuegos
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
            >
              Volver a Mechanic Valley
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/75 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-[#074D2A] text-[#FDFCE6] px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {activeMeta ? (
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                title="Volver a la lista"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <Gamepad2 className="w-5 h-5 text-[#FDE047]" />
            )}
            <div>
              <h2 className="text-base sm:text-lg font-extrabold leading-tight">
                {activeMeta ? activeMeta.title : 'Arcade Educativo de Mechanic Valley'}
              </h2>
              <p className="text-xs text-emerald-200">
                {activeMeta
                  ? `${activeMeta.topic} · ${activeMeta.instructions}`
                  : `Supera los 7 minijuegos para dominar todos los mecanismos (${completedMinigames.length}/7)`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Cerrar minijuegos"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* === MENU LIST OF 7 MINIGAMES === */}
          {!activeMeta && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {VALLEY_MINIGAMES_META.map((m) => {
                const done = completedMinigames.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                      done
                        ? 'bg-emerald-50/70 border-[#0B6E3D]/40'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#D97706]">
                          {m.topic}
                        </span>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B6E3D]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completado
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                        {m.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{m.instructions}</p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-slate-700">
                        <Coins className="w-3.5 h-3.5 text-[#D97706]" />
                        +{m.xpReward} XP · +{m.coinsReward}
                      </span>
                      <button
                        type="button"
                        onClick={() => launchMinigame(m.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs font-bold cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {done ? 'Volver a jugar' : 'Jugar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* === MINIGAME 1: IDENTIFICA EL MECANISMO === */}
          {activeMeta?.id === 'identifica-mecanismo' && (() => {
            const r = G1_ROUNDS[roundIdx];
            const check = (optIdx: number) => {
              setSelectedIdx(optIdx);
              if (optIdx === r.correct) {
                soundEngine.playPickup();
                setStatus('correct');
                setFeedback(r.okMsg);
                setCorrectCount((c) => c + 1);
              } else {
                soundEngine.playError();
                setStatus('wrong');
                setFeedback(r.wrongMsg);
                setHintText(r.hint);
                setWrongAttempts((w) => w + 1);
              }
            };
            return (
              <div className="space-y-4">
                <p className="font-mono text-xs font-bold text-slate-500">
                  Caso {roundIdx + 1} de {G1_ROUNDS.length}
                </p>
                <div className="bg-white border-2 border-[#0B6E3D]/25 rounded-2xl p-5">
                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                    {r.scenario}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {r.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={status === 'correct'}
                      onClick={() => check(idx)}
                      className={`p-4 rounded-xl border-2 text-sm font-bold cursor-pointer transition-colors ${
                        selectedIdx === idx
                          ? status === 'correct'
                            ? 'bg-emerald-100 border-[#0B6E3D] text-[#074D2A]'
                            : 'bg-red-100 border-[#DC2626] text-red-900'
                          : 'bg-white border-slate-200 hover:border-[#0B6E3D] text-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <MinigameFeedback
                  status={status}
                  message={feedback}
                  hint={hintText}
                  onRetry={() => {
                    setStatus('idle');
                    setSelectedIdx(null);
                  }}
                  isLast={roundIdx === G1_ROUNDS.length - 1}
                  onNext={() => {
                    if (roundIdx + 1 < G1_ROUNDS.length) {
                      setRoundIdx((i) => i + 1);
                      setSelectedIdx(null);
                      setStatus('idle');
                    } else {
                      finishGame(activeMeta, G1_ROUNDS.length, wrongAttempts, G1_ROUNDS.length);
                    }
                  }}
                />
              </div>
            );
          })()}

          {/* === MINIGAME 2: UNE CONCEPTOS CON IMÁGENES === */}
          {activeMeta?.id === 'une-conceptos' && (() => {
            const shuffledRight = [G2_PAIRS[2], G2_PAIRS[0], G2_PAIRS[4], G2_PAIRS[1], G2_PAIRS[3]];
            const handleSelectRight = (rightId: string) => {
              if (!selectedLeft) return;
              if (selectedLeft === rightId) {
                soundEngine.playPickup();
                const nextMatched = [...matchedPairs, rightId];
                setMatchedPairs(nextMatched);
                setSelectedLeft(null);
                setStatus('correct');
                setFeedback(
                  `¡Pareja correcta! "${G2_PAIRS.find((p) => p.id === rightId)?.label}" coincide perfectamente con su definición.`
                );
                if (nextMatched.length === G2_PAIRS.length) {
                  setTimeout(() => {
                    finishGame(activeMeta, G2_PAIRS.length, wrongAttempts, G2_PAIRS.length);
                  }, 500);
                }
              } else {
                soundEngine.playError();
                setWrongAttempts((w) => w + 1);
                setStatus('wrong');
                const leftLabel = G2_PAIRS.find((p) => p.id === selectedLeft)?.label;
                setFeedback(`Esa definición no corresponde a "${leftLabel}".`);
                setHintText(G2_PAIRS.find((p) => p.id === selectedLeft)?.def ?? '');
              }
            };

            return (
              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-600">
                  Parejas conectadas: <span className="font-mono text-[#0B6E3D]">{matchedPairs.length}/{G2_PAIRS.length}</span> — Primero toca un mecanismo a la izquierda y luego su definición a la derecha.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    {G2_PAIRS.map((p) => {
                      const done = matchedPairs.includes(p.id);
                      const active = selectedLeft === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            soundEngine.playUiClick();
                            setSelectedLeft(p.id);
                            setStatus('idle');
                          }}
                          className={`w-full p-3.5 rounded-xl border-2 text-left flex items-center justify-between gap-2 text-sm font-bold cursor-pointer ${
                            done
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900 opacity-75'
                              : active
                                ? 'bg-[#0B6E3D] border-[#0B6E3D] text-white'
                                : 'bg-white border-slate-200 hover:border-[#0B6E3D] text-slate-900'
                          }`}
                        >
                          <span>{p.label}</span>
                          {done && <CheckCircle2 className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-2.5">
                    {shuffledRight.map((p) => {
                      const done = matchedPairs.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={done || !selectedLeft}
                          onClick={() => handleSelectRight(p.id)}
                          className={`w-full p-3.5 rounded-xl border-2 text-left text-xs sm:text-sm font-medium cursor-pointer ${
                            done
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900 opacity-75'
                              : selectedLeft
                                ? 'bg-white border-amber-300 hover:bg-amber-50 text-slate-800'
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          {p.def}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <MinigameFeedback
                  status={status}
                  message={feedback}
                  hint={hintText}
                  onRetry={() => {
                    setStatus('idle');
                    setSelectedLeft(null);
                  }}
                />
              </div>
            );
          })()}

          {/* === MINIGAME 3: COMPLETA EL MECANISMO === */}
          {activeMeta?.id === 'completa-mecanismo' && (() => {
            const r = G3_ROUNDS[roundIdx];
            const check = (idx: number) => {
              setSelectedIdx(idx);
              if (idx === r.correct) {
                soundEngine.playPickup();
                setStatus('correct');
                setFeedback(r.okMsg);
                setCorrectCount((c) => c + 1);
              } else {
                soundEngine.playError();
                setStatus('wrong');
                setFeedback(r.wrongMsg);
                setHintText(r.hint);
                setWrongAttempts((w) => w + 1);
              }
            };
            return (
              <div className="space-y-4">
                <p className="font-mono text-xs font-bold text-slate-500">
                  Plano {roundIdx + 1} de {G3_ROUNDS.length}
                </p>
                <div className="bg-white border-2 border-[#0B6E3D]/25 rounded-2xl p-5 space-y-2">
                  <h3 className="text-base font-extrabold text-[#074D2A]">{r.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-700">{r.desc}</p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 pt-1">{r.missing}</p>
                </div>
                <div className="space-y-2.5">
                  {r.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={status === 'correct'}
                      onClick={() => check(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                        selectedIdx === idx
                          ? status === 'correct'
                            ? 'bg-emerald-100 border-[#0B6E3D] text-[#074D2A]'
                            : 'bg-red-100 border-[#DC2626] text-red-900'
                          : 'bg-white border-slate-200 hover:border-[#0B6E3D] text-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <MinigameFeedback
                  status={status}
                  message={feedback}
                  hint={hintText}
                  onRetry={() => {
                    setStatus('idle');
                    setSelectedIdx(null);
                  }}
                  isLast={roundIdx === G3_ROUNDS.length - 1}
                  onNext={() => {
                    if (roundIdx + 1 < G3_ROUNDS.length) {
                      setRoundIdx((i) => i + 1);
                      setSelectedIdx(null);
                      setStatus('idle');
                    } else {
                      finishGame(activeMeta, G3_ROUNDS.length, wrongAttempts, G3_ROUNDS.length);
                    }
                  }}
                />
              </div>
            );
          })()}

          {/* === MINIGAME 4: ENCUENTRA EL ERROR === */}
          {activeMeta?.id === 'encuentra-error' && (() => {
            const r = G4_ROUNDS[roundIdx];
            const check = (idx: number) => {
              setSelectedIdx(idx);
              if (idx === r.correct) {
                soundEngine.playPickup();
                setStatus('correct');
                setFeedback(r.okMsg);
                setCorrectCount((c) => c + 1);
              } else {
                soundEngine.playError();
                setStatus('wrong');
                setFeedback(r.wrongMsg);
                setHintText(r.hint);
                setWrongAttempts((w) => w + 1);
              }
            };
            return (
              <div className="space-y-4">
                <p className="font-mono text-xs font-bold text-slate-500">
                  Inspección {roundIdx + 1} de {G4_ROUNDS.length}
                </p>
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 space-y-2">
                  <h3 className="text-base font-extrabold text-amber-950">{r.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-800">{r.desc}</p>
                </div>
                <div className="space-y-2.5">
                  {r.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={status === 'correct'}
                      onClick={() => check(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                        selectedIdx === idx
                          ? status === 'correct'
                            ? 'bg-emerald-100 border-[#0B6E3D] text-[#074D2A]'
                            : 'bg-red-100 border-[#DC2626] text-red-900'
                          : 'bg-white border-slate-200 hover:border-[#0B6E3D] text-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <MinigameFeedback
                  status={status}
                  message={feedback}
                  hint={hintText}
                  onRetry={() => {
                    setStatus('idle');
                    setSelectedIdx(null);
                  }}
                  isLast={roundIdx === G4_ROUNDS.length - 1}
                  onNext={() => {
                    if (roundIdx + 1 < G4_ROUNDS.length) {
                      setRoundIdx((i) => i + 1);
                      setSelectedIdx(null);
                      setStatus('idle');
                    } else {
                      finishGame(activeMeta, G4_ROUNDS.length, wrongAttempts, G4_ROUNDS.length);
                    }
                  }}
                />
              </div>
            );
          })()}

          {/* === MINIGAME 5: DESAFÍO DE POLEAS === */}
          {activeMeta?.id === 'desafio-poleas' && (() => {
            const r = G5_ROUNDS[roundIdx];
            const effort = Math.round(r.load / strands);
            const testPulley = () => {
              if (effort <= r.maxEffort) {
                soundEngine.playPickup();
                setStatus('correct');
                setFeedback(
                  `¡Logrado! Con ${strands} tramos de cuerda la fuerza aplicada es ${effort} N (menor o igual a ${r.maxEffort} N).`
                );
                setCorrectCount((c) => c + 1);
              } else {
                soundEngine.playError();
                setWrongAttempts((w) => w + 1);
                setStatus('wrong');
                setFeedback(
                  `Con ${strands} tramo(s) el esfuerzo es ${effort} N, pero el estudiante solo puede halar hasta ${r.maxEffort} N.`
                );
                setHintText(r.hint);
              }
            };
            return (
              <div className="space-y-4">
                <p className="font-mono text-xs font-bold text-slate-500">
                  Carga {roundIdx + 1} de {G5_ROUNDS.length}
                </p>
                <div className="bg-white border-2 border-[#0B6E3D]/25 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div>
                    <span className="text-xs text-slate-500 block">Peso de la carga</span>
                    <strong className="font-mono text-xl text-slate-900">{r.load} N</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Límite de fuerza</span>
                    <strong className="font-mono text-xl text-[#D97706]">≤ {r.maxEffort} N</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Esfuerzo actual</span>
                    <strong
                      className={`font-mono text-xl ${
                        effort <= r.maxEffort ? 'text-[#0B6E3D]' : 'text-[#DC2626]'
                      }`}
                    >
                      {effort} N
                    </strong>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">
                    Elige el número de tramos de cuerda en el polipasto:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        disabled={status === 'correct'}
                        onClick={() => {
                          setStrands(n);
                          setStatus('idle');
                        }}
                        className={`px-4 py-2.5 rounded-xl border-2 font-mono text-xs sm:text-sm font-extrabold cursor-pointer ${
                          strands === n
                            ? 'bg-[#0B6E3D] border-[#0B6E3D] text-white'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-[#0B6E3D]'
                        }`}
                      >
                        {n} {n === 1 ? 'tramo' : 'tramos'}
                      </button>
                    ))}
                  </div>
                </div>

                {status !== 'correct' && (
                  <button
                    type="button"
                    onClick={testPulley}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    Probar izaje
                  </button>
                )}

                <MinigameFeedback
                  status={status}
                  message={feedback}
                  hint={hintText}
                  onRetry={() => setStatus('idle')}
                  isLast={roundIdx === G5_ROUNDS.length - 1}
                  onNext={() => {
                    if (roundIdx + 1 < G5_ROUNDS.length) {
                      setRoundIdx((i) => i + 1);
                      setStrands(1);
                      setStatus('idle');
                    } else {
                      finishGame(activeMeta, G5_ROUNDS.length, wrongAttempts, G5_ROUNDS.length);
                    }
                  }}
                />
              </div>
            );
          })()}

          {/* === MINIGAME 6: TRANSMISIÓN CORRECTA === */}
          {activeMeta?.id === 'transmision-correcta' && (() => {
            const r = G6_ROUNDS[roundIdx];
            const checkGears = () => {
              if (drivenTeeth === r.expectedTeeth && useIdler === r.expectedIdler) {
                soundEngine.playPickup();
                setStatus('correct');
                setFeedback(
                  `¡Transmisión exacta! Relación 1:${r.expectedTeeth / r.driverTeeth} con ${
                    useIdler ? 'engranaje loco (mismo sentido)' : 'acoplamiento directo (sentido opuesto)'
                  }.`
                );
                setCorrectCount((c) => c + 1);
              } else {
                soundEngine.playError();
                setWrongAttempts((w) => w + 1);
                setStatus('wrong');
                const dirMsg =
                  useIdler !== r.expectedIdler
                    ? 'El sentido de giro no coincide con lo solicitado.'
                    : 'El número de dientes del engranaje conducido no da la relación de torque pedida.';
                setFeedback(dirMsg);
                setHintText(r.hint);
              }
            };

            return (
              <div className="space-y-4">
                <p className="font-mono text-xs font-bold text-slate-500">
                  Transmisión {roundIdx + 1} de {G6_ROUNDS.length}
                </p>
                <div className="bg-white border-2 border-[#0B6E3D]/25 rounded-2xl p-5 space-y-2">
                  <p className="text-xs font-bold text-[#D97706]">
                    Engranaje motriz fijo: {r.driverTeeth} dientes (giro horario)
                  </p>
                  <p className="text-sm font-bold text-slate-900">{r.goalText}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                    <span className="text-xs font-bold text-slate-700 block">
                      1. Dientes del engranaje de salida:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[10, 20, 30, 40].map((t) => (
                        <button
                          key={t}
                          type="button"
                          disabled={status === 'correct'}
                          onClick={() => {
                            setDrivenTeeth(t);
                            setStatus('idle');
                          }}
                          className={`px-3.5 py-2 rounded-lg border-2 font-mono text-xs font-bold cursor-pointer ${
                            drivenTeeth === t
                              ? 'bg-[#0B6E3D] border-[#0B6E3D] text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          {t} dientes
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                    <span className="text-xs font-bold text-slate-700 block">
                      2. Conexión entre ejes:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={status === 'correct'}
                        onClick={() => {
                          setUseIdler(false);
                          setStatus('idle');
                        }}
                        className={`px-3 py-2 rounded-lg border-2 text-xs font-bold cursor-pointer ${
                          !useIdler
                            ? 'bg-[#0B6E3D] border-[#0B6E3D] text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        Directo (2 ruedas)
                      </button>
                      <button
                        type="button"
                        disabled={status === 'correct'}
                        onClick={() => {
                          setUseIdler(true);
                          setStatus('idle');
                        }}
                        className={`px-3 py-2 rounded-lg border-2 text-xs font-bold cursor-pointer ${
                          useIdler
                            ? 'bg-[#0B6E3D] border-[#0B6E3D] text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        Con engranaje intermedio (3 ruedas)
                      </button>
                    </div>
                  </div>
                </div>

                {status !== 'correct' && (
                  <button
                    type="button"
                    onClick={checkGears}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    Encender motor
                  </button>
                )}

                <MinigameFeedback
                  status={status}
                  message={feedback}
                  hint={hintText}
                  onRetry={() => setStatus('idle')}
                  isLast={roundIdx === G6_ROUNDS.length - 1}
                  onNext={() => {
                    if (roundIdx + 1 < G6_ROUNDS.length) {
                      setRoundIdx((i) => i + 1);
                      setDrivenTeeth(10);
                      setUseIdler(false);
                      setStatus('idle');
                    } else {
                      finishGame(activeMeta, G6_ROUNDS.length, wrongAttempts, G6_ROUNDS.length);
                    }
                  }}
                />
              </div>
            );
          })()}

          {/* === MINIGAME 7: CLASIFICA LAS MÁQUINAS SIMPLES === */}
          {activeMeta?.id === 'clasifica-maquinas' && (() => {
            const current = G7_ITEMS[roundIdx];
            const families = ['Palanca', 'Polea', 'Plano inclinado', 'Cuña', 'Tornillo', 'Rueda y eje'];
            const checkFam = (fam: string) => {
              if (fam === current.family) {
                soundEngine.playPickup();
                setStatus('correct');
                setFeedback(`¡Exacto! "${current.item}" pertenece a la familia: ${current.family}.`);
                setCorrectCount((c) => c + 1);
              } else {
                soundEngine.playError();
                setWrongAttempts((w) => w + 1);
                setStatus('wrong');
                setFeedback(`"${current.item}" no funciona como ${fam}.`);
                setHintText(current.hint);
              }
            };

            return (
              <div className="space-y-4">
                <p className="font-mono text-xs font-bold text-slate-500">
                  Objeto {roundIdx + 1} de {G7_ITEMS.length} · Aciertos: {correctCount}
                </p>
                <div className="bg-white border-2 border-[#0B6E3D]/25 rounded-2xl p-5 text-center space-y-1">
                  <span className="text-xs text-slate-500 font-semibold">
                    ¿A qué máquina simple pertenece?
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#074D2A]">
                    {current.item}
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {families.map((fam) => (
                    <button
                      key={fam}
                      type="button"
                      disabled={status === 'correct'}
                      onClick={() => checkFam(fam)}
                      className="p-3.5 rounded-xl border-2 bg-white border-slate-200 hover:border-[#0B6E3D] text-xs sm:text-sm font-bold text-slate-800 cursor-pointer"
                    >
                      {fam}
                    </button>
                  ))}
                </div>
                <MinigameFeedback
                  status={status}
                  message={feedback}
                  hint={hintText}
                  onRetry={() => setStatus('idle')}
                  isLast={roundIdx === G7_ITEMS.length - 1}
                  onNext={() => {
                    if (roundIdx + 1 < G7_ITEMS.length) {
                      setRoundIdx((i) => i + 1);
                      setStatus('idle');
                    } else {
                      finishGame(activeMeta, G7_ITEMS.length, wrongAttempts, G7_ITEMS.length);
                    }
                  }}
                />
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
