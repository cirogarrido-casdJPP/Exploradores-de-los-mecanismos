import { useState } from 'react';
import { ArrowRight, Compass, Wrench, Trophy, CheckCircle2 } from 'lucide-react';
import { APP_ASSETS } from '../../data/assets';
import { SafeImage } from '../common/SafeImage';
import { StudentProfile } from '../../types/app';

interface WelcomeScreenProps {
  existingProfile: StudentProfile | null;
  completedCount: number;
  xp: number;
  onStart: (name: string, grade: string, enrolledDate: string) => void;
}

const GRADES = [
  '6° (Sexto)',
  '7° (Séptimo)',
  '8° (Octavo)',
  '9° (Noveno)',
  '10° (Décimo)',
  '11° (Undécimo)',
];

function getTodayLocalDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function WelcomeScreen({
  existingProfile,
  completedCount,
  xp,
  onStart,
}: WelcomeScreenProps) {
  const [name, setName] = useState(existingProfile?.name ?? '');
  const [grade, setGrade] = useState(existingProfile?.grade ?? '8° (Octavo)');
  const [enrolledDate, setEnrolledDate] = useState(
    existingProfile?.enrolledDate ?? getTodayLocalDate()
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('Por favor escribe tu nombre completo para continuar.');
      return;
    }
    setErrorMsg('');
    onStart(name.trim(), grade, enrolledDate || getTodayLocalDate());
  };

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex flex-col justify-between">
      {/* Official CASD Green Top Ribbon */}
      <div className="bg-[#0B6E3D] text-white py-2.5 px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
          <span className="font-semibold text-[#FDFCE6]">
            Institución Educativa CASD José Prudencio Padilla · Barrancabermeja
          </span>
          <span className="text-emerald-100">Área de Tecnología e Informática</span>
        </div>
      </div>

      {/* Main Split Hero */}
      <main className="flex-1 flex items-center py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-6xl w-full mx-auto space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: Title, Official Logo, Identity, Student Form */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 mb-6 bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-2xl p-3.5">
                  <SafeImage
                    src={APP_ASSETS.casdEmblem}
                    alt="Escudo oficial Institución Educativa CASD José Prudencio Padilla"
                    fallbackTitle="CASD"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#0B6E3D] tracking-wide">
                      Colegio CASD José Prudencio Padilla
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      Área de Tecnología e Informática
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Barrancabermeja, Santander
                    </p>
                  </div>
                </div>

                <h1
                  className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#074D2A] leading-[1.12] tracking-tight mb-4"
                  style={{ textWrap: 'balance' }}
                >
                  EXPLORADORES DE LOS MECANISMOS
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
                  Descubre cómo funcionan las máquinas que mueven el mundo. Experimenta con
                  palancas, poleas, planos inclinados y engranajes en simulaciones interactivas.
                </p>
              </div>

              {existingProfile && completedCount > 0 && (
                <div className="mb-5 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs text-[#074D2A]">
                    <span className="font-bold block">
                      Sesión guardada: {existingProfile.name} · {existingProfile.grade}
                    </span>
                    <span className="text-slate-600 font-mono tabular-nums">
                      {completedCount}/8 módulos completados · {xp} puntos XP
                    </span>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-[#0B6E3D] shrink-0" />
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="student-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nombre completo
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Ej. Sofía Martínez Pérez"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E3D] focus:ring-2 focus:ring-[#0B6E3D]/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="student-grade" className="block text-xs font-bold text-slate-700 mb-1.5">
                      Grado
                    </label>
                    <select
                      id="student-grade"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D] focus:ring-2 focus:ring-[#0B6E3D]/20 cursor-pointer"
                    >
                      {GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="student-date" className="block text-xs font-bold text-slate-700 mb-1.5">
                      Fecha de ingreso
                    </label>
                    <input
                      id="student-date"
                      type="date"
                      value={enrolledDate}
                      onChange={(e) => setEnrolledDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D] focus:ring-2 focus:ring-[#0B6E3D]/20"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-[#DC2626]" role="alert">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white font-display font-bold text-base tracking-wide shadow-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>¡COMENZAR A EXPLORAR!</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            </div>

            {/* Right Column: Hero Illustration */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex-1 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                <SafeImage
                  src={APP_ASSETS.heroWorkshop}
                  alt="Ilustración educativa de máquinas y mecanismos: engranajes, polea, palanca, plano inclinado y tornillo"
                  fallbackTitle="Taller de Mecanismos CASD"
                  className="w-full h-full object-cover min-h-[260px]"
                />
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <span>Las Máquinas y los Mecanismos</span>
                <span aria-hidden="true">·</span>
                <span>Simulaciones interactivas</span>
                <span aria-hidden="true">·</span>
                <span>Progreso guardado en tu dispositivo</span>
              </div>
            </div>
          </div>

          {/* 3-Column Feature Summary Strip below Hero */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#0B6E3D] flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">8 Módulos Guiados</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Descubre, aprende, experimenta, practica y demuestra lo aprendido paso a paso.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#FDFCE6] border border-[#0B6E3D]/15 text-[#0B6E3D] flex items-center justify-center shrink-0">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Laboratorio Virtual</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Cambia pesos, ángulos y engranajes en vivo para comparar resultados reales.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Retos, Juegos y Medallas</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Supera 4 niveles de desafío, 5 minijuegos y la evaluación final de 20 preguntas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
