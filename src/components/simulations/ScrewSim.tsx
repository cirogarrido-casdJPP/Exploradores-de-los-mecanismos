import { useState } from 'react';
import { RotateCcw, Layers } from 'lucide-react';

export function ScrewSim() {
  const [turns, setTurns] = useState<number>(3); // 0..10 vueltas
  const [pitchMm, setPitchMm] = useState<number>(4); // 2, 4, 6 mm
  const [showUnwrapped, setShowUnwrapped] = useState<boolean>(false);

  const linearAdvanceMm = turns * pitchMm;
  const maxAdvancePx = 76;
  const advancePx = Math.min(maxAdvancePx, (linearAdvanceMm / 60) * maxAdvancePx);
  const rotationAngleDeg = turns * 360;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Simulador helicoidal · Gira la manivela para avanzar en línea recta
            </p>
            <h4 className="text-lg font-bold text-slate-900">Giro Circular → Avance Lineal</h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowUnwrapped((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showUnwrapped
                  ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {showUnwrapped ? 'Ver tornillo' : 'Ver plano enrollado'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTurns(3);
                setPitchMm(4);
                setShowUnwrapped(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        <div className="blueprint-grid rounded-xl border border-slate-200 p-4">
          {!showUnwrapped ? (
            <svg viewBox="0 0 420 220" className="w-full h-auto">
              {/* Wooden nut / block */}
              <rect x="110" y="132" width="200" height="72" rx="8" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
              <rect x="188" y="132" width="44" height="72" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" strokeDasharray="4 3" />

              {/* Moving Screw Group */}
              <g style={{ transform: `translateY(${advancePx}px)`, transition: 'transform 0.25s ease-out' }}>
                {/* Handlebar */}
                <rect x="145" y="28" width="130" height="10" rx="5" fill="#DC2626" />
                <circle cx="145" cy="33" r="7" fill="#991B1B" />
                <circle cx="275" cy="33" r="7" fill="#991B1B" />

                {/* Screw Head */}
                <rect x="176" y="38" width="68" height="18" rx="4" fill="#0F3D82" />
                {/* Shaft */}
                <rect x="192" y="56" width="36" height="96" rx="3" fill="#94A3B8" stroke="#475569" strokeWidth="2" />

                {/* Helical threads spaced by pitch */}
                {Array.from({ length: Math.floor(82 / (pitchMm * 2.8)) }).map((_, i) => {
                  const ty = 64 + i * (pitchMm * 2.8);
                  return (
                    <path
                      key={i}
                      d={`M 188 ${ty} L 232 ${ty + pitchMm * 1.4}`}
                      stroke="#1D4ED8"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>

              {/* Rotation indicator */}
              <path
                d="M 155 18 C 190 6, 230 6, 265 18"
                fill="none"
                stroke="#059669"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <polygon points="271,20 260,21 264,11" fill="#059669" />
              <text x="325" y="110" fill="#0F3D82" fontSize="12" fontWeight="700">
                Avance: {linearAdvanceMm} mm
              </text>
              <line x1="305" y1="84" x2="305" y2={84 + advancePx} stroke="#DC2626" strokeWidth="3.5" />
              <polygon
                points={`305,${92 + advancePx} 299,${82 + advancePx} 311,${82 + advancePx}`}
                fill="#DC2626"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 420 220" className="w-full h-auto">
              <text x="210" y="28" textAnchor="middle" fill="#0F3D82" fontSize="13" fontWeight="700">
                ¡La rosca es un plano inclinado enrollado!
              </text>
              {/* Unwrapped triangle */}
              <polygon
                points="40,175 260,175 260,82"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <text x="150" y="196" textAnchor="middle" fill="#1E3A8A" fontSize="11" fontWeight="600">
                Recorrido al girar (largo)
              </text>
              {/* Arrow to cylinder */}
              <path d="M 275 128 L 315 128" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
              <polygon points="323,128 313,121 313,135" fill="#DC2626" />
              {/* Cylinder with wrapped helix */}
              <rect x="335" y="65" width="44" height="115" rx="6" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
              {[78, 98, 118, 138, 158].map((y) => (
                <path key={y} d={`M 332 ${y} L 382 ${y + 10}`} stroke="#1D4ED8" strokeWidth="5" strokeLinecap="round" />
              ))}
            </svg>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Giros totales</span>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-700">
              {turns} vueltas ({rotationAngleDeg}°)
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Paso de rosca</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">{pitchMm} mm</span>
          </div>
          <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-2.5">
            <span className="text-[11px] text-[#0B6E3D] block">Avance lineal</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#0B6E3D]">{linearAdvanceMm} mm</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Número de vueltas de la manivela</span>
              <span className="font-mono tabular-nums text-emerald-700">{turns} vueltas</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={turns}
              onChange={(e) => setTurns(Number(e.target.value))}
              className="casd-slider"
              aria-label="Vueltas del tornillo"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Paso de rosca (distancia entre filetes)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[2, 4, 6].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPitchMm(p)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    pitchMm === p
                      ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p} mm ({p === 2 ? 'Fino' : p === 4 ? 'Medio' : 'Grueso'})
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Regla clave:</strong> Cada vuelta completa hace avanzar el tornillo
          exactamente <strong className="font-mono">{pitchMm} mm</strong>. Un paso más fino (2 mm) avanza lento pero
          multiplica muchísimo la fuerza de apriete.
        </div>
      </div>
    </div>
  );
}
