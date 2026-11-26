import {
  BookOpen,
  FlaskConical,
  Trophy,
  Gamepad2,
  ClipboardCheck,
  CheckCircle2,
  ArrowRight,
  Award,
  LogOut,
  Printer,
  ScrollText,
  User,
} from 'lucide-react';
import { AppSection, ExplorerProgress, MechanismId } from '../../types/app';
import { MODULES_DATA } from '../../data/modulesData';
import { BADGES, getStudentRank } from '../../data/badgesData';
import { MechanismIllustration } from '../common/MechanismIllustration';
import { SafeImage } from '../common/SafeImage';
import { APP_ASSETS } from '../../data/assets';

interface DashboardHubProps {
  progress: ExplorerProgress;
  overallCompletionPercent: number;
  onSelectModule: (id: MechanismId) => void;
  onNavigate: (section: AppSection) => void;
  onLogout: () => void;
}

export function DashboardHub({
  progress,
  overallCompletionPercent,
  onSelectModule,
  onNavigate,
  onLogout,
}: DashboardHubProps) {
  const rank = getStudentRank(progress.xp);
  const studentName = progress.profile?.name ?? 'Explorador CASD';
  const studentGrade = progress.profile?.grade ?? 'Tecnología e Informática';
  const studentGroup = progress.profile?.group ?? '1';
  const studentCode = progress.profile?.studentCode;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Student Personal Profile & Gamification Header Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <SafeImage
              src={APP_ASSETS.casdEmblem}
              alt="Escudo Colegio CASD José Prudencio Padilla"
              fallbackTitle="CASD"
              className="w-16 h-16 object-contain shrink-0 hidden sm:block"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                <span>Colegio CASD José Prudencio Padilla</span>
                <span aria-hidden="true">·</span>
                <span>{studentGrade}</span>
                <span aria-hidden="true">·</span>
                <span>Grupo {studentGroup}</span>
                {studentCode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-bold text-[#0B6E3D]">Código: {studentCode}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="text-[#0B6E3D] font-semibold">{rank.title}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                ¡Hola, {studentName}!
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl">{rank.message}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-xl px-4 py-3 min-w-[125px]">
              <span className="text-xs text-slate-600 block">Puntos totales</span>
              <span className="font-mono tabular-nums text-xl font-bold text-[#0B6E3D]">
                {progress.xp} XP
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-w-[125px]">
              <span className="text-xs text-slate-500 block">Insignias ganadas</span>
              <span className="font-mono tabular-nums text-xl font-bold text-[#D97706]">
                {progress.earnedBadges.length} / {BADGES.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mi-progreso')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              Mis resultados / Imprimir
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-slate-700">Progreso personal del explorador</span>
            <span className="font-mono tabular-nums text-[#0B6E3D]">
              {overallCompletionPercent}% completado
            </span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0B6E3D] rounded-full transition-all duration-500"
              style={{ width: `${overallCompletionPercent}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 font-mono tabular-nums">
            <span>Módulos: {progress.completedModules.length}/8</span>
            <span>Experimentos Lab: {progress.completedExperiments.length}/4</span>
            <span>Retos superados: {progress.completedChallenges.length}/4</span>
            <span>Misiones valle: {progress.gameCompletedMissions.length}/8</span>
            <span>Mejor evaluación: {progress.bestEvaluationPercentage}%</span>
          </div>
        </div>
      </section>

      {/* Personal Student Panel Quick Links (All 8 Personal Areas) */}
      <section aria-labelledby="panel-personal-heading" className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="panel-personal-heading" className="text-lg font-bold text-slate-900">
            Mi Panel Personal
          </h2>
          <span className="text-xs text-slate-500">Acceso directo a tus actividades y resultados</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {[
            { label: 'Mi perfil', section: 'mi-progreso' as AppSection, icon: User },
            { label: 'Módulos', section: 'modulos' as AppSection, icon: BookOpen },
            { label: 'Laboratorio', section: 'laboratorio' as AppSection, icon: FlaskConical },
            { label: 'Mechanic Valley', section: 'videojuego' as AppSection, icon: Gamepad2 },
            { label: 'Misiones', section: 'videojuego' as AppSection, icon: ScrollText },
            { label: 'Evaluaciones', section: 'evaluacion' as AppSection, icon: ClipboardCheck },
            { label: 'Mis resultados', section: 'mi-progreso' as AppSection, icon: Printer },
            { label: 'Medallas', section: 'mi-progreso' as AppSection, icon: Award },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="bg-white border border-slate-200 hover:border-[#0B6E3D] hover:bg-emerald-50/40 rounded-xl p-3 flex flex-col items-center text-center gap-1.5 transition-colors cursor-pointer"
              >
                <Icon className="w-5 h-5 text-[#0B6E3D]" />
                <span className="text-xs font-bold text-slate-800">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured 2D Educational Game: Mechanic Valley */}
      <section className="bg-[#074D2A] text-white border border-[#0B6E3D] rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold text-[#FDE047] tracking-wide">
            Videojuego Educativo 2D · Misiones y Taller de Construcción
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FDFCE6]">
            MECHANIC VALLEY: LA AVENTURA DE LOS MECANISMOS
          </h2>
          <p className="text-sm text-emerald-100 leading-relaxed">
            Personaliza tu explorador en pixel art, completa las 8 misiones educativas del valle,
            construye máquinas en el Taller y supera los 7 minijuegos mecánicos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('videojuego')}
            className="inline-flex items-center gap-2.5 px-6 py-4 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-display font-extrabold text-sm sm:text-base shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="w-5 h-5" />
            <span>¡Jugar Mechanic Valley!</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Quick Access to Flagship Interactive Zones */}
      <section aria-labelledby="zonas-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="zonas-heading" className="text-xl font-bold text-slate-900">
            Zonas de Experimentación y Desafío
          </h2>
          <span className="text-xs text-slate-500">Elige cómo aprender hoy</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('laboratorio')}
            className="bg-white border border-slate-200 hover:border-[#0B6E3D] rounded-2xl p-5 text-left transition-all flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#0B6E3D] flex items-center justify-center">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0B6E3D]">
                Laboratorio Virtual
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Manipula palancas, poleas, rampas y engranajes y registra tus pruebas.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E3D]">
              Abrir laboratorio <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('retos')}
            className="bg-white border border-slate-200 hover:border-[#D97706] rounded-2xl p-5 text-left transition-all flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-[#D97706]">
                Retos por Niveles
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                4 niveles progresivos desde Aprendiz hasta Ingeniero Inventor CASD.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D97706]">
              Ir a desafíos <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('juegos')}
            className="bg-white border border-slate-200 hover:border-[#15803D] rounded-2xl p-5 text-left transition-all flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-[#FDFCE6] border border-[#0B6E3D]/15 text-[#0B6E3D] flex items-center justify-center">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0B6E3D]">
                5 Minijuegos Educativos
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Adivina el mecanismo, une parejas, arma máquinas y supera Verdadero o Falso.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E3D]">
              Jugar ahora <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('evaluacion')}
            className="bg-white border border-slate-200 hover:border-[#074D2A] rounded-2xl p-5 text-left transition-all flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#074D2A] flex items-center justify-center">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-[#074D2A]">
                Evaluación Final (20 Preg.)
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Preguntas aleatorias de todos los temas con diagnóstico por módulo.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#074D2A]">
              Presentar examen <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* 8 Learning Modules Grid */}
      <section aria-labelledby="modulos-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2 id="modulos-heading" className="text-xl font-bold text-slate-900">
              Ruta de Aprendizaje: 8 Módulos Interactivos
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Cada módulo incluye: Descubre · Aprende · Explora · Practica · Demuestra
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs font-semibold text-[#0B6E3D]">
            {progress.completedModules.length} de 8 completados
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MODULES_DATA.map((mod) => {
            const isDone = progress.completedModules.includes(mod.id);
            return (
              <div
                key={mod.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#0B6E3D] transition-colors"
              >
                <div>
                  <div className="p-3 bg-slate-50 border-b border-slate-100">
                    <MechanismIllustration mechanism={mod.id} className="w-full h-32" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-[#0B6E3D]">Módulo {mod.number}</span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completado
                        </span>
                      ) : (
                        <span>5 pasos</span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug mb-1.5">
                      {mod.shortTitle}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {mod.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                      isDone
                        ? 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        : 'bg-[#0B6E3D] text-white hover:bg-[#074D2A]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {isDone ? 'Repasar módulo' : 'Explorar módulo'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Everyday Machines Spotlight + Badges Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1">
              Mecanismos en tu vida diaria
            </h2>
            <p className="text-xs text-slate-600 mb-4">
              Desde unas tijeras hasta la transmisión de tu bicicleta, todos aplican los principios que estudiarás aquí.
            </p>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
            <SafeImage
              src={APP_ASSETS.everydayMachines}
              alt="Máquinas cotidianas: bicicleta, tijeras, polipasto y prensa de tornillo"
              fallbackTitle="Máquinas cotidianas"
              className="w-full h-56 object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Vitrina de Medallas e Insignias
              </h2>
              <p className="text-xs text-slate-600">
                Desbloquéalas completando módulos, experimentos del laboratorio, retos y juegos.
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs font-bold text-[#0B6E3D]">
              {progress.earnedBadges.length}/{BADGES.length}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {BADGES.slice(0, 9).map((badge) => {
              const unlocked = progress.earnedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  title={badge.description}
                  className={`rounded-xl border p-3 flex items-start gap-2.5 ${
                    unlocked
                      ? 'bg-[#FDFCE6] border-[#0B6E3D]/30 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <Award
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      unlocked ? 'text-[#0B6E3D]' : 'text-slate-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{badge.title}</p>
                    <p className="text-[11px] truncate">
                      {unlocked ? 'Desbloqueada' : 'Por descubrir'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
