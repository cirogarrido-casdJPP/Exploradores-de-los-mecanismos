import { useState } from 'react';
import { RotateCcw, Play, Pause } from 'lucide-react';

type MachinePreset = 'rampa' | 'tijeras' | 'bicicleta' | 'grua';

interface MachineInfo {
  id: MachinePreset;
  name: string;
  category: 'Máquina simple' | 'Máquina compuesta';
  parts: string[];
  input: string;
  output: string;
  explanation: string;
}

const PRESETS: MachineInfo[] = [
  {
    id: 'rampa',
    name: 'Rampa de carga',
    category: 'Máquina simple',
    parts: ['Superficie inclinada continua (1 mecanismo)'],
    input: 'Empuje suave hacia adelante',
    output: 'Elevación gradual de carga pesada',
    explanation: 'Al usar una sola superficie inclinada sin otras piezas móviles combinadas, es una máquina simple.',
  },
  {
    id: 'tijeras',
    name: 'Tijeras escolares',
    category: 'Máquina compuesta',
    parts: ['2 palancas de 1.er género', 'Eje tornillo central', '2 hojas afiladas (cuñas)'],
    input: 'Presión de tus dedos en los mangos',
    output: 'Fuerza de corte concentrada en las hojas',
    explanation: 'Aunque parecen sencillas, las tijeras combinan palancas, un eje y cuñas: ¡son una máquina compuesta!',
  },
  {
    id: 'bicicleta',
    name: 'Bicicleta',
    category: 'Máquina compuesta',
    parts: ['Pedales (palancas)', 'Plato y piñón (ruedas dentadas)', 'Cadena transmisora', 'Ruedas y ejes'],
    input: 'Giro de tus piernas en los pedales',
    output: 'Desplazamiento veloz hacia adelante',
    explanation: 'Integra múltiples mecanismos que transmiten la fuerza de los pies hasta la llanta trasera.',
  },
  {
    id: 'grua',
    name: 'Grúa de taller',
    category: 'Máquina compuesta',
    parts: ['Brazo palanca', 'Poleas y polipasto', 'Torno con manivela', 'Engranajes reductores'],
    input: 'Giro suave en la manivela o motor',
    output: 'Elevación vertical de cargas enormes',
    explanation: 'Combina torno, engranajes y poleas para multiplicar decenas de veces la fuerza inicial.',
  },
];

export function IntroMachineSim() {
  const [selected, setSelected] = useState<MachinePreset>('bicicleta');
  const [isRunning, setIsRunning] = useState(true);
  const [highlightParts, setHighlightParts] = useState(true);

  const info = PRESETS.find((p) => p.id === selected) ?? PRESETS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Explorador anatómico · {info.category}
            </p>
            <h4 className="text-lg font-bold text-slate-900">{info.name}</h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B6E3D] text-white hover:bg-[#074D2A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isRunning ? 'Pausar' : 'Animar'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelected('rampa');
                setIsRunning(true);
                setHighlightParts(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        <div className="blueprint-grid rounded-xl border border-slate-200 p-4 flex items-center justify-center min-h-[260px]">
          <svg viewBox="0 0 420 230" className="w-full max-w-md h-auto">
            {selected === 'rampa' && (
              <g>
                <line x1="28" y1="190" x2="392" y2="190" stroke="#94A3B8" strokeWidth="3" />
                <polygon
                  points="60,190 340,190 340,86"
                  fill={highlightParts ? '#DBEAFE' : '#E2E8F0'}
                  stroke="#1D4ED8"
                  strokeWidth="3"
                />
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,0; 130,-48; 0,0"
                    dur={isRunning ? '3.5s' : '0s'}
                    repeatCount={isRunning ? 'indefinite' : '1'}
                  />
                  <g transform="translate(105, 146) rotate(-20.5)">
                    <rect x="0" y="-28" width="44" height="34" rx="4" fill="#DC2626" />
                    <text x="22" y="-7" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                      CARGA
                    </text>
                  </g>
                </g>
                <text x="200" y="212" textAnchor="middle" fill="#0F3D82" fontSize="12" fontWeight="600">
                  1 mecanismo único: Plano inclinado
                </text>
              </g>
            )}

            {selected === 'tijeras' && (
              <g>
                <g transform="translate(210, 115)">
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      values="-14; -2; -14"
                      dur={isRunning ? '2s' : '0s'}
                      repeatCount={isRunning ? 'indefinite' : '1'}
                    />
                    <path d="M -95,-18 L 110,8 L 95,18 L -95,-2 Z" fill="#64748B" />
                    <circle cx="-110" cy="-12" r="22" fill="none" stroke="#1D4ED8" strokeWidth="7" />
                  </g>
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      values="14; 2; 14"
                      dur={isRunning ? '2s' : '0s'}
                      repeatCount={isRunning ? 'indefinite' : '1'}
                    />
                    <path d="M -95,18 L 110,-8 L 95,-18 L -95,2 Z" fill="#94A3B8" />
                    <circle cx="-110" cy="12" r="22" fill="none" stroke="#DC2626" strokeWidth="7" />
                  </g>
                  <circle cx="0" cy="0" r="7" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
                </g>
                {highlightParts && (
                  <g fontSize="11" fontWeight="600">
                    <text x="90" y="48" fill="#1D4ED8">Palancas (mangos)</text>
                    <text x="210" y="168" textAnchor="middle" fill="#B45309">Eje / Tornillo central</text>
                    <text x="315" y="48" fill="#DC2626">Cuñas (hojas)</text>
                  </g>
                )}
              </g>
            )}

            {selected === 'bicicleta' && (
              <g>
                {/* Frame */}
                <polyline
                  points="115,148 185,148 255,95 165,95 115,148"
                  fill="none"
                  stroke="#0F3D82"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
                <line x1="255" y1="95" x2="295" y2="148" stroke="#0F3D82" strokeWidth="6" />
                {/* Back & front wheel */}
                {[115, 295].map((cx) => (
                  <g key={cx} transform={`translate(${cx}, 148)`}>
                    <circle r="38" fill="none" stroke="#334155" strokeWidth="6" />
                    <g>
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from="0"
                        to="360"
                        dur={isRunning ? '2.2s' : '0s'}
                        repeatCount={isRunning ? 'indefinite' : '1'}
                      />
                      <line x1="-34" y1="0" x2="34" y2="0" stroke="#94A3B8" strokeWidth="2" />
                      <line x1="0" y1="-34" x2="0" y2="34" stroke="#94A3B8" strokeWidth="2" />
                    </g>
                  </g>
                ))}
                {/* Chain */}
                <path
                  d="M 115 136 L 185 130 A 18 18 0 0 1 185 166 L 115 160 A 12 12 0 0 1 115 136"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="3.5"
                  strokeDasharray="6 3"
                />
                {/* Crank sprocket */}
                <g transform="translate(185, 148)">
                  <circle r="18" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="3" />
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0"
                      to="360"
                      dur={isRunning ? '2.2s' : '0s'}
                      repeatCount={isRunning ? 'indefinite' : '1'}
                    />
                    <line x1="0" y1="0" x2="0" y2="-28" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
                    <rect x="-8" y="-31" width="16" height="6" rx="2" fill="#DC2626" />
                  </g>
                </g>
                {highlightParts && (
                  <g fontSize="11" fontWeight="600">
                    <text x="185" y="206" textAnchor="middle" fill="#1D4ED8">
                      Plato + Cadena + Piñón + Ruedas
                    </text>
                  </g>
                )}
              </g>
            )}

            {selected === 'grua' && (
              <g>
                <rect x="65" y="185" width="90" height="14" rx="4" fill="#334155" />
                <rect x="98" y="42" width="18" height="144" fill="#0F3D82" />
                <rect x="90" y="42" width="230" height="14" rx="4" fill="#1D4ED8" />
                {/* Pulley & Load */}
                <circle cx="290" cy="64" r="12" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
                <line x1="116" y1="64" x2="290" y2="64" stroke="#D97706" strokeWidth="3" />
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,0; 0,-36; 0,0"
                    dur={isRunning ? '3s' : '0s'}
                    repeatCount={isRunning ? 'indefinite' : '1'}
                  />
                  <line x1="290" y1="64" x2="290" y2="128" stroke="#D97706" strokeWidth="3" />
                  <rect x="266" y="128" width="48" height="36" rx="4" fill="#DC2626" />
                  <text x="290" y="150" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="700">
                    100 kg
                  </text>
                </g>
                {highlightParts && (
                  <text x="220" y="30" textAnchor="middle" fill="#0F3D82" fontSize="11" fontWeight="600">
                    Palanca + Torno + Polea
                  </text>
                )}
              </g>
            )}
          </svg>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <span className="text-slate-500 block mb-0.5">Entrada (Fuerza inicial)</span>
            <span className="font-semibold text-slate-900">{info.input}</span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <span className="text-slate-500 block mb-0.5">Salida (Trabajo útil)</span>
            <span className="font-semibold text-slate-900">{info.output}</span>
          </div>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-2">Selecciona una máquina para analizar</h4>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => {
              const active = preset.id === selected;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelected(preset.id)}
                  className={`px-3 py-2.5 rounded-xl text-left text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="block truncate">{preset.name}</span>
                  <span className={`block text-[11px] font-normal mt-0.5 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {preset.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#0B6E3D]">Mecanismos detectados</span>
            <button
              type="button"
              onClick={() => setHighlightParts((v) => !v)}
              className="text-xs font-semibold text-[#074D2A] hover:underline cursor-pointer"
            >
              {highlightParts ? 'Ocultar etiquetas' : 'Mostrar etiquetas'}
            </button>
          </div>
          <ul className="space-y-1.5 text-sm text-slate-700">
            {info.parts.map((part) => (
              <li key={part} className="flex items-start gap-2">
                <span className="text-[#0B6E3D] font-bold">·</span>
                <span>{part}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 pt-3 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
            {info.explanation}
          </p>
        </div>
      </div>
    </div>
  );
}
