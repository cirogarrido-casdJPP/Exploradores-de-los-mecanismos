import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

export function WheelAxleSim() {
  const [wheelRadiusCm, setWheelRadiusCm] = useState<number>(30);
  const [axleRadiusCm, setAxleRadiusCm] = useState<number>(10);
  const [bucketKg, setBucketKg] = useState<number>(30);
  const [turns, setTurns] = useState<number>(2);

  const loadN = bucketKg * 10;
  const advantage = Number((wheelRadiusCm / axleRadiusCm).toFixed(2));
  const effortN = Math.round(loadN / advantage);
  const ropeLiftedCm = Math.round(turns * 2 * Math.PI * axleRadiusCm);
  const wheelVisualR = 32 + (wheelRadiusCm / 50) * 38;
  const axleVisualR = 10 + (axleRadiusCm / 20) * 14;
  const bucketRisePx = (turns / 5) * 56;
  const wheelAngle = turns * 72;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Simulador de torno · Compara el radio de la manivela y el eje
            </p>
            <h4 className="text-lg font-bold text-slate-900">Sistema Rueda y Eje</h4>
          </div>
          <button
            type="button"
            onClick={() => {
              setWheelRadiusCm(30);
              setAxleRadiusCm(10);
              setBucketKg(30);
              setTurns(2);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <div className="blueprint-grid rounded-xl border border-slate-200 p-4">
          <svg viewBox="0 0 420 220" className="w-full h-auto">
            {/* Support stand */}
            <rect x="245" y="94" width="12" height="106" fill="#475569" />
            <rect x="220" y="196" width="170" height="10" rx="4" fill="#334155" />

            {/* Axle shaft */}
            <rect
              x="140"
              y={94 - axleVisualR}
              width="175"
              height={axleVisualR * 2}
              rx="4"
              fill="#64748B"
              stroke="#334155"
              strokeWidth="2"
            />

            {/* Rope & Bucket */}
            <line
              x1="315"
              y1={94}
              x2="315"
              y2={156 - bucketRisePx}
              stroke="#D97706"
              strokeWidth="4"
            />
            <g transform={`translate(315, ${156 - bucketRisePx})`}>
              <rect x="-22" y="0" width="44" height="34" rx="5" fill="#DC2626" />
              <text x="0" y="21" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="700">
                {bucketKg} kg
              </text>
            </g>

            {/* Outer Wheel / Crank */}
            <g transform="translate(140, 94)">
              <circle
                r={wheelVisualR}
                fill="#DBEAFE"
                fillOpacity="0.55"
                stroke="#1D4ED8"
                strokeWidth="5"
              />
              <g style={{ transform: `rotate(${wheelAngle}deg)`, transition: 'transform 0.25s ease-out' }}>
                <line x1={-wheelVisualR} y1="0" x2={wheelVisualR} y2="0" stroke="#1D4ED8" strokeWidth="3.5" />
                <line x1="0" y1={-wheelVisualR} x2="0" y2={wheelVisualR} stroke="#1D4ED8" strokeWidth="3.5" />
                <circle cx={wheelVisualR} cy="0" r="7" fill="#059669" stroke="#FFF" strokeWidth="2" />
              </g>
              <circle r={axleVisualR} fill="#0F3D82" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>

            <text x="140" y="196" textAnchor="middle" fill="#0F3D82" fontSize="11" fontWeight="700">
              Rueda ({wheelRadiusCm} cm) · Eje ({axleRadiusCm} cm)
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Ventaja Mecánica</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#0B6E3D]">{advantage}×</span>
          </div>
          <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-2.5">
            <span className="text-[11px] text-[#0B6E3D] block">Esfuerzo en rueda</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#0B6E3D]">{effortN} N</span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Cuerda subida</span>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-700">{ropeLiftedCm} cm</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Radio de la rueda / manivela (R)</span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">{wheelRadiusCm} cm</span>
            </div>
            <input
              type="range"
              min={15}
              max={50}
              step={5}
              value={wheelRadiusCm}
              onChange={(e) => setWheelRadiusCm(Number(e.target.value))}
              className="casd-slider"
              aria-label="Radio de la rueda"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Radio del eje / tambor (r)</span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">{axleRadiusCm} cm</span>
            </div>
            <input
              type="range"
              min={5}
              max={20}
              step={1}
              value={axleRadiusCm}
              onChange={(e) => setAxleRadiusCm(Number(e.target.value))}
              className="casd-slider"
              aria-label="Radio del eje"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Peso del balde</span>
              <span className="font-mono tabular-nums text-[#DC2626]">
                {bucketKg} kg ({loadN} N)
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={5}
              value={bucketKg}
              onChange={(e) => setBucketKg(Number(e.target.value))}
              className="casd-slider"
              aria-label="Peso del balde"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Girar manivela</span>
              <span className="font-mono tabular-nums text-emerald-700">{turns} vueltas</span>
            </div>
            <input
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={turns}
              onChange={(e) => setTurns(Number(e.target.value))}
              className="casd-slider"
              aria-label="Girar manivela"
            />
          </div>
        </div>

        <p className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Relación R/r:</strong> Como rueda y eje giran al mismo tiempo, si
          aumentas el radio de la manivela reduces proporcionalmente el esfuerzo para subir el balde.
        </p>
      </div>
    </div>
  );
}
