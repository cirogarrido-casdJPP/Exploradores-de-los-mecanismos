import { useState } from 'react';
import { Trash2, CheckCircle2, FlaskConical } from 'lucide-react';
import { LabTrial } from '../../types/app';
import { LeverSim } from '../simulations/LeverSim';
import { PulleySim } from '../simulations/PulleySim';
import { InclinedPlaneSim } from '../simulations/InclinedPlaneSim';
import { GearsSim } from '../simulations/GearsSim';
import { SafeImage } from '../common/SafeImage';
import { APP_ASSETS } from '../../data/assets';

type LabBenchId = 'palanca' | 'polea' | 'rampa' | 'engranajes';

interface VirtualLabViewProps {
  completedExperiments: string[];
  onCompleteExperiment: (experimentId: string, badgeId: string) => void;
}

interface LabBenchMeta {
  id: LabBenchId;
  title: string;
  badgeId: string;
  goal: string;
  reflectionQuestion: string;
  reflectionOptions: string[];
  correctReflectionIndex: number;
  reflectionExplanation: string;
}

const BENCHES: LabBenchMeta[] = [
  {
    id: 'palanca',
    title: 'Experimento 1: Equilibrio en Palancas',
    badgeId: 'badge-lab-palanca',
    goal: 'Arrastra el punto de apoyo (fulcro), modifica la carga y registra al menos dos pruebas para comparar qué brazo requiere menos fuerza.',
    reflectionQuestion:
      'Al observar tus pruebas registradas, ¿qué sucede con la fuerza mínima necesaria cuando acercas el punto de apoyo hacia la carga?',
    reflectionOptions: [
      'Disminuye la fuerza necesaria porque aumenta el brazo de potencia',
      'Aumenta la fuerza necesaria al doble',
      'No cambia en absoluto',
    ],
    correctReflectionIndex: 0,
    reflectionExplanation:
      '¡Excelente análisis! Acercar el fulcro a la carga acorta el brazo de resistencia y alarga tu brazo de potencia.',
  },
  {
    id: 'polea',
    title: 'Experimento 2: Comparación de Poleas y Polipastos',
    badgeId: 'badge-lab-polea',
    goal: 'Prueba levantar la misma carga de 80 kg con una polea fija y luego con un polipasto de 4 tramos. Registra ambas pruebas.',
    reflectionQuestion:
      'Si el polipasto de 4 tramos divide tu esfuerzo entre 4, ¿qué ocurre con la cantidad de cuerda que debes recoger?',
    reflectionOptions: [
      'Recoges 4 veces menos cuerda',
      'Recoges 4 veces más cuerda para subir la carga la misma altura',
      'La cuerda no se mueve',
    ],
    correctReflectionIndex: 1,
    reflectionExplanation:
      '¡Correcto! En física, ahorrar fuerza siempre implica recorrer proporcionalmente más distancia con la cuerda.',
  },
  {
    id: 'rampa',
    title: 'Experimento 3: Inclinación del Plano Inclinado',
    badgeId: 'badge-lab-rampa',
    goal: 'Cambia la longitud y altura de la rampa, sube la caja y compara la fuerza en rampa contra el peso vertical.',
    reflectionQuestion:
      'Para subir una caja pesada a una plataforma de 2 metros de altura haciendo la menor fuerza posible, ¿qué debes hacer?',
    reflectionOptions: [
      'Usar una rampa más corta y empinada',
      'Usar una rampa más larga para reducir el ángulo de inclinación',
      'Duplicar el peso de la caja',
    ],
    correctReflectionIndex: 1,
    reflectionExplanation:
      '¡Muy bien! Una rampa más larga suaviza la pendiente y reduce la fuerza paralela requerida.',
  },
  {
    id: 'engranajes',
    title: 'Experimento 4: Velocidad y Giro en Engranajes',
    badgeId: 'badge-lab-engranajes',
    goal: 'Conecta 2 o 3 engranajes o cambia a cadena/correa. Registra cómo varían las RPM y el sentido de giro.',
    reflectionQuestion:
      'Cuando conectas un engranaje motriz de 12 dientes con un conducido de 24 dientes, ¿cómo es el movimiento del conducido?',
    reflectionOptions: [
      'Gira a la mitad de velocidad (RPM) y en sentido contrario',
      'Gira al doble de velocidad y en el mismo sentido',
      'Gira igual de rápido',
    ],
    correctReflectionIndex: 0,
    reflectionExplanation:
      '¡Análisis perfecto! Un engranaje más grande gira más lento (relación 2:1) e invierte el sentido al engranar directamente.',
  },
];

export function VirtualLabView({
  completedExperiments,
  onCompleteExperiment,
}: VirtualLabViewProps) {
  const [activeBench, setActiveBench] = useState<LabBenchId>('palanca');
  const [trialsByBench, setTrialsByBench] = useState<Record<LabBenchId, LabTrial[]>>({
    palanca: [],
    polea: [],
    rampa: [],
    engranajes: [],
  });
  const [reflectionChoice, setReflectionChoice] = useState<Record<LabBenchId, number | undefined>>({
    palanca: undefined,
    polea: undefined,
    rampa: undefined,
    engranajes: undefined,
  });

  const bench = BENCHES.find((b) => b.id === activeBench) ?? BENCHES[0];
  const trials = trialsByBench[activeBench];
  const selectedRef = reflectionChoice[activeBench];
  const isBenchDone = completedExperiments.includes(activeBench);

  const handleRecordTrial = (trial: LabTrial) => {
    setTrialsByBench((prev) => ({
      ...prev,
      [activeBench]: [trial, ...prev[activeBench]].slice(0, 6),
    }));
  };

  const handleClearTrials = () => {
    setTrialsByBench((prev) => ({
      ...prev,
      [activeBench]: [],
    }));
  };

  const handleReflectionSelect = (idx: number) => {
    setReflectionChoice((prev) => ({ ...prev, [activeBench]: idx }));
    if (idx === bench.correctReflectionIndex) {
      onCompleteExperiment(bench.id, bench.badgeId);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Lab Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#074D2A]">
            <FlaskConical className="w-4 h-4" />
            <span>Laboratorio Virtual CASD · Experimentación libre</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Experimenta, registra pruebas y compara resultados
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Modifica masas, distancias, ángulos y dientes de engranajes. Usa el botón{' '}
            <strong>Registrar prueba</strong> dentro de cada simulador para guardar tus mediciones y
            comparar resultados reales.
          </p>
          <div className="pt-2 flex flex-wrap gap-2">
            {BENCHES.map((b) => {
              const active = b.id === activeBench;
              const done = completedExperiments.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveBench(b.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                      : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{b.title.replace(/Experimento \d+: /, '')}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
          <SafeImage
            src={APP_ASSETS.labWorkbench}
            alt="Banco de trabajo del laboratorio virtual de mecanismos"
            fallbackTitle="Banco de pruebas CASD"
            className="w-full h-40 object-cover"
          />
        </div>
      </div>

      {/* Active Bench Objective */}
      <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#0B6E3D]">{bench.title}</h2>
          <p className="text-xs text-slate-700 mt-0.5">{bench.goal}</p>
        </div>
        <span className="font-mono tabular-nums text-xs font-semibold text-[#0B6E3D]">
          {completedExperiments.length}/4 experimentos completados
        </span>
      </div>

      {/* Interactive Simulation */}
      <div>
        {activeBench === 'palanca' && <LeverSim onRecordTrial={handleRecordTrial} />}
        {activeBench === 'polea' && <PulleySim onRecordTrial={handleRecordTrial} />}
        {activeBench === 'rampa' && <InclinedPlaneSim onRecordTrial={handleRecordTrial} />}
        {activeBench === 'engranajes' && <GearsSim onRecordTrial={handleRecordTrial} />}
      </div>

      {/* Comparison Table + Reflection Question */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Tabla comparativa de pruebas</h3>
              <p className="text-xs text-slate-500">
                Haz clic en &ldquo;Registrar&rdquo; dentro del simulador para comparar configuraciones.
              </p>
            </div>
            {trials.length > 0 && (
              <button
                type="button"
                onClick={handleClearTrials}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpiar
              </button>
            )}
          </div>

          {trials.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center text-xs text-slate-500">
              Aún no hay pruebas registradas en este banco. Cambia un parámetro y presiona{' '}
              <strong>Registrar prueba</strong> para comparar resultados.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Configuración</th>
                    <th className="py-2 pr-3 font-semibold">Parámetros</th>
                    <th className="py-2 font-semibold">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {trials.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 pr-3 font-sans font-semibold text-slate-900">{t.label}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{t.summary}</td>
                      <td className="py-2.5 font-semibold text-[#0B6E3D]">{t.resultValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Reflection Question Card */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">Pregunta de reflexión</h3>
            {isBenchDone && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> Insignia ganada (+80 XP)
              </span>
            )}
          </div>
          <p className="text-sm text-slate-700 font-medium">{bench.reflectionQuestion}</p>

          <div className="space-y-2">
            {bench.reflectionOptions.map((opt, idx) => {
              const isSelected = selectedRef === idx;
              const isRight = idx === bench.correctReflectionIndex;
              let style = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-[#074D2A]';
              if (isSelected) {
                style = isRight
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : 'bg-red-50 border-red-400 text-red-900';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleReflectionSelect(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedRef !== undefined && (
            <p
              className={`text-xs rounded-xl p-3 border ${
                selectedRef === bench.correctReflectionIndex
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {selectedRef === bench.correctReflectionIndex
                ? bench.reflectionExplanation
                : 'Observa las mediciones en el simulador e intenta analizar qué variable aumentó o disminuyó.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
