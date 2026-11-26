import { useState } from 'react';
import { RotateCcw, PlusCircle, Play } from 'lucide-react';
import { LabTrial } from '../../types/app';

interface InclinedPlaneSimProps {
  onRecordTrial?: (trial: LabTrial) => void;
}

export function InclinedPlaneSim({ onRecordTrial }: InclinedPlaneSimProps) {
  const [rampLengthM, setRampLengthM] = useState<number>(5); // 2..8 m
  const [rampHeightM, setRampHeightM] = useState<number>(1.5); // 0.5..3 m
  const [massKg, setMassKg] = useState<number>(60);
  const [progressPct, setProgressPct] = useState<number>(25); // crate position 0..100
  const [animating, setAnimating] = useState(false);

  const safeLength = Math.max(rampLengthM, rampHeightM + 0.4);
  const weightN = massKg * 10;
  const sinAngle = Math.min(0.95, rampHeightM / safeLength);
  const angleDeg = Math.round((Math.asin(sinAngle) * 180) / Math.PI);
  const effortN = Math.round(weightN * sinAngle);
  const mechanicalAdvantage = (safeLength / rampHeightM).toFixed(2);

  // SVG coordinates
  const baseY = 185;
  const rightX = 365;
  const pxScale = 36; // 1m ~ 36px
  const horizMeters = Math.sqrt(Math.max(1, safeLength * safeLength - rampHeightM * rampHeightM));
  const leftX = Math.max(42, rightX - horizMeters * pxScale);
  const topY = Math.max(38, baseY - rampHeightM * pxScale);

  const t = progressPct / 100;
  const crateX = leftX + t * (rightX - leftX);
  const crateY = baseY + t * (topY - baseY);
  const slopeAngle = (Math.atan2(topY - baseY, rightX - leftX) * 180) / Math.PI;

  const triggerClimb = () => {
    setAnimating(true);
    setProgressPct(0);
    let current = 0;
    const step = () => {
      current += 3;
      if (current >= 90) {
        setProgressPct(90);
        setAnimating(false);
        return;
      }
      setProgressPct(current);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Simulador de rampa · Modifica altura y longitud para ver el esfuerzo
            </p>
            <h4 className="text-lg font-bold text-slate-900">Plano Inclinado ({angleDeg}°)</h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerClimb}
              disabled={animating}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              Subir carga
            </button>
            {onRecordTrial && (
              <button
                type="button"
                onClick={() =>
                  onRecordTrial({
                    id: `pi-${Date.now()}`,
                    label: `Rampa ${safeLength.toFixed(1)} m × h=${rampHeightM.toFixed(1)} m`,
                    summary: `Carga ${massKg} kg (${weightN} N) · Ángulo ${angleDeg}°`,
                    resultValue: `Esfuerzo: ${effortN} N (VM ${mechanicalAdvantage}×)`,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B6E3D] text-white hover:bg-[#074D2A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Registrar
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setRampLengthM(5);
                setRampHeightM(1.5);
                setMassKg(60);
                setProgressPct(25);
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
            {/* Ground */}
            <line x1="24" y1={baseY} x2="396" y2={baseY} stroke="#94A3B8" strokeWidth="3" />
            {/* Ramp Triangle */}
            <polygon
              points={`${leftX},${baseY} ${rightX},${baseY} ${rightX},${topY}`}
              fill="#DBEAFE"
              stroke="#1D4ED8"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Height label */}
            <text x={rightX + 12} y={(baseY + topY) / 2 + 4} fill="#0F3D82" fontSize="11" fontWeight="700">
              {rampHeightM.toFixed(1)} m
            </text>
            {/* Angle label */}
            <text x={leftX + 26} y={baseY - 8} fill="#1D4ED8" fontSize="11" fontWeight="700">
              {angleDeg}°
            </text>

            {/* Sliding Crate */}
            <g transform={`translate(${crateX}, ${crateY}) rotate(${slopeAngle})`}>
              <rect x="-18" y="-32" width="36" height="30" rx="4" fill="#DC2626" />
              <text x="0" y="-13" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="700">
                {massKg}kg
              </text>
              {/* Effort vector */}
              <line x1="22" y1="-17" x2="62" y2="-17" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
              <polygon points="69,-17 59,-23 59,-11" fill="#059669" />
            </g>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Peso vertical real</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">{weightN} N</span>
          </div>
          <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-2.5">
            <span className="text-[11px] text-[#0B6E3D] block">Fuerza en rampa</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#0B6E3D]">{effortN} N</span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Ventaja Mecánica</span>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-700">
              {mechanicalAdvantage}×
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Longitud de la rampa</span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">{safeLength.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={2.5}
              max={8}
              step={0.5}
              value={rampLengthM}
              onChange={(e) => setRampLengthM(Number(e.target.value))}
              className="casd-slider"
              aria-label="Longitud de la rampa"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Altura a alcanzar</span>
              <span className="font-mono tabular-nums text-[#DC2626]">{rampHeightM.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.5}
              value={rampHeightM}
              onChange={(e) => setRampHeightM(Number(e.target.value))}
              className="casd-slider"
              aria-label="Altura de la rampa"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Masa de la caja</span>
              <span className="font-mono tabular-nums text-slate-900">{massKg} kg</span>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              step={10}
              value={massKg}
              onChange={(e) => setMassKg(Number(e.target.value))}
              className="casd-slider"
              aria-label="Masa de la caja"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Posición en la rampa</span>
              <span className="font-mono tabular-nums text-emerald-700">{progressPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={90}
              value={progressPct}
              onChange={(e) => setProgressPct(Number(e.target.value))}
              className="casd-slider"
              aria-label="Posición de la caja"
            />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Comparación:</strong> Levantar directo requiere{' '}
          <strong className="font-mono">{weightN} N</strong>, pero por la rampa de{' '}
          <strong className="font-mono">{safeLength.toFixed(1)} m</strong> solo necesitas{' '}
          <strong className="font-mono text-[#0B6E3D]">{effortN} N</strong> (ahorras{' '}
          {Math.round(((weightN - effortN) / weightN) * 100)}% de fuerza).
        </div>
      </div>
    </div>
  );
}
