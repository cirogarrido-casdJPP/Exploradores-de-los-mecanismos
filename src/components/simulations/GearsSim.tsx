import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, PlusCircle } from 'lucide-react';
import { LabTrial } from '../../types/app';

type TransmissionMode = 'engranajes' | 'cadena' | 'correa';

interface GearsSimProps {
  onRecordTrial?: (trial: LabTrial) => void;
}

function GearWheel({
  cx,
  cy,
  teeth,
  angleDeg,
  color,
  fillColor,
  label,
}: {
  cx: number;
  cy: number;
  teeth: number;
  angleDeg: number;
  color: string;
  fillColor: string;
  label: string;
}) {
  const radius = Math.max(22, teeth * 2.1);
  const toothAngles = Array.from({ length: teeth }, (_, i) => (360 / teeth) * i);

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <g transform={`rotate(${angleDeg})`}>
        {toothAngles.map((deg) => (
          <rect
            key={deg}
            x="-4"
            y={-(radius + 7)}
            width="8"
            height="10"
            rx="1.5"
            fill={color}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r={radius} fill={fillColor} stroke={color} strokeWidth="3.5" />
        <line x1={-radius + 6} y1="0" x2={radius - 6} y2="0" stroke={color} strokeWidth="2" opacity="0.4" />
        <line x1="0" y1={-radius + 6} x2="0" y2={radius - 6} stroke={color} strokeWidth="2" opacity="0.4" />
        <circle r="8" fill="#FFFFFF" stroke={color} strokeWidth="3" />
        <circle cx={radius * 0.55} cy="0" r="3.5" fill={color} />
      </g>
      <text y={radius + 22} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
        {label} ({teeth}Z)
      </text>
    </g>
  );
}

export function GearsSim({ onRecordTrial }: GearsSimProps) {
  const [mode, setMode] = useState<TransmissionMode>('engranajes');
  const [gearCount, setGearCount] = useState<2 | 3>(2);
  const [z1, setZ1] = useState<number>(12);
  const [z2, setZ2] = useState<number>(24);
  const [z3, setZ3] = useState<number>(16);
  const [inputRpm, setInputRpm] = useState<number>(60);
  const [direction, setDirection] = useState<1 | -1>(1); // 1 = Horario, -1 = Antihorario
  const [running, setRunning] = useState<boolean>(true);
  const [baseAngle, setBaseAngle] = useState<number>(0);

  useEffect(() => {
    if (!running) return;
    let frameId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const degPerSec = (inputRpm / 60) * 360 * 0.45; // scaled smoothly for clear eye tracking
      setBaseAngle((prev) => (prev + direction * degPerSec * dt) % 3600);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [running, inputRpm, direction]);

  const rpm2 = Number(((inputRpm * z1) / z2).toFixed(1));
  const rpm3 = Number(((inputRpm * z1) / z3).toFixed(1));
  const ratio = Number((z2 / z1).toFixed(2));

  // Angles according to transmission physics
  const angle1 = baseAngle;
  const dir2 = mode === 'engranajes' ? -direction : direction;
  const angle2 = (baseAngle * (z1 / z2)) * (mode === 'engranajes' ? -1 : 1);
  const dir3 = mode === 'engranajes' ? direction : direction;
  const angle3 = baseAngle * (z1 / z3);

  const r1 = Math.max(22, z1 * 2.1);
  const r2 = Math.max(22, z2 * 2.1);
  const r3 = Math.max(22, z3 * 2.1);

  const cx1 = gearCount === 3 && mode === 'engranajes' ? 92 : 122;
  const cx2 = mode === 'engranajes' ? cx1 + r1 + r2 + 8 : 296;
  const cx3 = cx2 + r2 + r3 + 8;

  const dirLabel = (d: number) => (d === 1 ? 'Horario ↻' : 'Antihorario ↺');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Simulador cinemático · Observa velocidad, relación y sentido de giro
            </p>
            <h4 className="text-lg font-bold text-slate-900">
              {mode === 'engranajes'
                ? 'Tren de Engranajes Rectos'
                : mode === 'cadena'
                  ? 'Transmisión por Cadena y Piñones'
                  : 'Transmisión por Correa y Poleas'}
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B6E3D] text-white hover:bg-[#074D2A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pausar' : 'Girar'}
            </button>
            {onRecordTrial && (
              <button
                type="button"
                onClick={() =>
                  onRecordTrial({
                    id: `eng-${Date.now()}`,
                    label: `${mode} · Z1=${z1}, Z2=${z2}`,
                    summary: `Entrada ${inputRpm} RPM (${dirLabel(direction)})`,
                    resultValue: `Salida: ${rpm2} RPM (${dirLabel(dir2)}) · i=${ratio}`,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#074D2A] text-white hover:bg-[#0B6E3D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Registrar
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMode('engranajes');
                setGearCount(2);
                setZ1(12);
                setZ2(24);
                setZ3(16);
                setInputRpm(60);
                setDirection(1);
                setRunning(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        <div className="blueprint-grid rounded-xl border border-slate-200 p-3">
          <svg viewBox="0 0 430 220" className="w-full h-auto">
            {mode === 'engranajes' && (
              <>
                <GearWheel
                  cx={cx1}
                  cy={110}
                  teeth={z1}
                  angleDeg={angle1}
                  color="#1D4ED8"
                  fillColor="#DBEAFE"
                  label="Motriz"
                />
                <GearWheel
                  cx={cx2}
                  cy={110}
                  teeth={z2}
                  angleDeg={angle2}
                  color="#DC2626"
                  fillColor="#FEE2E2"
                  label={gearCount === 3 ? 'Loco' : 'Conducido'}
                />
                {gearCount === 3 && (
                  <GearWheel
                    cx={cx3}
                    cy={110}
                    teeth={z3}
                    angleDeg={angle3}
                    color="#059669"
                    fillColor="#D1FAE5"
                    label="Salida"
                  />
                )}
              </>
            )}

            {(mode === 'cadena' || mode === 'correa') && (
              <>
                {/* Belt or chain loop */}
                <line
                  x1={cx1}
                  y1={110 - r1}
                  x2={cx2}
                  y2={110 - r2}
                  stroke={mode === 'cadena' ? '#334155' : '#D97706'}
                  strokeWidth={mode === 'cadena' ? '4.5' : '5'}
                  strokeDasharray={mode === 'cadena' ? '7 3' : undefined}
                />
                <line
                  x1={cx1}
                  y1={110 + r1}
                  x2={cx2}
                  y2={110 + r2}
                  stroke={mode === 'cadena' ? '#334155' : '#D97706'}
                  strokeWidth={mode === 'cadena' ? '4.5' : '5'}
                  strokeDasharray={mode === 'cadena' ? '7 3' : undefined}
                />

                {mode === 'cadena' ? (
                  <>
                    <GearWheel
                      cx={cx1}
                      cy={110}
                      teeth={z1}
                      angleDeg={angle1}
                      color="#1D4ED8"
                      fillColor="#DBEAFE"
                      label="Plato"
                    />
                    <GearWheel
                      cx={cx2}
                      cy={110}
                      teeth={z2}
                      angleDeg={angle2}
                      color="#DC2626"
                      fillColor="#FEE2E2"
                      label="Piñón"
                    />
                  </>
                ) : (
                  <>
                    <g transform={`translate(${cx1}, 110)`}>
                      <circle r={r1} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="5" />
                      <g transform={`rotate(${angle1})`}>
                        <line x1={-r1} y1="0" x2={r1} y2="0" stroke="#1D4ED8" strokeWidth="3" />
                        <line x1="0" y1={-r1} x2="0" y2={r1} stroke="#1D4ED8" strokeWidth="3" />
                      </g>
                      <text y={r1 + 22} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
                        Polea 1 (Ø {z1})
                      </text>
                    </g>
                    <g transform={`translate(${cx2}, 110)`}>
                      <circle r={r2} fill="#FEE2E2" stroke="#DC2626" strokeWidth="5" />
                      <g transform={`rotate(${angle2})`}>
                        <line x1={-r2} y1="0" x2={r2} y2="0" stroke="#DC2626" strokeWidth="3" />
                        <line x1="0" y1={-r2} x2="0" y2={r2} stroke="#DC2626" strokeWidth="3" />
                      </g>
                      <text y={r2 + 22} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
                        Polea 2 (Ø {z2})
                      </text>
                    </g>
                  </>
                )}
              </>
            )}
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-2.5">
            <span className="text-[11px] text-[#0B6E3D] block">Entrada (Z1={z1})</span>
            <span className="font-mono tabular-nums text-xs font-bold text-[#0B6E3D] block">
              {inputRpm} RPM · {dirLabel(direction)}
            </span>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-2.5">
            <span className="text-[11px] text-[#DC2626] block">Rueda 2 (Z2={z2})</span>
            <span className="font-mono tabular-nums text-xs font-bold text-[#DC2626] block">
              {rpm2} RPM · {dirLabel(dir2)}
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">
              {gearCount === 3 && mode === 'engranajes' ? `Salida (Z3=${z3})` : 'Relación i = Z2/Z1'}
            </span>
            <span className="font-mono tabular-nums text-xs font-bold text-slate-900 block">
              {gearCount === 3 && mode === 'engranajes'
                ? `${rpm3} RPM · ${dirLabel(dir3)}`
                : `${ratio} (${ratio > 1 ? 'Reduce vel.' : ratio < 1 ? 'Aumenta vel.' : '1:1'})`}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Mecanismo de transmisión</label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
            {[
              { id: 'engranajes', label: 'Engranajes' },
              { id: 'cadena', label: 'Cadena' },
              { id: 'correa', label: 'Correa' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id as TransmissionMode)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === item.id
                    ? 'bg-white text-[#0B6E3D] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {mode === 'engranajes' && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Ruedas:</span>
              {[2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setGearCount(n as 2 | 3)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                    gearCount === n
                      ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-700">Giro:</span>
            <button
              type="button"
              onClick={() => setDirection((d) => (d === 1 ? -1 : 1))}
              className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
            >
              {dirLabel(direction)}
            </button>
          </div>
        </div>

        <div className="space-y-3.5">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-700">Dientes / Tamaño Motriz (Z1)</span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">{z1}</span>
            </div>
            <input
              type="range"
              min={8}
              max={24}
              step={2}
              value={z1}
              onChange={(e) => setZ1(Number(e.target.value))}
              className="casd-slider"
              aria-label="Dientes Z1"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-700">Dientes / Tamaño Rueda 2 (Z2)</span>
              <span className="font-mono tabular-nums text-[#DC2626]">{z2}</span>
            </div>
            <input
              type="range"
              min={10}
              max={30}
              step={2}
              value={z2}
              onChange={(e) => setZ2(Number(e.target.value))}
              className="casd-slider"
              aria-label="Dientes Z2"
            />
          </div>

          {mode === 'engranajes' && gearCount === 3 && (
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Dientes Rueda 3 (Z3)</span>
                <span className="font-mono tabular-nums text-emerald-700">{z3}</span>
              </div>
              <input
                type="range"
                min={10}
                max={24}
                step={2}
                value={z3}
                onChange={(e) => setZ3(Number(e.target.value))}
                className="casd-slider"
                aria-label="Dientes Z3"
              />
            </div>
          )}

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-700">Velocidad del motor (RPM)</span>
              <span className="font-mono tabular-nums text-slate-900">{inputRpm} RPM</span>
            </div>
            <input
              type="range"
              min={20}
              max={140}
              step={10}
              value={inputRpm}
              onChange={(e) => setInputRpm(Number(e.target.value))}
              className="casd-slider"
              aria-label="Velocidad motor"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
