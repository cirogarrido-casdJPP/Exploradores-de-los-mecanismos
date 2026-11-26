import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { MissionDefinition } from '../../game/missionsData';
import { soundEngine } from '../../game/soundEngine';
import { MissionId } from '../../types/game';

interface MissionModalProps {
  mission: MissionDefinition;
  alreadyCompleted: boolean;
  onClose: () => void;
  onCompleteMission: (
    missionId: MissionId,
    xpReward: number,
    coinsReward: number,
    badgeId: string,
    correctCount: number,
    incorrectCount: number,
    totalQuestions: number
  ) => void;
}

type MissionPhase = 'historia' | 'actividad' | 'evaluacion' | 'recompensa';

export function MissionModal({
  mission,
  alreadyCompleted,
  onClose,
  onCompleteMission,
}: MissionModalProps) {
  const [phase, setPhase] = useState<MissionPhase>('historia');

  // === Interactive Activity States for all 8 Missions ===
  // M1: Pulleys
  const [m1System, setM1System] = useState<'fija' | 'movil' | 'polipasto'>('fija');
  const [m1Tested, setM1Tested] = useState(false);

  // M2: Wheelbarrow 2nd-class lever
  const [m2Assignments, setM2Assignments] = useState<{
    rueda: string;
    tolva: string;
    mangos: string;
  }>({ rueda: '', tolva: '', mangos: '' });
  const [m2LoadPos, setM2LoadPos] = useState<number>(60); // 25 (near wheel) to 85 (near hands)
  const [m2Checked, setM2Checked] = useState(false);

  // M3: Inclined plane
  const [m3Length, setM3Length] = useState<number>(4); // meters (height = 3m, load = 300N)
  const [m3Tested, setM3Tested] = useState(false);

  // M4: Wedge
  const [m4Tool, setM4Tool] = useState<'bloque' | 'roma' | 'aguda'>('bloque');
  const [m4Struck, setM4Struck] = useState(false);

  // M5: Screw
  const [m5Pitch, setM5Pitch] = useState<'grueso' | 'fino'>('grueso');
  const [m5Turns, setM5Turns] = useState<number>(0);

  // M6: Gears
  const [m6DriverTeeth, setM6DriverTeeth] = useState<number>(12);
  const [m6DrivenTeeth, setM6DrivenTeeth] = useState<number>(12);
  const [m6Tested, setM6Tested] = useState(false);

  // M7: Wheel & Axle
  const [m7Shape, setM7Shape] = useState<'cuadrada' | 'circular'>('cuadrada');
  const [m7Axle, setM7Axle] = useState<'descentrado' | 'centrado'>('descentrado');
  const [m7Lube, setM7Lube] = useState<'seco' | 'engrasado'>('seco');
  const [m7Tested, setM7Tested] = useState(false);

  // M8: Compound Machine
  const [m8Stage1, setM8Stage1] = useState<string>('');
  const [m8Stage2, setM8Stage2] = useState<string>('');
  const [m8Stage3, setM8Stage3] = useState<string>('');
  const [m8Tested, setM8Tested] = useState(false);

  // === Evaluation Quiz States ===
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizState, setQuizState] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [scoredThisQuestion, setScoredThisQuestion] = useState(false);

  // Check if interactive activity is solved
  const isActivitySolved = (): boolean => {
    switch (mission.id) {
      case 'mision-1-pozo':
        return m1Tested && m1System === 'polipasto';
      case 'mision-2-carretilla':
        return (
          m2Checked &&
          m2Assignments.rueda === 'apoyo' &&
          m2Assignments.tolva === 'resistencia' &&
          m2Assignments.mangos === 'potencia' &&
          m2LoadPos <= 50
        );
      case 'mision-3-montana':
        return m3Tested && Math.round((300 * 3) / m3Length) <= 100;
      case 'mision-4-cuna':
        return m4Struck && m4Tool === 'aguda';
      case 'mision-5-tornillo': {
        const forcePerTurn = m5Pitch === 'fino' ? 120 : 60;
        return m5Turns * forcePerTurn >= 480;
      }
      case 'mision-6-engranajes':
        return m6Tested && m6DrivenTeeth / m6DriverTeeth >= 2;
      case 'mision-7-ruedas':
        return (
          m7Tested &&
          m7Shape === 'circular' &&
          m7Axle === 'centrado' &&
          m7Lube === 'engrasado'
        );
      case 'mision-8-invento':
        return (
          m8Tested &&
          m8Stage1 === 'manivela' &&
          m8Stage2 === 'engranajes' &&
          m8Stage3 === 'polipasto'
        );
    }
  };

  const renderInteractiveActivity = () => {
    switch (mission.id) {
      case 'mision-1-pozo': {
        const strands = m1System === 'fija' ? 1 : m1System === 'movil' ? 2 : 4;
        const requiredForce = Math.round(400 / strands);
        const success = m1Tested && requiredForce <= 120;
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'fija' as const, label: '1 Polea Fija', desc: '1 tramo · 400 N' },
                { id: 'movil' as const, label: 'Polea Móvil', desc: '2 tramos · 200 N' },
                { id: 'polipasto' as const, label: 'Polipasto (4 poleas)', desc: '4 tramos · 100 N' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setM1System(opt.id);
                    setM1Tested(false);
                  }}
                  className={`p-3 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                    m1System === opt.id
                      ? 'bg-emerald-50 border-[#0B6E3D] text-[#074D2A]'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-extrabold">{opt.label}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <svg viewBox="0 0 220 130" className="w-56 h-32 shrink-0">
                <rect x="20" y="10" width="180" height="8" rx="3" fill="#78350F" />
                <line x1="110" y1="18" x2="110" y2={success ? 42 : 85} stroke="#D97706" strokeWidth="3" />
                <circle cx="110" cy="24" r="10" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
                {strands >= 2 && (
                  <circle cx="110" cy={success ? 38 : 74} r="8" fill="#0B6E3D" stroke="#074D2A" strokeWidth="2" />
                )}
                {strands === 4 && (
                  <>
                    <circle cx="92" cy="24" r="7" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
                    <circle cx="128" cy={success ? 38 : 74} r="7" fill="#0B6E3D" stroke="#074D2A" strokeWidth="2" />
                  </>
                )}
                <rect x="92" y={success ? 46 : 86} width="36" height="24" rx="4" fill="#0284C7" />
                <text x="110" y={success ? 62 : 102} textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">
                  400 N
                </text>
              </svg>
              <div className="space-y-2 text-xs flex-1">
                <p>
                  Fuerza necesaria: <strong className="font-mono text-sm">{requiredForce} N</strong>{' '}
                  (Límite máximo: <strong className="font-mono">120 N</strong>)
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setM1Tested(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] cursor-pointer"
                >
                  Probar levantar el balde
                </button>
                {m1Tested && (
                  <p className={`font-semibold ${success ? 'text-emerald-700' : 'text-[#DC2626]'}`}>
                    {success
                      ? '¡Excelente! Con 4 tramos de cuerda solo necesitas 100 N y el balde sube sin dificultad.'
                      : `Fallas al halar: ${requiredForce} N supera los 120 N máximos. Pista: necesitas dividir la carga entre más tramos de cuerda.`}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      }

      case 'mision-2-carretilla': {
        const forceN = Math.round((400 * m2LoadPos) / 100);
        const labelsCorrect =
          m2Assignments.rueda === 'apoyo' &&
          m2Assignments.tolva === 'resistencia' &&
          m2Assignments.mangos === 'potencia';
        const passed = m2Checked && labelsCorrect && m2LoadPos <= 50;

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">1. Rueda delantera</label>
                <select
                  value={m2Assignments.rueda}
                  onChange={(e) => {
                    setM2Assignments((p) => ({ ...p, rueda: e.target.value }));
                    setM2Checked(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="">Selecciona función...</option>
                  <option value="apoyo">Punto de apoyo (Fulcro)</option>
                  <option value="resistencia">Resistencia (Carga)</option>
                  <option value="potencia">Potencia (Fuerza)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">2. Tolva central</label>
                <select
                  value={m2Assignments.tolva}
                  onChange={(e) => {
                    setM2Assignments((p) => ({ ...p, tolva: e.target.value }));
                    setM2Checked(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="">Selecciona función...</option>
                  <option value="apoyo">Punto de apoyo (Fulcro)</option>
                  <option value="resistencia">Resistencia (Carga)</option>
                  <option value="potencia">Potencia (Fuerza)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">3. Mangos traseros</label>
                <select
                  value={m2Assignments.mangos}
                  onChange={(e) => {
                    setM2Assignments((p) => ({ ...p, mangos: e.target.value }));
                    setM2Checked(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="">Selecciona función...</option>
                  <option value="apoyo">Punto de apoyo (Fulcro)</option>
                  <option value="resistencia">Resistencia (Carga)</option>
                  <option value="potencia">Potencia (Fuerza)</option>
                </select>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex justify-between font-bold">
                <span>Posición de la carga respecto a la rueda (meta: ≤ 200 N)</span>
                <span className="font-mono text-[#0B6E3D]">Esfuerzo: {forceN} N</span>
              </div>
              <input
                type="range"
                min={25}
                max={85}
                value={m2LoadPos}
                onChange={(e) => {
                  setM2LoadPos(Number(e.target.value));
                  setM2Checked(false);
                }}
                className="casd-slider"
              />
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Cerca de la rueda (menor brazo de resistencia)</span>
                <span>Cerca de tus manos</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setM2Checked(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                Comprobar carretilla
              </button>
              {m2Checked && (
                <p className={`font-semibold ${passed ? 'text-emerald-700' : 'text-[#DC2626]'}`}>
                  {passed
                    ? '¡Perfecto! La carretilla es palanca de 2do género y al acercar la carga a la rueda levantas con la mitad de esfuerzo.'
                    : !labelsCorrect
                      ? 'Revisa las 3 partes: la rueda apoya en el suelo, la tolva lleva la resistencia y tus manos aplican la potencia.'
                      : 'Las partes son correctas, pero la carga está muy lejos de la rueda (> 200 N). ¡Acércala más hacia la izquierda!'}
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'mision-3-montana': {
        const force = Math.round((300 * 3) / m3Length);
        const ok = m3Tested && force <= 100;
        return (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex justify-between font-bold">
                <span>Longitud de la rampa (Altura fija: 3 m · Carga: 300 N)</span>
                <span className="font-mono text-[#0B6E3D]">
                  {m3Length} m → Fuerza: {force} N
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={14}
                value={m3Length}
                onChange={(e) => {
                  setM3Length(Number(e.target.value));
                  setM3Tested(false);
                }}
                className="casd-slider"
              />
              <svg viewBox="0 0 260 95" className="w-full max-w-md h-24 mx-auto">
                <polygon
                  points={`20,85 ${20 + m3Length * 15},85 ${20 + m3Length * 15},25`}
                  fill="#D6A665"
                  stroke="#92400E"
                  strokeWidth="2"
                />
                <rect
                  x={ok ? 20 + m3Length * 15 - 26 : 30}
                  y={ok ? 10 : 62}
                  width="20"
                  height="16"
                  fill="#0B6E3D"
                  rx="2"
                />
                <text x="235" y="55" fontSize="9" fill="#334155" fontWeight="bold">
                  3 m
                </text>
              </svg>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setM3Tested(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                Probar subida por la rampa
              </button>
              {m3Tested && (
                <p className={`font-semibold ${ok ? 'text-emerald-700' : 'text-[#DC2626]'}`}>
                  {ok
                    ? `¡Subida lograda! Con ${m3Length} m de largo, la fuerza bajó a ${force} N (≤ 100 N).`
                    : `La rampa es muy empinada (${force} N > 100 N). Pista: alarga la rampa a 9 metros o más.`}
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'mision-4-cuna': {
        const splitForce = m4Tool === 'aguda' ? 420 : m4Tool === 'roma' ? 190 : 80;
        const ok = m4Struck && m4Tool === 'aguda';
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'bloque' as const, name: 'Bloque plano (90°)', note: 'Sin filo inclinado' },
                { id: 'roma' as const, name: 'Cuña gruesa (60°)', note: 'Poca penetración' },
                { id: 'aguda' as const, name: 'Hacha / Cuña aguda (20°)', note: 'Doble plano fino' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setM4Tool(t.id);
                    setM4Struck(false);
                  }}
                  className={`p-3 rounded-xl border-2 text-left cursor-pointer ${
                    m4Tool === t.id
                      ? 'bg-emerald-50 border-[#0B6E3D] text-[#074D2A]'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="font-extrabold">{t.name}</p>
                  <p className="text-[11px] text-slate-600">{t.note}</p>
                </button>
              ))}
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <p>
                Fuerza lateral generada al golpear:{' '}
                <strong className="font-mono text-sm">{splitForce} N</strong> (Necesaria para
                partir: <strong className="font-mono">350 N</strong>)
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setM4Struck(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                Golpear tronco con la herramienta
              </button>
              {m4Struck && (
                <p className={`font-semibold ${ok ? 'text-emerald-700' : 'text-[#DC2626]'}`}>
                  {ok
                    ? '¡CRACK! La cuña aguda multiplicó el golpe en dos potentes fuerzas laterales y partió el tronco.'
                    : 'El tronco resistió. Pista: elige la cuña más aguda y delgada para concentrar la presión.'}
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'mision-5-tornillo': {
        const forcePerTurn = m5Pitch === 'fino' ? 120 : 60;
        const totalForce = m5Turns * forcePerTurn;
        const ok = totalForce >= 480;
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'grueso' as const, name: 'Rosca gruesa (12 mm)', note: '+60 N por vuelta' },
                { id: 'fino' as const, name: 'Rosca fina (4 mm)', note: '+120 N por vuelta' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setM5Pitch(p.id);
                    setM5Turns(0);
                  }}
                  className={`p-3 rounded-xl border-2 text-left cursor-pointer ${
                    m5Pitch === p.id
                      ? 'bg-emerald-50 border-[#0B6E3D] text-[#074D2A]'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="font-extrabold">{p.name}</p>
                  <p className="text-[11px] text-slate-600">{p.note}</p>
                </button>
              ))}
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  Vueltas aplicadas: <strong className="font-mono">{m5Turns} / 5</strong>
                </span>
                <span>
                  Fuerza de sujeción: <strong className="font-mono text-[#0B6E3D]">{totalForce} N</strong> (Meta: 480 N)
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={m5Turns >= 5}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setM5Turns((t) => Math.min(5, t + 1));
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] disabled:opacity-50 cursor-pointer"
                >
                  Girar manivela (+1 vuelta)
                </button>
                <button
                  type="button"
                  onClick={() => setM5Turns(0)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold cursor-pointer"
                >
                  Aflojar
                </button>
              </div>
              {m5Turns === 5 && !ok && (
                <p className="text-[#DC2626] font-semibold">
                  Llegaste a 5 vueltas pero con rosca gruesa solo alcanzas {totalForce} N. Pista: usa rosca fina para multiplicar más la fuerza!
                </p>
              )}
              {ok && (
                <p className="text-emerald-700 font-semibold">
                  ¡Pieza sujetada firmemente con {totalForce} N gracias al paso fino del tornillo!
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'mision-6-engranajes': {
        const ratio = Number((m6DrivenTeeth / m6DriverTeeth).toFixed(2));
        const ok = m6Tested && ratio >= 2;
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Engranaje Motriz (Entrada)</label>
                <select
                  value={m6DriverTeeth}
                  onChange={(e) => {
                    setM6DriverTeeth(Number(e.target.value));
                    setM6Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value={8}>8 dientes (Pequeño)</option>
                  <option value={12}>12 dientes (Mediano)</option>
                  <option value={16}>16 dientes (Grande)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Engranaje Conducido (Salida)</label>
                <select
                  value={m6DrivenTeeth}
                  onChange={(e) => {
                    setM6DrivenTeeth(Number(e.target.value));
                    setM6Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value={12}>12 dientes</option>
                  <option value={24}>24 dientes</option>
                  <option value={32}>32 dientes</option>
                </select>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <p>
                Multiplicación de torque actual:{' '}
                <strong className="font-mono text-sm text-[#0B6E3D]">{ratio}×</strong> (Meta: ≥ 2.0×)
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setM6Tested(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                Encender transmisión
              </button>
              {m6Tested && (
                <p className={`font-semibold ${ok ? 'text-emerald-700' : 'text-[#DC2626]'}`}>
                  {ok
                    ? `¡Fábrica en marcha! El engranaje motriz gira en sentido horario y el conducido en sentido antihorario con ${ratio}× más fuerza.`
                    : `La relación ${ratio}× es insuficiente para mover la prensa. Pista: usa un engranaje pequeño como motriz y uno al menos el doble de grande como conducido.`}
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'mision-7-ruedas': {
        let dragForce = 350;
        if (m7Shape === 'circular') dragForce -= 180;
        if (m7Axle === 'centrado') dragForce -= 70;
        if (m7Lube === 'engrasado') dragForce -= 40;
        const ok =
          m7Tested &&
          m7Shape === 'circular' &&
          m7Axle === 'centrado' &&
          m7Lube === 'engrasado';
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Forma de rueda</label>
                <select
                  value={m7Shape}
                  onChange={(e) => {
                    setM7Shape(e.target.value as 'cuadrada' | 'circular');
                    setM7Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="cuadrada">Cuadrada</option>
                  <option value="circular">Circular</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Posición del eje</label>
                <select
                  value={m7Axle}
                  onChange={(e) => {
                    setM7Axle(e.target.value as 'descentrado' | 'centrado');
                    setM7Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="descentrado">Descentrado</option>
                  <option value="centrado">Centrado exacto</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Rodamientos</label>
                <select
                  value={m7Lube}
                  onChange={(e) => {
                    setM7Lube(e.target.value as 'seco' | 'engrasado');
                    setM7Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="seco">Eje oxidado y seco</option>
                  <option value="engrasado">Eje engrasado</option>
                </select>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <p>
                Fuerza necesaria para mover la carga de 500 N:{' '}
                <strong className="font-mono text-sm text-[#0B6E3D]">{dragForce} N</strong> (Meta: ≤ 80 N)
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setM7Tested(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                Probar carro de transporte
              </button>
              {m7Tested && (
                <p className={`font-semibold ${ok ? 'text-emerald-700' : 'text-[#DC2626]'}`}>
                  {ok
                    ? '¡Carro rodando suavemente con solo 60 N de esfuerzo!'
                    : 'El carro presenta demasiada fricción o saltos. Asegúrate de usar ruedas circulares, eje centrado y rodamientos engrasados.'}
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'mision-8-invento': {
        const ok =
          m8Tested &&
          m8Stage1 === 'manivela' &&
          m8Stage2 === 'engranajes' &&
          m8Stage3 === 'polipasto';
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Etapa 1 · Entrada manual</label>
                <select
                  value={m8Stage1}
                  onChange={(e) => {
                    setM8Stage1(e.target.value);
                    setM8Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="">Elegir mecanismo...</option>
                  <option value="cuna">Cuña de hierro</option>
                  <option value="manivela">Manivela (Rueda y eje)</option>
                  <option value="rampa">Rampa fija</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Etapa 2 · Multiplicador de torque</label>
                <select
                  value={m8Stage2}
                  onChange={(e) => {
                    setM8Stage2(e.target.value);
                    setM8Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="">Elegir mecanismo...</option>
                  <option value="engranajes">Tren de engranajes</option>
                  <option value="cuna">Cuña plana</option>
                  <option value="resorte">Tope de madera</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Etapa 3 · Elevación vertical</label>
                <select
                  value={m8Stage3}
                  onChange={(e) => {
                    setM8Stage3(e.target.value);
                    setM8Tested(false);
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="">Elegir mecanismo...</option>
                  <option value="polipasto">Polipasto (Poleas)</option>
                  <option value="cuna">Cincel de corte</option>
                  <option value="plano">Plano horizontal</option>
                </select>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setM8Tested(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                Activar Grúa Compuesta CASD
              </button>
              {m8Tested && (
                <p className={`font-semibold ${ok ? 'text-emerald-700' : 'text-[#DC2626]'}`}>
                  {ok
                    ? '¡Éxito total! Manivela → Engranajes → Polipasto transmitieron la potencia en cadena y elevaron el módulo del laboratorio.'
                    : 'La cadena mecánica no logra transmitir o elevar la carga. Pista: necesitas entrada giratoria (Manivela), transmisión dentada (Engranajes) y elevación por cuerda (Polipasto).'}
                </p>
              )}
            </div>
          </div>
        );
      }
    }
  };

  const currentQuestion = mission.quiz[quizIdx];

  const handleCheckQuizAnswer = () => {
    if (selectedOpt === null) return;
    if (selectedOpt === currentQuestion.correctIndex) {
      soundEngine.playPickup();
      if (!scoredThisQuestion) {
        setCorrectAnswers((c) => c + 1);
        setScoredThisQuestion(true);
      }
      setQuizState('correct');
    } else {
      soundEngine.playUiClick();
      setWrongAttempts((w) => w + 1);
      setQuizState('wrong');
    }
  };

  const handleNextQuizStep = () => {
    if (quizIdx + 1 < mission.quiz.length) {
      setQuizIdx((i) => i + 1);
      setSelectedOpt(null);
      setQuizState('idle');
      setScoredThisQuestion(false);
    } else {
      soundEngine.playLevelUp();
      onCompleteMission(
        mission.id,
        mission.rewardXp,
        mission.rewardCoins,
        mission.badgeId,
        correctAnswers,
        wrongAttempts,
        mission.quiz.length
      );
      setPhase('recompensa');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-7 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#D6A665] pb-3">
          <div>
            <p className="text-xs font-bold text-[#0B6E3D]">
              {mission.locationLabel} · Tema: {mission.topic}
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#074D2A] mt-0.5">
              {mission.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-amber-100 text-slate-700 cursor-pointer"
            aria-label="Cerrar misión"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Phase Indicator */}
        <div className="grid grid-cols-4 gap-2 text-[11px] font-bold">
          {[
            { id: 'historia', label: '1. Historia' },
            { id: 'actividad', label: '2. Desafío' },
            { id: 'evaluacion', label: '3. Evaluación' },
            { id: 'recompensa', label: '4. Premio' },
          ].map((step) => (
            <div
              key={step.id}
              className={`py-1.5 px-2 rounded-lg text-center ${
                phase === step.id
                  ? 'bg-[#0B6E3D] text-white'
                  : 'bg-white border border-slate-200 text-slate-500'
              }`}
            >
              {step.label}
            </div>
          ))}
        </div>

        {phase === 'historia' && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
              <p className="text-xs font-bold text-[#D97706]">
                {mission.npcName} ({mission.npcRole}) solicita tu ayuda:
              </p>
              <p className="text-sm text-slate-800 leading-relaxed">{mission.storyIntro}</p>
              <p className="text-xs font-semibold text-[#074D2A] bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                Problema a resolver: {mission.problemStatement}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <h3 className="text-sm font-extrabold text-[#0B6E3D]">{mission.conceptTitle}</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {mission.conceptExplanation}
              </p>
              <p className="text-xs font-mono font-bold text-slate-800 bg-slate-50 rounded-lg px-3 py-2 mt-2">
                {mission.conceptFormula}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPhase('actividad')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Ir a la actividad práctica
              </button>
            </div>
          </div>
        )}

        {phase === 'actividad' && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
              <p className="text-xs font-bold text-slate-600">{mission.problemStatement}</p>
              {renderInteractiveActivity()}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPhase('historia')}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              >
                Ver explicación
              </button>
              <button
                type="button"
                disabled={!isActivitySolved()}
                onClick={() => setPhase('evaluacion')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-bold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                Continuar a evaluación corta
              </button>
            </div>
          </div>
        )}

        {phase === 'evaluacion' && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Evaluación corta de la misión</span>
              <span className="font-mono">
                Pregunta {quizIdx + 1} de {mission.quiz.length}
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-900">{currentQuestion.prompt}</h3>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isPicked = selectedOpt === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quizState === 'correct'}
                    onClick={() => {
                      setSelectedOpt(idx);
                      if (quizState === 'wrong') setQuizState('idle');
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      isPicked
                        ? quizState === 'correct'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : quizState === 'wrong'
                            ? 'bg-red-50 border-red-400 text-red-900'
                            : 'bg-emerald-50 border-[#0B6E3D] text-[#074D2A]'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizState === 'wrong' && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs space-y-1.5 text-red-900">
                <p className="font-bold flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 shrink-0" /> Respuesta incorrecta — ¡Inténtalo de nuevo!
                </p>
                <p>
                  <strong>Por qué:</strong> {currentQuestion.wrongExplanation}
                </p>
                <p className="text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2 flex items-start gap-1.5">
                  <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Pista:</strong> {currentQuestion.hint}
                  </span>
                </p>
              </div>
            )}

            {quizState === 'correct' && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs space-y-1 text-emerald-900">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> ¡Correcto!
                </p>
                <p>{currentQuestion.correctExplanation}</p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              {quizState !== 'correct' ? (
                <button
                  type="button"
                  disabled={selectedOpt === null}
                  onClick={handleCheckQuizAnswer}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs sm:text-sm font-bold hover:bg-[#074D2A] disabled:opacity-50 cursor-pointer"
                >
                  {quizState === 'wrong' ? (
                    <>
                      <RotateCcw className="w-4 h-4" /> Volver a intentar
                    </>
                  ) : (
                    'Comprobar respuesta'
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuizStep}
                  className="px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  {quizIdx + 1 < mission.quiz.length ? 'Siguiente pregunta' : 'Reclamar recompensa'}
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'recompensa' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#FDFCE6] border-2 border-[#D97706] text-[#D97706] flex items-center justify-center mx-auto">
              <Award className="w-9 h-9" />
            </div>
            <h3 className="text-xl font-extrabold text-[#074D2A]">
              {alreadyCompleted ? '¡Misión repasada con éxito!' : '¡Misión Completada!'}
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Resolviste el desafío de <strong>{mission.topic}</strong> y tus resultados académicos
              quedaron registrados automáticamente en <strong>Mi progreso</strong>.
            </p>
            <div className="flex flex-wrap justify-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-[#0B6E3D] px-3.5 py-2 rounded-xl">
                <Sparkles className="w-4 h-4" />+{alreadyCompleted ? Math.round(mission.rewardXp * 0.25) : mission.rewardXp} XP
              </span>
              <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-[#B45309] px-3.5 py-2 rounded-xl">
                <Coins className="w-4 h-4" />+{alreadyCompleted ? Math.round(mission.rewardCoins * 0.25) : mission.rewardCoins} monedas
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] cursor-pointer"
            >
              Continuar explorando el valle
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
