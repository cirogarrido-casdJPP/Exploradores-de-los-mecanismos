import { useState } from 'react';
import { Hammer, RotateCcw } from 'lucide-react';

export function WedgeSim() {
  const [wedgeWidthMm, setWedgeWidthMm] = useState<number>(40); // 20..80
  const [wedgeLengthMm, setWedgeLengthMm] = useState<number>(120); // 80..180
  const [hammerForceN, setHammerForceN] = useState<number>(200);
  const [penetrationPct, setPenetrationPct] = useState<number>(35);

  const mechanicalAdvantage = Number((wedgeLengthMm / wedgeWidthMm).toFixed(2));
  const lateralForceN = Math.round((hammerForceN * mechanicalAdvantage) / 2);

  // Visual geometry
  const splitOffset = (penetrationPct / 100) * (wedgeWidthMm * 0.42);
  const wedgeY = 34 + (penetrationPct / 100) * 58;
  const halfW = wedgeWidthMm * 0.45;
  const lenPx = wedgeLengthMm * 0.55;

  const strikeOnce = () => {
    setPenetrationPct((p) => Math.min(100, p + 25));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Simulador de separación · Golpea la cuña o desliza la penetración
            </p>
            <h4 className="text-lg font-bold text-slate-900">Transformación de fuerza en Cuña</h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={strikeOnce}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#DC2626] text-white hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Hammer className="w-3.5 h-3.5" />
              Aplicar golpe
            </button>
            <button
              type="button"
              onClick={() => {
                setWedgeWidthMm(40);
                setWedgeLengthMm(120);
                setHammerForceN(200);
                setPenetrationPct(20);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        <div className="blueprint-grid rounded-xl border border-slate-200 p-4">
          <svg viewBox="0 0 420 220" className="w-full h-auto">
            {/* Base */}
            <line x1="40" y1="196" x2="380" y2="196" stroke="#94A3B8" strokeWidth="3" />

            {/* Left wood block */}
            <g style={{ transform: `translateX(${-splitOffset}px)`, transition: 'transform 0.25s ease-out' }}>
              <rect x="115" y="116" width="90" height="80" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
              <line x1="115" y1="142" x2="205" y2="142" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
              <line x1="115" y1="168" x2="205" y2="168" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
              {/* Leftward lateral force arrow */}
              <line x1="158" y1="156" x2="96" y2="156" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
              <polygon points="89,156 99,150 99,162" fill="#DC2626" />
              <text x="82" y="142" textAnchor="end" fill="#DC2626" fontSize="11" fontWeight="700">
                {lateralForceN} N
              </text>
            </g>

            {/* Right wood block */}
            <g style={{ transform: `translateX(${splitOffset}px)`, transition: 'transform 0.25s ease-out' }}>
              <rect x="215" y="116" width="90" height="80" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
              <line x1="215" y1="142" x2="305" y2="142" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
              <line x1="215" y1="168" x2="305" y2="168" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
              {/* Rightward lateral force arrow */}
              <line x1="262" y1="156" x2="324" y2="156" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
              <polygon points="331,156 321,150 321,162" fill="#DC2626" />
              <text x="338" y="142" textAnchor="start" fill="#DC2626" fontSize="11" fontWeight="700">
                {lateralForceN} N
              </text>
            </g>

            {/* Wedge */}
            <g style={{ transition: 'all 0.25s ease-out' }}>
              <polygon
                points={`${210 - halfW},${wedgeY} ${210 + halfW},${wedgeY} 210,${wedgeY + lenPx}`}
                fill="#1D4ED8"
                stroke="#0F3D82"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Downward input force arrow */}
              <line
                x1="210"
                y1={Math.max(8, wedgeY - 26)}
                x2="210"
                y2={wedgeY - 5}
                stroke="#059669"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <polygon
                points={`${210},${wedgeY - 1} ${203},${wedgeY - 11} ${217},${wedgeY - 11}`}
                fill="#059669"
              />
              <text x="236" y={Math.max(20, wedgeY - 10)} fill="#059669" fontSize="11" fontWeight="700">
                Golpe {hammerForceN} N
              </text>
            </g>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Fuerza aplicada</span>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-700">{hammerForceN} N</span>
          </div>
          <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-2.5">
            <span className="text-[11px] text-[#0B6E3D] block">Ventaja Mecánica</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#0B6E3D]">
              {mechanicalAdvantage}×
            </span>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-2.5">
            <span className="text-[11px] text-[#DC2626] block">Fuerza lateral c/lado</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#DC2626]">{lateralForceN} N</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Ancho de la base de la cuña</span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">{wedgeWidthMm} mm</span>
            </div>
            <input
              type="range"
              min={20}
              max={80}
              step={5}
              value={wedgeWidthMm}
              onChange={(e) => setWedgeWidthMm(Number(e.target.value))}
              className="casd-slider"
              aria-label="Ancho de la cuña"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Largo del filo de la cuña</span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">{wedgeLengthMm} mm</span>
            </div>
            <input
              type="range"
              min={80}
              max={180}
              step={10}
              value={wedgeLengthMm}
              onChange={(e) => setWedgeLengthMm(Number(e.target.value))}
              className="casd-slider"
              aria-label="Largo de la cuña"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Fuerza del martillo hacia abajo</span>
              <span className="font-mono tabular-nums text-emerald-700">{hammerForceN} N</span>
            </div>
            <input
              type="range"
              min={100}
              max={500}
              step={25}
              value={hammerForceN}
              onChange={(e) => setHammerForceN(Number(e.target.value))}
              className="casd-slider"
              aria-label="Fuerza del golpe"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Profundidad de penetración</span>
              <span className="font-mono tabular-nums text-[#DC2626]">{penetrationPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={penetrationPct}
              onChange={(e) => setPenetrationPct(Number(e.target.value))}
              className="casd-slider"
              aria-label="Penetración"
            />
          </div>
        </div>

        <p className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Principio físico:</strong> Una cuña larga y delgada tiene un ángulo
          más agudo, lo que multiplica mucho más las fuerzas laterales que abren el bloque.
        </p>
      </div>
    </div>
  );
}
