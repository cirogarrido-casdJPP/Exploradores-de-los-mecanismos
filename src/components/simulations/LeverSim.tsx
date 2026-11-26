import { useRef, useState } from 'react';
import { RotateCcw, PlusCircle } from 'lucide-react';
import { LabTrial } from '../../types/app';

type LeverClass = 1 | 2 | 3;

interface LeverSimProps {
  onRecordTrial?: (trial: LabTrial) => void;
}

export function LeverSim({ onRecordTrial }: LeverSimProps) {
  const [leverClass, setLeverClass] = useState<LeverClass>(1);
  const [fulcrumPct, setFulcrumPct] = useState<number>(35); // position on beam 15..85
  const [loadMass, setLoadMass] = useState<number>(60); // kg
  const [appliedForce, setAppliedForce] = useState<number>(300); // N
  const [isDraggingFulcrum, setIsDraggingFulcrum] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const g = 10; // simplified school gravity 10 m/s^2 for crisp math
  const loadForceN = loadMass * g;

  // Compute positions (0 to 100 scale representing 4.0 m beam)
  const beamLengthM = 4.0;
  let loadPos = 15;
  let effortPos = 85;
  let fulcrumPos = fulcrumPct;

  if (leverClass === 1) {
    loadPos = 15;
    effortPos = 85;
    fulcrumPos = Math.max(25, Math.min(75, fulcrumPct));
  } else if (leverClass === 2) {
    // Fulcrum on left, Load in middle, Effort on right
    fulcrumPos = 12;
    loadPos = Math.max(24, Math.min(72, fulcrumPct));
    effortPos = 88;
  } else {
    // Class 3: Fulcrum on left, Effort in middle, Load on right
    fulcrumPos = 12;
    effortPos = Math.max(24, Math.min(72, fulcrumPct));
    loadPos = 88;
  }

  const armR = Math.max(0.2, (Math.abs(loadPos - fulcrumPos) / 100) * beamLengthM);
  const armP = Math.max(0.2, (Math.abs(effortPos - fulcrumPos) / 100) * beamLengthM);

  const requiredForceN = (loadForceN * armR) / armP;
  const mechanicalAdvantage = armP / armR;
  const forceDiff = appliedForce - requiredForceN;

  // Tilt angle based on balance
  let tiltDeg = 0;
  if (Math.abs(forceDiff) < 12) {
    tiltDeg = 0;
  } else if (leverClass === 1) {
    tiltDeg = forceDiff > 0 ? 11 : -11;
  } else {
    tiltDeg = forceDiff > 0 ? -9 : 9;
  }

  const stateLabel =
    Math.abs(forceDiff) < 12
      ? 'EQUILIBRIO'
      : forceDiff > 0
        ? '¡LEVANTA LA CARGA!'
        : 'FALTA FUERZA';

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingFulcrum || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(24, Math.min(75, Math.round(xPct)));
    setFulcrumPct(clamped);
  };

  const resetSim = () => {
    setLeverClass(1);
    setFulcrumPct(35);
    setLoadMass(60);
    setAppliedForce(300);
  };

  const posToSvgX = (pct: number) => 40 + (pct / 100) * 340;
  const fulcrumX = posToSvgX(fulcrumPos);
  const loadX = posToSvgX(loadPos);
  const effortX = posToSvgX(effortPos);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Interactive Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Simulador físico · Arrastra el triángulo o usa el control deslizante
            </p>
            <h4 className="text-lg font-bold text-slate-900">
              Palanca de {leverClass === 1 ? '1.er' : leverClass === 2 ? '2.º' : '3.er'} género
            </h4>
          </div>
          <div className="flex items-center gap-2">
            {onRecordTrial && (
              <button
                type="button"
                onClick={() =>
                  onRecordTrial({
                    id: `lev-${Date.now()}`,
                    label: `${leverClass}.º género · Brazo P ${armP.toFixed(2)} m`,
                    summary: `Carga ${loadMass} kg (${loadForceN} N) · Brazo R ${armR.toFixed(2)} m`,
                    resultValue: `Esfuerzo nec.: ${Math.round(requiredForceN)} N (VM ${mechanicalAdvantage.toFixed(2)}×)`,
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
              onClick={resetSim}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        <div className="blueprint-grid rounded-xl border border-slate-200 p-3 relative">
          <div className="flex items-center justify-between text-xs mb-2 px-1">
            <span className="font-mono tabular-nums text-slate-600">
              Ventaja Mecánica: <strong className="text-[#0F3D82]">{mechanicalAdvantage.toFixed(2)}×</strong>
            </span>
            <span
              className={`font-bold ${
                Math.abs(forceDiff) < 12
                  ? 'text-[#1D4ED8]'
                  : forceDiff > 0
                    ? 'text-emerald-700'
                    : 'text-[#DC2626]'
              }`}
            >
              {stateLabel}
            </span>
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 420 220"
            className="w-full h-auto touch-none select-none"
            onPointerMove={handlePointerMove}
            onPointerUp={() => setIsDraggingFulcrum(false)}
            onPointerLeave={() => setIsDraggingFulcrum(false)}
          >
            {/* Ground */}
            <line x1="20" y1="186" x2="400" y2="186" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />

            {/* Fulcrum */}
            <g
              onPointerDown={() => setIsDraggingFulcrum(true)}
              className={leverClass === 1 ? 'cursor-ew-resize' : 'cursor-default'}
            >
              <polygon
                points={`${fulcrumX},142 ${fulcrumX - 18},186 ${fulcrumX + 18},186`}
                fill="#D97706"
                stroke="#92400E"
                strokeWidth="2.5"
              />
              <text x={fulcrumX} y="204" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="700">
                Apoyo (F)
              </text>
            </g>

            {/* Rotating Beam */}
            <g
              style={{
                transform: `rotate(${tiltDeg}deg)`,
                transformOrigin: `${fulcrumX}px 140px`,
                transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <rect x="34" y="132" width="352" height="12" rx="6" fill="#0F3D82" />
              {/* Ruler ticks */}
              {[0, 1, 2, 3, 4].map((m) => {
                const tx = 40 + (m / 4) * 340;
                return <line key={m} x1={tx} y1="132" x2={tx} y2="138" stroke="#93C5FD" strokeWidth="1.5" />;
              })}

              {/* Resistance (Load) */}
              <g>
                <rect x={loadX - 22} y="88" width="44" height="44" rx="6" fill="#DC2626" />
                <text x={loadX} y="108" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="700">
                  {loadMass} kg
                </text>
                <text x={loadX} y="122" textAnchor="middle" fill="#FEE2E2" fontSize="9.5" fontWeight="600">
                  R={loadForceN}N
                </text>
              </g>

              {/* Effort (Potencia) */}
              <g>
                {leverClass === 1 ? (
                  <>
                    <line
                      x1={effortX}
                      y1="72"
                      x2={effortX}
                      y2="124"
                      stroke="#059669"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <polygon points={`${effortX},131 ${effortX - 8},119 ${effortX + 8},119`} fill="#059669" />
                    <text x={effortX} y="62" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
                      P={appliedForce}N
                    </text>
                  </>
                ) : (
                  <>
                    <line
                      x1={effortX}
                      y1="130"
                      x2={effortX}
                      y2="76"
                      stroke="#059669"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <polygon points={`${effortX},69 ${effortX - 8},81 ${effortX + 8},81`} fill="#059669" />
                    <text x={effortX} y="58" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700">
                      P={appliedForce}N
                    </text>
                  </>
                )}
              </g>
            </g>
          </svg>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Brazo Resistencia</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
              {armR.toFixed(2)} m
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="text-[11px] text-slate-500 block">Brazo Potencia</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
              {armP.toFixed(2)} m
            </span>
          </div>
          <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-2.5">
            <span className="text-[11px] text-[#0B6E3D] block">Fuerza mínima nec.</span>
            <span className="font-mono tabular-nums text-sm font-bold text-[#0B6E3D]">
              {Math.round(requiredForceN)} N
            </span>
          </div>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            Tipo de palanca
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
            {([1, 2, 3] as LeverClass[]).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setLeverClass(cls)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  leverClass === cls
                    ? 'bg-white text-[#0B6E3D] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cls}.º Género
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">
                {leverClass === 1
                  ? 'Posición del punto de apoyo (fulcro)'
                  : leverClass === 2
                    ? 'Posición de la carga (resistencia)'
                    : 'Posición donde aplicas fuerza (potencia)'}
              </span>
              <span className="font-mono tabular-nums text-[#0B6E3D]">{fulcrumPct}%</span>
            </div>
            <input
              type="range"
              min={25}
              max={75}
              value={fulcrumPct}
              onChange={(e) => setFulcrumPct(Number(e.target.value))}
              className="casd-slider"
              aria-label="Ajustar posición en la palanca"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Masa de la carga (Resistencia)</span>
              <span className="font-mono tabular-nums text-[#DC2626]">
                {loadMass} kg ({loadForceN} N)
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              step={10}
              value={loadMass}
              onChange={(e) => setLoadMass(Number(e.target.value))}
              className="casd-slider"
              aria-label="Masa de la carga"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Tu fuerza aplicada (Potencia)</span>
              <span className="font-mono tabular-nums text-emerald-700">{appliedForce} N</span>
            </div>
            <input
              type="range"
              min={50}
              max={1200}
              step={10}
              value={appliedForce}
              onChange={(e) => setAppliedForce(Number(e.target.value))}
              className="casd-slider"
              aria-label="Fuerza aplicada"
            />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Observa:</strong>{' '}
          {leverClass === 1 &&
            'Al acercar el fulcro a la carga roja, el brazo de potencia crece y necesitas mucha menos fuerza para levantarla.'}
          {leverClass === 2 &&
            'En el 2.º género (carretilla), la carga siempre está entre el apoyo y tu mano: ¡siempre ahorras esfuerzo!'}
          {leverClass === 3 &&
            'En el 3.er género (pinzas), haces más fuerza que el peso de la carga, pero ganas velocidad y precisión en la punta.'}
        </div>
      </div>
    </div>
  );
}
