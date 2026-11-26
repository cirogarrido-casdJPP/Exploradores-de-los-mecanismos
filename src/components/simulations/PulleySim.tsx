import { useState } from 'react';
import { RotateCcw, PlusCircle } from 'lucide-react';
import { LabTrial } from '../../types/app';

type PulleyConfig = 'fija' | 'movil' | 'polipasto2' | 'polipasto4';

interface PulleySimProps {
  onRecordTrial?: (trial: LabTrial) => void;
}

const CONFIGS: { id: PulleyConfig; label: string; strands: number; note: string }[] = [
  {
    id: 'fija',
    label: 'Polea fija (1×)',
    strands: 1,
    note: 'Cambia la dirección de la fuerza para jalar hacia abajo, pero requiere el 100% del peso.',
  },
  {
    id: 'movil',
    label: 'Polea móvil (2×)',
    strands: 2,
    note: 'La carga cuelga de 2 tramos de cuerda: reduces tu esfuerzo a la mitad.',
  },
  {
    id: 'polipasto2',
    label: 'Polipasto 3 tramos (3×)',
    strands: 3,
    note: 'Combina poleas fijas y móviles dividiendo el peso entre 3 tramos portantes.',
  },
  {
    id: 'polipasto4',
    label: 'Polipasto 4 tramos (4×)',
    strands: 4,
    note: 'Cuatro tramos sostienen la carga: ¡solo necesitas un cuarto de la fuerza!',
  },
];

export function PulleySim({ onRecordTrial }: PulleySimProps) {
  const [config, setConfig] = useState<PulleyConfig>('movil');
  const [massKg, setMassKg] = useState<number>(80);
  const [liftPercent, setLiftPercent] = useState<number>(35); // 0 to 100

  const current = CONFIGS.find((c) => c.id === config) ?? CONFIGS[0];
  const loadN = massKg * 10;
  const effortN = Math.round(loadN / current.strands);
  const liftMeters = Number(((liftPercent / 100) * 2).toFixed(2)); // up to 2m
  const ropePulledMeters = Number((liftMeters * current.strands).toFixed(2));

  // Visual Y offset
  const liftPx = (liftPercent / 100) * 48;
  const loadY = 148 - liftPx;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Simulador de izaje · Compara el esfuerzo y la cuerda recogida
            </p>
            <h4 className="text-lg font-bold text-slate-900">{current.label}</h4>
          </div>
          <div className="flex items-center gap-2">
            {onRecordTrial && (
              <button
                type="button"
                onClick={() =>
                  onRecordTrial({
                    id: `pol-${Date.now()}`,
                    label: current.label,
                    summary: `Carga ${massKg} kg (${loadN} N) · Altura ${liftMeters} m`,
                    resultValue: `Esfuerzo: ${effortN} N · Cuerda: ${ropePulledMeters} m`,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B6E3D] text-white hover:bg-[#074D2A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Registrar prueba
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setConfig('fija');
                setMassKg(80);
                setLiftPercent(35);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        <div className="blueprint-grid rounded-xl border border-slate-200 p-4">
          <svg viewBox="0 0 420 230" className="w-full h-auto">
            {/* Ceiling beam */}
            <rect x="65" y="14" width="290" height="12" rx="4" fill="#334155" />

            {/* Config rendering */}
            {config === 'fija' && (
              <g>
                <line x1="190" y1="26" x2="190" y2="54" stroke="#475569" strokeWidth="4" />
                <line x1="168" y1="54" x2="168" y2={loadY} stroke="#D97706" strokeWidth="4" />
                <line x1="212" y1="54" x2="262" y2={115 + liftPx * 0.8} stroke="#D97706" strokeWidth="4" />
                <circle cx="190" cy="54" r="22" fill="#DBEAFE" stroke="#0F3D82" strokeWidth="4" />
                <circle cx="190" cy="54" r="5" fill="#0F3D82" />
                {/* Pull arrow */}
                <polygon
                  points={`266,${124 + liftPx * 0.8} 254,${114 + liftPx * 0.8} 266,${107 + liftPx * 0.8}`}
                  fill="#059669"
                />
                <text x="295" y="135" fill="#059669" fontSize="12" fontWeight="700">
                  Jalas {effortN} N
                </text>
              </g>
            )}

            {config === 'movil' && (
              <g>
                {/* Fixed anchor left */}
                <line x1="150" y1="26" x2="150" y2={loadY - 34} stroke="#D97706" strokeWidth="4" />
                {/* Up rope to pull */}
                <line x1="190" y1={loadY - 34} x2="232" y2={48} stroke="#D97706" strokeWidth="4" />
                <polygon points="235,40 224,49 237,54" fill="#059669" />
                {/* Moving pulley */}
                <circle cx="170" cy={loadY - 34} r="20" fill="#FEE2E2" stroke="#DC2626" strokeWidth="4" />
                <circle cx="170" cy={loadY - 34} r="5" fill="#DC2626" />
                <line x1="170" y1={loadY - 14} x2="170" y2={loadY} stroke="#475569" strokeWidth="4" />
                <text x="255" y="54" fill="#059669" fontSize="12" fontWeight="700">
                  Subes {effortN} N
                </text>
              </g>
            )}

            {config === 'polipasto2' && (
              <g>
                {/* Top fixed */}
                <line x1="170" y1="26" x2="170" y2="52" stroke="#475569" strokeWidth="4" />
                <line x1="150" y1="52" x2="150" y2={loadY - 34} stroke="#D97706" strokeWidth="3.5" />
                <line x1="170" y1="52" x2="170" y2={loadY - 34} stroke="#D97706" strokeWidth="3.5" />
                <line x1="190" y1="52" x2="190" y2={loadY - 34} stroke="#D97706" strokeWidth="3.5" />
                <line x1="194" y1="52" x2="256" y2={115 + liftPx * 0.8} stroke="#D97706" strokeWidth="4" />
                <circle cx="170" cy="52" r="22" fill="#DBEAFE" stroke="#0F3D82" strokeWidth="4" />
                <circle cx="170" cy={loadY - 34} r="20" fill="#FEE2E2" stroke="#DC2626" strokeWidth="4" />
                <line x1="170" y1={loadY - 14} x2="170" y2={loadY} stroke="#475569" strokeWidth="4" />
                <text x="270" y="132" fill="#059669" fontSize="12" fontWeight="700">
                  Jalas {effortN} N
                </text>
              </g>
            )}

            {config === 'polipasto4' && (
              <g>
                <line x1="170" y1="26" x2="170" y2="52" stroke="#475569" strokeWidth="4" />
                {[146, 162, 178, 194].map((x) => (
                  <line key={x} x1={x} y1="52" x2={x} y2={loadY - 34} stroke="#D97706" strokeWidth="3.2" />
                ))}
                <line x1="198" y1="52" x2="262" y2={118 + liftPx * 0.8} stroke="#D97706" strokeWidth="4" />
                <circle cx="170" cy="52" r="26" fill="#DBEAFE" stroke="#0F3D82" strokeWidth="4" />
                <circle cx="170" cy={loadY - 34} r="24" fill="#FEE2E2" stroke="#DC2626" strokeWidth="4" />
                <line x1="170" y1={loadY - 10} x2="170" y2={loadY} stroke="#475569" strokeWidth="4" />
                <text x="272" y="135" fill="#059669" fontSize="12" fontWeight="700">
                  Jalas {effortN} N
                </text>
              </g>
            )}

            {/* Load box */}
            <g>
              <rect
                x={config === 'fija' ? 140 : 142}
                y={loadY}
                width="56"
                height="44"
                rx="6"
                fill="#0F3D82"
              />
              <text
                x={config === 'fija' ? 168 : 170}
                y={loadY + 21}
                textAnchor="middle"
                fill="#FFF"
                fontSize="12"
                fontWeight="700"
              >
                {massKg} kg
              </text>
              <text
                x={config === 'fija' ? 168 : 170}
                y={loadY + 35}
                textAnchor="middle"
                fill="#BFDBFE"
                fontSize="10"
                fontWeight="600"
              >
                {loadN} N
              </text>
            </g>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Tramos portantes</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
              {current.strands}
            </span>
          </div>
          <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-2.5">
            <span className="text-[11px] text-[#0B6E3D] block">Esfuerzo necesario</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#0B6E3D]">
              {effortN} N
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Cuerda recogida</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
              {ropePulledMeters} m
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            Configuración de poleas
          </label>
          <div className="grid grid-cols-1 gap-2">
            {CONFIGS.map((cfg) => {
              const active = cfg.id === config;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => setConfig(cfg.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-between ${
                    active
                      ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{cfg.label}</span>
                  <span className={`font-mono tabular-nums ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {Math.round(loadN / cfg.strands)} N
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Peso de la carga</span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">
                {massKg} kg ({loadN} N)
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={160}
              step={10}
              value={massKg}
              onChange={(e) => setMassKg(Number(e.target.value))}
              className="casd-slider"
              aria-label="Peso de la carga"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Jalar cuerda (Elevar carga)</span>
              <span className="font-mono tabular-nums text-emerald-700">{liftMeters} m</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={liftPercent}
              onChange={(e) => setLiftPercent(Number(e.target.value))}
              className="casd-slider"
              aria-label="Elevar carga"
            />
          </div>
        </div>

        <p className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Resultado:</strong> {current.note}
        </p>
      </div>
    </div>
  );
}
