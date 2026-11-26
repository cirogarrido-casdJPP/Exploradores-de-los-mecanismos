import { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Hammer,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {
  CONSTRUCTION_CHALLENGES,
  WORKSHOP_PARTS,
  WorkshopPartDef,
} from '../../game/missionsData';
import { soundEngine } from '../../game/soundEngine';
import { WorkshopPartId } from '../../types/game';

interface WorkshopBuilderModalProps {
  completedConstructions: string[];
  onClose: () => void;
  onCompleteConstruction: (
    challengeId: string,
    xpReward: number,
    coinsReward: number,
    attempts: number
  ) => void;
}

function PartSvgIcon({ partId, active = false }: { partId: WorkshopPartId; active?: boolean }) {
  const spinClass = active ? 'animate-spin' : '';
  switch (partId) {
    case 'palanca':
      return (
        <svg viewBox="0 0 64 44" className="w-14 h-10">
          <polygon points="32,24 24,38 40,38" fill="#0B6E3D" />
          <g className={active ? 'origin-center animate-bounce' : ''}>
            <line x1="8" y1="22" x2="56" y2="18" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
            <circle cx="13" cy="18" r="5" fill="#D97706" />
          </g>
        </svg>
      );
    case 'polea':
      return (
        <svg viewBox="0 0 64 44" className="w-14 h-10">
          <line x1="20" y1="4" x2="44" y2="4" stroke="#334155" strokeWidth="3" />
          <line x1="32" y1="4" x2="32" y2="16" stroke="#334155" strokeWidth="2" />
          <circle cx="32" cy="17" r="9" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
          <circle cx="32" cy="17" r="3" fill="#FDFCE6" />
          <line x1="23" y1="17" x2="23" y2="36" stroke="#D97706" strokeWidth="2" />
          <line x1="41" y1="17" x2="41" y2="32" stroke="#D97706" strokeWidth="2" />
          <rect
            x="17"
            y={active ? '28' : '33'}
            width="12"
            height="9"
            rx="2"
            fill="#92400E"
            className="transition-all duration-500"
          />
        </svg>
      );
    case 'engranaje':
      return (
        <svg viewBox="0 0 64 44" className="w-14 h-10">
          <g className={spinClass} style={{ transformOrigin: '24px 22px', animationDuration: '3s' }}>
            <circle cx="24" cy="22" r="11" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <circle cx="24" cy="22" r="4" fill="#FDFCE6" />
          </g>
          <g className={spinClass} style={{ transformOrigin: '43px 22px', animationDuration: '4s', animationDirection: 'reverse' }}>
            <circle cx="43" cy="22" r="8" fill="#0B6E3D" stroke="#064E3B" strokeWidth="2" />
            <circle cx="43" cy="22" r="3" fill="#FDFCE6" />
          </g>
        </svg>
      );
    case 'rueda_eje':
      return (
        <svg viewBox="0 0 64 44" className="w-14 h-10">
          <g className={spinClass} style={{ transformOrigin: '32px 22px', animationDuration: '2.5s' }}>
            <circle cx="32" cy="22" r="14" fill="none" stroke="#7C3AED" strokeWidth="4" />
            <line x1="32" y1="8" x2="32" y2="36" stroke="#7C3AED" strokeWidth="2" />
            <line x1="18" y1="22" x2="46" y2="22" stroke="#7C3AED" strokeWidth="2" />
          </g>
          <circle cx="32" cy="22" r="4" fill="#0F172A" />
        </svg>
      );
    case 'tornillo':
      return (
        <svg viewBox="0 0 64 44" className="w-14 h-10">
          <rect x="20" y="6" width="24" height="6" rx="2" fill="#475569" />
          <rect x="27" y="12" width="10" height="26" fill="#94A3B8" />
          <path
            d="M26 16 L38 19 M26 22 L38 25 M26 28 L38 31 M26 34 L38 37"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cuna':
      return (
        <svg viewBox="0 0 64 44" className="w-14 h-10">
          <polygon
            points="18,10 46,10 32,38"
            fill="#B91C1C"
            stroke="#7F1D1D"
            strokeWidth="2"
          />
          <line x1="32" y1="3" x2="32" y2="10" stroke="#0F172A" strokeWidth="3" />
        </svg>
      );
    case 'plano_inclinado':
      return (
        <svg viewBox="0 0 64 44" className="w-14 h-10">
          <polygon points="10,36 54,36 54,14" fill="#65A30D" stroke="#3F6212" strokeWidth="2" />
          <rect
            x={active ? '34' : '16'}
            y={active ? '14' : '24'}
            width="10"
            height="10"
            rx="1.5"
            fill="#D97706"
            transform="rotate(-24 30 24)"
            className="transition-all duration-700"
          />
        </svg>
      );
  }
}

export function WorkshopBuilderModal({
  completedConstructions,
  onClose,
  onCompleteConstruction,
}: WorkshopBuilderModalProps) {
  const [mode, setMode] = useState<'retos' | 'libre'>('retos');
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [slots, setSlots] = useState<(WorkshopPartId | null)[]>([null, null, null]);
  const [selectedPart, setSelectedPart] = useState<WorkshopPartId | null>(null);
  const [testResult, setTestResult] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const [attempts, setAttempts] = useState(0);

  const challenge = CONSTRUCTION_CHALLENGES[challengeIdx];
  const isCompletedChallenge = completedConstructions.includes(challenge.id);

  const handleSelectChallenge = (idx: number) => {
    soundEngine.playUiClick();
    setMode('retos');
    setChallengeIdx(idx);
    setSlots([null, null, null]);
    setSelectedPart(null);
    setTestResult('idle');
    setFeedbackMsg('');
    setAttempts(0);
  };

  const assignSlot = (slotIdx: number, partId: WorkshopPartId) => {
    soundEngine.playPickup();
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = partId;
      return next;
    });
    setTestResult('idle');
    setFeedbackMsg('');
  };

  const clearSlot = (slotIdx: number) => {
    soundEngine.playUiClick();
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setTestResult('idle');
    setFeedbackMsg('');
  };

  const getPart = (id: WorkshopPartId | null): WorkshopPartDef | undefined =>
    id ? WORKSHOP_PARTS.find((p) => p.id === id) : undefined;

  const filledParts = slots.map(getPart).filter((p): p is WorkshopPartDef => Boolean(p));
  const combinedVm =
    filledParts.length > 0
      ? Number(filledParts.reduce((acc, p) => acc * p.vmFactor, 1).toFixed(1))
      : 0;

  const handleTestMachine = () => {
    if (mode === 'libre') {
      if (filledParts.length < 2) {
        soundEngine.playError();
        setTestResult('error');
        setFeedbackMsg(
          'En el modo libre debes conectar al menos 2 mecanismos diferentes para formar una máquina compuesta funcional.'
        );
        return;
      }
      soundEngine.playDiscover();
      setTestResult('success');
      setFeedbackMsg(
        `¡Prototipo funcional ensamblado! Tu cadena (${filledParts.map((p) => p.name).join(' → ')}) alcanza una ventaja mecánica combinada de ${combinedVm}×.`
      );
      return;
    }

    if (!slots[0] || !slots[1] || !slots[2]) {
      soundEngine.playError();
      setTestResult('error');
      setFeedbackMsg('Debes ubicar un mecanismo en las 3 etapas antes de probar la máquina.');
      return;
    }

    const ok0 = challenge.validCombinations.slot0.includes(slots[0]);
    const ok1 = challenge.validCombinations.slot1.includes(slots[1]);
    const ok2 = challenge.validCombinations.slot2.includes(slots[2]);

    if (ok0 && ok1 && ok2) {
      soundEngine.playLevelUp();
      setTestResult('success');
      setFeedbackMsg(challenge.successMessage);
      onCompleteConstruction(challenge.id, 110, 55, attempts + 1);
    } else {
      soundEngine.playError();
      setAttempts((a) => a + 1);
      setTestResult('error');
      const errors: string[] = [];
      if (!ok0) errors.push(`Etapa 1 (${challenge.slots[0]}): "${getPart(slots[0])?.name}" no inicia bien el movimiento requerido.`);
      if (!ok1) errors.push(`Etapa 2 (${challenge.slots[1]}): "${getPart(slots[1])?.name}" no cumple la función intermedia.`);
      if (!ok2) errors.push(`Etapa 3 (${challenge.slots[2]}): "${getPart(slots[2])?.name}" no resuelve la salida final.`);
      setFeedbackMsg(`${errors.join(' ')} Pista: ${challenge.hint}`);
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/75 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-[#074D2A] text-[#FDFCE6] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <Hammer className="w-5 h-5 text-[#FDE047]" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold leading-tight">
                Taller de Construcción de Mecanismos
              </h2>
              <p className="text-xs text-emerald-200">
                Arrastra o toca cada mecanismo para construir máquinas funcionales ({completedConstructions.length}/3 retos)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Cerrar taller"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Challenge Selector Tabs */}
        <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center gap-2 shrink-0">
          {CONSTRUCTION_CHALLENGES.map((c, idx) => {
            const done = completedConstructions.includes(c.id);
            const active = mode === 'retos' && challengeIdx === idx;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectChallenge(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0B6E3D] border-[#0B6E3D] text-white'
                    : done
                      ? 'bg-emerald-50 border-emerald-200 text-[#074D2A]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>Reto {idx + 1}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setMode('libre');
              setSlots([null, null, null]);
              setTestResult('idle');
              setFeedbackMsg('');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
              mode === 'libre'
                ? 'bg-[#D97706] border-[#D97706] text-white'
                : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Modo Libre (Prototipo)
          </button>
        </div>

        {/* Scrollable Builder Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Mission Goal Banner */}
          <div className="bg-white border-2 border-[#0B6E3D]/25 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#074D2A]">
                {mode === 'retos' ? challenge.title : 'Laboratorio Libre de Máquinas Compuestas'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 mt-1">
                {mode === 'retos'
                  ? challenge.goal
                  : 'Combina libremente palancas, poleas, engranajes, ruedas y ejes, tornillos, cuñas y planos inclinados para experimentar su ventaja mecánica.'}
              </p>
            </div>
            {mode === 'retos' && (
              <div className="flex items-center gap-2 text-xs font-bold shrink-0">
                {isCompletedChallenge ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-100 text-[#074D2A]">
                    <CheckCircle2 className="w-4 h-4" /> Reto Superado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 font-mono">
                    <Coins className="w-3.5 h-3.5" /> +110 XP · +55 monedas
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 1. Palette of 7 Mechanisms */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                1. Piezas disponibles (arrastra a un espacio o tócala y luego toca el espacio)
              </p>
              {selectedPart && (
                <span className="text-xs font-bold text-[#0B6E3D]">
                  Pieza lista: {getPart(selectedPart)?.name} — Toca una etapa abajo
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {WORKSHOP_PARTS.map((part) => {
                const isSelected = selectedPart === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', part.id);
                      setSelectedPart(part.id);
                    }}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSelectedPart((prev) => (prev === part.id ? null : part.id));
                    }}
                    className={`rounded-xl border-2 p-2.5 text-left flex flex-col items-center gap-1.5 cursor-grab active:cursor-grabbing transition-all ${
                      isSelected
                        ? 'bg-emerald-50 border-[#0B6E3D] ring-2 ring-[#0B6E3D]/30'
                        : 'bg-white border-slate-200 hover:border-[#0B6E3D]/50'
                    }`}
                  >
                    <PartSvgIcon partId={part.id} />
                    <strong className="text-xs text-slate-900 text-center leading-tight">
                      {part.name}
                    </strong>
                    <span className="text-[10px] text-slate-500 text-center leading-snug">
                      VM {part.vmFactor}×
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 3-Stage Workbench */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
              2. Mesa de Ensamblaje (Flujo de Fuerza: Entrada → Transmisión → Salida)
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map((slotIdx) => {
                const partId = slots[slotIdx];
                const part = getPart(partId);
                const slotLabel =
                  mode === 'retos'
                    ? challenge.slots[slotIdx]
                    : slotIdx === 0
                      ? '1. Entrada de energía'
                      : slotIdx === 1
                        ? '2. Transmisión intermedia'
                        : '3. Mecanismo de salida';

                return (
                  <div
                    key={slotIdx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dropped = e.dataTransfer.getData('text/plain') as WorkshopPartId;
                      if (dropped && WORKSHOP_PARTS.some((p) => p.id === dropped)) {
                        assignSlot(slotIdx, dropped);
                        setSelectedPart(null);
                      }
                    }}
                    onClick={() => {
                      if (selectedPart) {
                        assignSlot(slotIdx, selectedPart);
                        setSelectedPart(null);
                      }
                    }}
                    className={`rounded-2xl border-2 border-dashed p-4 min-h-[156px] flex flex-col justify-between transition-all ${
                      part
                        ? 'bg-white border-solid border-[#0B6E3D]'
                        : selectedPart
                          ? 'bg-emerald-50/80 border-[#0B6E3D] cursor-pointer'
                          : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#074D2A]">{slotLabel}</span>
                      {part && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearSlot(slotIdx);
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Quitar pieza"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {part ? (
                      <div className="flex flex-col items-center text-center py-2 gap-1.5">
                        <PartSvgIcon partId={part.id} active={testResult === 'success'} />
                        <strong className="text-sm text-slate-900">{part.name}</strong>
                        <p className="text-[11px] text-slate-600">{part.shortDesc}</p>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-4 text-xs text-slate-500">
                        {selectedPart
                          ? 'Toca aquí para colocar la pieza seleccionada'
                          : 'Arrastra o selecciona un mecanismo aquí'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Machine Output Metrics & Action */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs">
              <p className="font-bold text-slate-700">
                Ventaja Mecánica Estimada:{' '}
                <span className="font-mono text-base text-[#0B6E3D]">
                  {combinedVm > 0 ? `${combinedVm}×` : '—'}
                </span>
              </p>
              <p className="text-slate-500">
                {filledParts.length === 3
                  ? `Cadena completa: ${filledParts.map((p) => p.name).join(' → ')}`
                  : `Piezas instaladas: ${filledParts.length} / 3`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setSlots([null, null, null]);
                  setTestResult('idle');
                  setFeedbackMsg('');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpiar mesa
              </button>

              <button
                type="button"
                onClick={handleTestMachine}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Probar máquina
              </button>
            </div>
          </div>

          {/* Feedback Banner */}
          {testResult !== 'idle' && (
            <div
              className={`rounded-xl border-2 p-4 flex items-start gap-3 text-xs sm:text-sm ${
                testResult === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-950'
              }`}
            >
              {testResult === 'success' ? (
                <Sparkles className="w-5 h-5 text-[#0B6E3D] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 flex-1">
                <p className="font-extrabold">
                  {testResult === 'success'
                    ? '¡Máquina funcional comprobada!'
                    : 'La máquina necesita ajustes'}
                </p>
                <p className="leading-relaxed">{feedbackMsg}</p>
                {testResult === 'error' && (
                  <p className="inline-flex items-center gap-1 font-semibold text-amber-800 pt-1">
                    <HelpCircle className="w-3.5 h-3.5" /> Reemplaza la pieza señalada y vuelve a intentar.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
