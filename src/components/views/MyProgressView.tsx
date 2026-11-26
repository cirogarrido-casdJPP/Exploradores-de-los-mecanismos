import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  FileDown,
  FileText,
  Gamepad2,
  Printer,
  Save,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { APP_ASSETS } from '../../data/assets';
import { BADGES, getStudentRank } from '../../data/badgesData';
import { MODULES_DATA } from '../../data/modulesData';
import { GAME_BADGES } from '../../game/missionsData';
import { AppSection, ExplorerProgress, MechanismId } from '../../types/app';
import { SafeImage } from '../common/SafeImage';

interface MyProgressViewProps {
  progress: ExplorerProgress;
  overallCompletionPercent: number;
  onUpdateProfile: (name: string, grade: string, enrolledDate?: string, group?: string) => void;
  onSaveObservation?: (note: string) => void;
  readOnlyObservation?: boolean;
  onNavigate: (section: AppSection) => void;
  onSelectModule: (id: MechanismId) => void;
}

type PrintMode = 'full' | 'history';

const GRADES = ['8° (Octavo)'];

const GROUPS = ['1', '2', '3', '4', '5', '6', '7'];

function formatDateTimeEs(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function formatDateOnlyEs(dateStr: string): string {
  if (!dateStr) return 'No registrada';
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    if (y && m && d) {
      return new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date(y, m - 1, d));
    }
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function MyProgressView({
  progress,
  overallCompletionPercent,
  onUpdateProfile,
  onSaveObservation,
  readOnlyObservation = true,
  onNavigate,
  onSelectModule,
}: MyProgressViewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(progress.profile?.name ?? '');
  const [gradeInput, setGradeInput] = useState(progress.profile?.grade ?? '8° (Octavo)');
  const [groupInput, setGroupInput] = useState(progress.profile?.group ?? '1');
  const [dateInput, setDateInput] = useState(
    progress.profile?.enrolledDate ?? new Date().toISOString().slice(0, 10)
  );
  const [profileError, setProfileError] = useState('');

  const [printMode, setPrintMode] = useState<PrintMode>('full');
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [observationDraft, setObservationDraft] = useState(progress.teacherObservation ?? '');
  const [observationSaved, setObservationSaved] = useState(false);

  const studentName = progress.profile?.name ?? 'Explorador CASD';
  const studentGrade = progress.profile?.grade ?? 'Sin asignar';
  const studentGroup = progress.profile?.group ?? '1';
  const studentCode = progress.profile?.studentCode ?? '—';
  const enrolledDate = progress.profile?.enrolledDate ?? new Date().toISOString().slice(0, 10);
  const rank = getStudentRank(progress.xp);
  const history = progress.evaluationHistory ?? [];
  const gameHistory = progress.gameActivityResults ?? [];
  const gameMissions = progress.gameCompletedMissions ?? [];
  const gameConstructions = progress.gameCompletedConstructions ?? [];
  const gameMinigames = progress.gameCompletedMinigames ?? [];
  const gameBadges = progress.gameEarnedBadges ?? [];

  // Calculate real per-module performance from actual student activity
  const moduleStats = useMemo(() => {
    return MODULES_DATA.map((mod) => {
      const completed = progress.completedModules.includes(mod.id);
      const practiced = progress.completedPractice.includes(mod.id);

      // Gather real percentages for this module from module quizzes and final evaluations
      const percentages: number[] = [];
      history.forEach((rec) => {
        if (rec.type === 'modulo' && rec.moduleId === mod.id) {
          percentages.push(rec.percentage);
        }
        if (rec.type === 'final' && rec.moduleBreakdown?.[mod.id]) {
          const b = rec.moduleBreakdown[mod.id];
          if (b.total > 0) {
            percentages.push(Math.round((b.correct / b.total) * 100));
          }
        }
      });

      const bestScore = percentages.length > 0 ? Math.max(...percentages) : null;
      let masteryPercent = 0;
      if (bestScore !== null) {
        masteryPercent = bestScore;
      } else if (completed) {
        masteryPercent = 100;
      } else if (practiced) {
        masteryPercent = 40;
      }

      return {
        id: mod.id,
        number: mod.number,
        shortTitle: mod.shortTitle,
        title: mod.title,
        completed,
        practiced,
        bestScore,
        masteryPercent,
      };
    });
  }, [progress.completedModules, progress.completedPractice, history]);

  const masteredTopics = useMemo(
    () =>
      moduleStats.filter(
        (m) => (m.bestScore !== null && m.bestScore >= 70) || (m.completed && m.bestScore === null)
      ),
    [moduleStats]
  );

  const reinforceTopics = useMemo(
    () =>
      moduleStats.filter(
        (m) => (m.bestScore !== null && m.bestScore < 70) || (!m.completed && m.bestScore === null)
      ),
    [moduleStats]
  );

  // Real evaluation summary metrics
  const evalSummary = useMemo(() => {
    if (history.length === 0) {
      return { avgPercent: 0, avgGrade: 0, bestGrade: 0, totalCorrect: 0, totalQuestions: 0 };
    }
    const sumPct = history.reduce((acc, r) => acc + r.percentage, 0);
    const sumGrade = history.reduce((acc, r) => acc + r.gradeScore, 0);
    const bestGrade = Math.max(...history.map((r) => r.gradeScore));
    const totalCorrect = history.reduce((acc, r) => acc + r.correctAnswers, 0);
    const totalQuestions = history.reduce((acc, r) => acc + r.totalQuestions, 0);
    return {
      avgPercent: Math.round(sumPct / history.length),
      avgGrade: Number((sumGrade / history.length).toFixed(1)),
      bestGrade,
      totalCorrect,
      totalQuestions,
    };
  }, [history]);

  const totalActivitiesCount =
    progress.completedModules.length +
    progress.completedPractice.length +
    progress.completedExperiments.length +
    progress.completedChallenges.length +
    progress.playedGames.length;

  const triggerPrint = (mode: PrintMode) => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim().length < 2) {
      setProfileError('Ingresa tu nombre completo para actualizar el perfil.');
      return;
    }
    setProfileError('');
    onUpdateProfile(nameInput.trim(), gradeInput, dateInput, groupInput);
    setEditingProfile(false);
  };

  const handleSaveObs = () => {
    if (!onSaveObservation || readOnlyObservation) return;
    onSaveObservation(observationDraft.trim());
    setObservationSaved(true);
    setTimeout(() => setObservationSaved(false), 2000);
  };

  const todayFormatted = new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  // SVG Ring math
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - overallCompletionPercent / 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* ON-SCREEN INTERACTIVE INTERFACE (hidden when printing) */}
      <div className="no-print space-y-8">
        {/* Top Student Profile & Print Actions Header */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <SafeImage
                src={APP_ASSETS.casdEmblem}
                alt="Escudo Colegio CASD José Prudencio Padilla"
                fallbackTitle="CASD"
                className="w-16 h-16 object-contain shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                  <span>Mi progreso académico</span>
                  <span aria-hidden="true">·</span>
                  <span>Colegio CASD José Prudencio Padilla</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0B6E3D] font-semibold">{rank.title}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  {studentName}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#0B6E3D]" />
                    Grado: <strong className="text-slate-800">{studentGrade}</strong> · Grupo:{' '}
                    <strong className="text-slate-800">{studentGroup}</strong>
                  </span>
                  {studentCode !== '—' && (
                    <span className="font-mono text-xs text-[#0B6E3D] font-bold">
                      Código: {studentCode}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#0B6E3D]" />
                    Fecha de ingreso:{' '}
                    <strong className="text-slate-800">{formatDateOnlyEs(enrolledDate)}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setNameInput(progress.profile?.name ?? '');
                  setGradeInput(progress.profile?.grade ?? '8° (Octavo)');
                  setGroupInput(progress.profile?.group ?? '1');
                  setDateInput(enrolledDate);
                  setEditingProfile((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Edit3 className="w-4 h-4" />
                Editar perfil
              </button>

              <button
                type="button"
                onClick={() => triggerPrint('full')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" />
                IMPRIMIR MIS RESULTADOS
              </button>
            </div>
          </div>

          {/* Inline Student Profile Editor */}
          {editingProfile && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-2xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#074D2A]">Actualizar perfil del estudiante</h2>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                  aria-label="Cerrar editor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="edit-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre completo
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
                  />
                </div>
                <div>
                  <label htmlFor="edit-grade" className="block text-xs font-bold text-slate-700 mb-1">
                    Grado
                  </label>
                  <select
                    id="edit-grade"
                    value={gradeInput}
                    onChange={(e) => setGradeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="edit-group" className="block text-xs font-bold text-slate-700 mb-1">
                    Grupo
                  </label>
                  <select
                    id="edit-group"
                    value={groupInput}
                    onChange={(e) => setGroupInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
                  >
                    {GROUPS.map((grp) => (
                      <option key={grp} value={grp}>
                        Grupo {grp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {profileError && <p className="text-xs font-semibold text-[#DC2626]">{profileError}</p>}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Guardar datos
                </button>
              </div>
            </form>
          )}

          {/* Print Options Bar */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => triggerPrint('full')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#074D2A] hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                Imprimir informe completo
              </button>
              <button
                type="button"
                onClick={() => triggerPrint('history')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                Imprimir historial de evaluaciones
              </button>
              <button
                type="button"
                onClick={() => triggerPrint('full')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                Guardar como PDF
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowPrintPreview((v) => !v)}
              className="text-xs font-bold text-[#0B6E3D] hover:underline cursor-pointer"
            >
              {showPrintPreview ? 'Ocultar vista previa del informe' : 'Ver vista previa del informe'}
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Consejo para guardar en PDF: haz clic en &ldquo;Guardar como PDF&rdquo; y en la ventana de
            impresión selecciona <strong>Guardar como PDF</strong> como destino.
          </p>
        </section>

        {/* KPI Cards + Circular Progress Gauge */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Overall Gauge Card */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-5">
            <svg width="104" height="104" viewBox="0 0 104 104" className="shrink-0">
              <circle
                cx="52"
                cy="52"
                r={ringRadius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="10"
              />
              <circle
                cx="52"
                cy="52"
                r={ringRadius}
                fill="none"
                stroke="#0B6E3D"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 52 52)"
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
              <text
                x="52"
                y="56"
                textAnchor="middle"
                fill="#074D2A"
                fontSize="18"
                fontWeight="800"
                className="font-mono"
              >
                {overallCompletionPercent}%
              </text>
            </svg>
            <div>
              <p className="text-xs font-semibold text-slate-500">Progreso general</p>
              <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">{rank.title}</h2>
              <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
                {progress.xp} XP acumulados
              </p>
            </div>
          </div>

          {/* 4 Numeric Metrics */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-xs text-slate-500 font-medium">Módulos completados</span>
              <span className="font-mono tabular-nums text-2xl font-extrabold text-[#0B6E3D] mt-2">
                {progress.completedModules.length} / 8
              </span>
              <span className="text-[11px] text-slate-500 mt-1">
                {Math.round((progress.completedModules.length / 8) * 100)}% del temario
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-xs text-slate-500 font-medium">Actividades realizadas</span>
              <span className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-2">
                {totalActivitiesCount}
              </span>
              <span className="text-[11px] text-slate-500 mt-1">
                Prácticas, lab, retos y juegos
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-xs text-slate-500 font-medium">Evaluaciones</span>
              <span className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-2">
                {history.length}
              </span>
              <span className="text-[11px] text-slate-500 mt-1">
                Promedio: {history.length > 0 ? `${evalSummary.avgPercent}%` : 'Sin intentos'}
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-xs text-slate-500 font-medium">Mejor calificación</span>
              <span className="font-mono tabular-nums text-2xl font-extrabold text-[#D97706] mt-2">
                {history.length > 0 ? `${evalSummary.bestGrade.toFixed(1)} / 5.0` : '—'}
              </span>
              <span className="text-[11px] text-slate-500 mt-1">
                Medallas: {progress.earnedBadges.length}/{BADGES.length}
              </span>
            </div>
          </div>
        </section>

        {/* Visual Charts Row: Bar Chart by Module + Activity Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* SVG Bar Chart of Module Mastery */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#0B6E3D]" />
                  Rendimiento por Módulo
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Porcentaje real alcanzado en comprobaciones, prácticas y evaluación final.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500">0% – 100%</span>
            </div>

            <div className="space-y-3 pt-1">
              {moduleStats.map((m) => (
                <div key={m.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => onSelectModule(m.id)}
                      className="font-semibold text-slate-800 hover:text-[#0B6E3D] text-left cursor-pointer truncate"
                    >
                      M{m.number}. {m.shortTitle}
                    </button>
                    <span className="font-mono tabular-nums font-bold text-slate-700 shrink-0 ml-2">
                      {m.masteryPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        m.masteryPercent >= 70
                          ? 'bg-[#0B6E3D]'
                          : m.masteryPercent > 0
                            ? 'bg-[#D97706]'
                            : 'bg-slate-200'
                      }`}
                      style={{ width: `${m.masteryPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Progress Breakdown */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Desglose de Actividades</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Avance real registrado en cada área de la plataforma.
              </p>
            </div>

            <div className="space-y-3.5">
              {[
                {
                  label: 'Módulos completados',
                  done: progress.completedModules.length,
                  total: 8,
                },
                {
                  label: 'Prácticas interactivas',
                  done: progress.completedPractice.length,
                  total: 8,
                },
                {
                  label: 'Experimentos en Laboratorio',
                  done: progress.completedExperiments.length,
                  total: 4,
                },
                {
                  label: 'Niveles de Retos superados',
                  done: progress.completedChallenges.length,
                  total: 4,
                },
                {
                  label: 'Minijuegos completados',
                  done: progress.playedGames.length,
                  total: 5,
                },
              ].map((row) => {
                const pct = Math.round((row.done / row.total) * 100);
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">{row.label}</span>
                      <span className="font-mono tabular-nums text-[#0B6E3D]">
                        {row.done} / {row.total}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#15803D] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-xl p-3.5 text-xs text-slate-700">
              <strong className="text-[#074D2A]">Diagnóstico actual:</strong>{' '}
              {masteredTopics.length > 0
                ? `Dominas ${masteredTopics.length} de 8 temas.`
                : 'Completa tu primer módulo o evaluación para generar tu diagnóstico.'}
            </div>
          </div>
        </section>

        {/* Evaluation History Table */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Historial de Evaluaciones</h2>
              <p className="text-xs text-slate-500">
                Cada comprobación de módulo, reto o evaluación final se guarda automáticamente al
                finalizar.
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => triggerPrint('history')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir solo tabla
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                Aún no tienes evaluaciones registradas.
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Cuando finalices la comprobación de un módulo, un nivel de retos o la Evaluación
                Final de 20 preguntas, tu calificación real aparecerá aquí automáticamente.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('modulos')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-800 hover:bg-slate-200 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Ir a Módulos
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('evaluacion')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-xs font-bold text-white hover:bg-[#074D2A] cursor-pointer"
                >
                  Presentar Evaluación Final
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs">
                    <th className="py-3 pr-4 font-semibold">Nombre de la evaluación</th>
                    <th className="py-3 pr-4 font-semibold">Fecha</th>
                    <th className="py-3 pr-4 font-semibold text-right">Preguntas</th>
                    <th className="py-3 pr-4 font-semibold text-right">Correctas</th>
                    <th className="py-3 pr-4 font-semibold text-right">Incorrectas</th>
                    <th className="py-3 pr-4 font-semibold text-right">Calificación</th>
                    <th className="py-3 font-semibold text-right">Aciertos (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-semibold text-slate-900">{rec.name}</td>
                      <td className="py-3 pr-4 text-xs text-slate-600 font-mono tabular-nums whitespace-nowrap">
                        {formatDateTimeEs(rec.date)}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-700">
                        {rec.totalQuestions}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                        {rec.correctAnswers}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-[#DC2626]">
                        {rec.incorrectAnswers}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-[#0B6E3D]">
                        {rec.gradeScore.toFixed(1)} / 5.0
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums font-bold">
                        <span
                          className={
                            rec.percentage >= 60 ? 'text-emerald-700' : 'text-[#DC2626]'
                          }
                        >
                          {rec.percentage}% · {rec.percentage >= 60 ? 'Aprobado' : 'Reforzar'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Videojuego Educativo: Mechanic Valley (Differentiated Section) */}
        <section className="bg-white border-2 border-[#0B6E3D]/25 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-[#0B6E3D]" />
                <h2 className="text-lg font-bold text-slate-900">
                  Resultados del Videojuego: Mechanic Valley
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Registro independiente de misiones, construcciones y minijuegos jugados en Mechanic Valley.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('videojuego')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              Ir a Mechanic Valley
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-xl p-3.5">
              <span className="text-xs text-slate-600 block">Misiones completadas</span>
              <strong className="font-mono tabular-nums text-xl font-extrabold text-[#0B6E3D]">
                {gameMissions.length} / 8
              </strong>
            </div>
            <div className="bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-xl p-3.5">
              <span className="text-xs text-slate-600 block">Retos de Construcción</span>
              <strong className="font-mono tabular-nums text-xl font-extrabold text-slate-900">
                {gameConstructions.length} / 3
              </strong>
            </div>
            <div className="bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-xl p-3.5">
              <span className="text-xs text-slate-600 block">Minijuegos del valle</span>
              <strong className="font-mono tabular-nums text-xl font-extrabold text-[#D97706]">
                {gameMinigames.length} / 7
              </strong>
            </div>
            <div className="bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-xl p-3.5">
              <span className="text-xs text-slate-600 block">Medallas y Logros</span>
              <strong className="font-mono tabular-nums text-xl font-extrabold text-slate-900">
                {gameBadges.length} / {GAME_BADGES.length}
              </strong>
            </div>
          </div>

          {gameHistory.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center text-xs text-slate-600">
              Aún no hay actividades completadas en Mechanic Valley. Completa misiones, construye en el Taller o supera minijuegos para ver aquí tus aciertos, errores y temas trabajados.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs">
                    <th className="py-2.5 pr-4 font-semibold">Actividad en Mechanic Valley</th>
                    <th className="py-2.5 pr-4 font-semibold">Tipo</th>
                    <th className="py-2.5 pr-4 font-semibold">Tema trabajado</th>
                    <th className="py-2.5 pr-4 font-semibold">Fecha</th>
                    <th className="py-2.5 pr-4 font-semibold text-right">Aciertos</th>
                    <th className="py-2.5 pr-4 font-semibold text-right">Errores</th>
                    <th className="py-2.5 pr-4 font-semibold text-right">Puntaje</th>
                    <th className="py-2.5 font-semibold text-right">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {gameHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">{item.name}</td>
                      <td className="py-2.5 pr-4 text-xs capitalize text-slate-600">{item.kind}</td>
                      <td className="py-2.5 pr-4 text-xs text-[#0B6E3D] font-semibold">{item.topic}</td>
                      <td className="py-2.5 pr-4 text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {formatDateTimeEs(item.date)}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                        {item.correctAnswers}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[#DC2626] font-semibold">
                        {item.incorrectAnswers}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums font-bold">
                        {item.scorePercent}%
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-bold text-[#0B6E3D]">
                        {item.gradeScore.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {gameBadges.length > 0 && (
            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Insignias y Medallas obtenidas en Mechanic Valley
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {GAME_BADGES.filter((b) => gameBadges.includes(b.id)).map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-[#0B6E3D]/30 bg-emerald-50/60 p-2.5 flex items-start gap-2"
                  >
                    <Award className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{b.title}</p>
                      <p className="text-[11px] text-slate-600 capitalize">{b.kind}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Teacher Observation (Read-Only for Student) + Complete Badges Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Observaciones del docente</h2>
            {readOnlyObservation ? (
              <>
                <p className="text-xs text-slate-500">
                  Anotaciones pedagógicas registradas por tu docente de Tecnología e Informática.
                </p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm text-slate-800 leading-relaxed min-h-[96px]">
                  {progress.teacherObservation ? (
                    <p className="whitespace-pre-line">{progress.teacherObservation}</p>
                  ) : (
                    <p className="text-slate-500 italic">
                      Sin observaciones registradas aún por el docente.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-500">
                  Opcional: escribe aquí una anotación antes de imprimir.
                </p>
                <textarea
                  rows={4}
                  value={observationDraft}
                  onChange={(e) => setObservationDraft(e.target.value)}
                  placeholder="Ej. Excelente participación en el laboratorio de palancas y engranajes..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-700 font-semibold">
                    {observationSaved ? 'Observación guardada' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveObs}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Guardar observación
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Medallas y Logros ({progress.earnedBadges.length} / {BADGES.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {BADGES.map((badge) => {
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
                        {unlocked ? 'Obtenida' : 'Pendiente'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* PRINTABLE ACADEMIC REPORT (shown on screen if Preview toggled, and ALWAYS rendered cleanly in @media print) */}
      <div
        id="printable-academic-report"
        className={
          showPrintPreview
            ? 'bg-white border-2 border-[#0B6E3D]/30 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6'
            : 'print-only space-y-5 text-slate-900'
        }
      >
        {/* Report Header */}
        <div className="border-b-2 border-[#0B6E3D] pb-4 flex items-center justify-between gap-4 print-break-avoid">
          <div className="flex items-center gap-4">
            <img
              src={APP_ASSETS.casdEmblem}
              alt="Logo Colegio CASD José Prudencio Padilla"
              className="w-16 h-16 object-contain shrink-0"
            />
            <div>
              <p className="text-xs font-bold text-[#0B6E3D] uppercase tracking-wider">
                Colegio CASD José Prudencio Padilla · Barrancabermeja
              </p>
              <h2 className="text-xl font-extrabold text-slate-900">
                {printMode === 'history'
                  ? 'Historial Oficial de Evaluaciones'
                  : 'Informe Académico de Desempeño'}
              </h2>
              <p className="text-xs text-slate-600">
                Área: Tecnología e Informática · Proyecto: Exploradores de los Mecanismos
              </p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Fecha de emisión:</p>
            <p>{todayFormatted}</p>
          </div>
        </div>

        {/* Student Identification */}
        <div className="grid grid-cols-4 gap-4 bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-4 text-xs print-break-avoid">
          <div>
            <span className="text-slate-500 block">Nombre del estudiante</span>
            <strong className="text-sm text-slate-900">{studentName}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Grado y Grupo</span>
            <strong className="text-sm text-slate-900">
              {studentGrade} · Grupo {studentGroup}
            </strong>
          </div>
          <div>
            <span className="text-slate-500 block">Código</span>
            <strong className="text-sm font-mono text-slate-900">{studentCode}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Fecha de ingreso</span>
            <strong className="text-sm text-slate-900">{formatDateOnlyEs(enrolledDate)}</strong>
          </div>
        </div>

        {/* Progress Summary (Full Report) */}
        {printMode === 'full' && (
          <div className="space-y-2 print-break-avoid">
            <h3 className="text-sm font-bold text-[#0B6E3D] uppercase tracking-wide">
              1. Resumen del Progreso
            </h3>
            <div className="grid grid-cols-4 gap-3 text-xs">
              <div className="border border-slate-300 rounded-lg p-3">
                <span className="text-slate-500 block">Progreso general</span>
                <strong className="font-mono text-base text-[#0B6E3D]">
                  {overallCompletionPercent}%
                </strong>
              </div>
              <div className="border border-slate-300 rounded-lg p-3">
                <span className="text-slate-500 block">Módulos completados</span>
                <strong className="font-mono text-base text-slate-900">
                  {progress.completedModules.length} / 8
                </strong>
              </div>
              <div className="border border-slate-300 rounded-lg p-3">
                <span className="text-slate-500 block">Actividades y Lab</span>
                <strong className="font-mono text-base text-slate-900">
                  {totalActivitiesCount} realizadas
                </strong>
              </div>
              <div className="border border-slate-300 rounded-lg p-3">
                <span className="text-slate-500 block">Puntos y Medallas</span>
                <strong className="font-mono text-base text-slate-900">
                  {progress.xp} XP · {progress.earnedBadges.length} logros
                </strong>
              </div>
            </div>
          </div>
        )}

        {/* Evaluation Results Table */}
        <div className="space-y-2 print-break-avoid">
          <h3 className="text-sm font-bold text-[#0B6E3D] uppercase tracking-wide">
            {printMode === 'history' ? 'Registro de Evaluaciones' : '2. Resultados de las Evaluaciones'}
          </h3>
          {history.length === 0 ? (
            <p className="text-xs text-slate-600 border border-slate-300 rounded-lg p-3">
              El estudiante aún no registra evaluaciones presentadas.
            </p>
          ) : (
            <table className="w-full text-left text-xs border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="p-2 border-r border-slate-300 font-bold">Evaluación</th>
                  <th className="p-2 border-r border-slate-300 font-bold">Fecha</th>
                  <th className="p-2 border-r border-slate-300 font-bold text-right">Preg.</th>
                  <th className="p-2 border-r border-slate-300 font-bold text-right">Correctas</th>
                  <th className="p-2 border-r border-slate-300 font-bold text-right">Incorrectas</th>
                  <th className="p-2 border-r border-slate-300 font-bold text-right">Nota</th>
                  <th className="p-2 font-bold text-right">Aciertos</th>
                </tr>
              </thead>
              <tbody>
                {history.map((rec) => (
                  <tr key={rec.id} className="border-b border-slate-200">
                    <td className="p-2 border-r border-slate-200 font-semibold">{rec.name}</td>
                    <td className="p-2 border-r border-slate-200 font-mono tabular-nums">
                      {formatDateTimeEs(rec.date)}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right font-mono tabular-nums">
                      {rec.totalQuestions}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right font-mono tabular-nums">
                      {rec.correctAnswers}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right font-mono tabular-nums">
                      {rec.incorrectAnswers}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right font-mono tabular-nums font-bold">
                      {rec.gradeScore.toFixed(1)}
                    </td>
                    <td className="p-2 text-right font-mono tabular-nums font-bold">
                      {rec.percentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Completed Modules, Game Results, Mastered & Reinforce Topics, Teacher Observations (Full Report) */}
        {printMode === 'full' && (
          <>
            {/* Section 3: Differentiated Mechanic Valley Results */}
            <div className="space-y-2 print-break-avoid">
              <h3 className="text-sm font-bold text-[#0B6E3D] uppercase tracking-wide">
                3. Resultados en Videojuego Educativo: Mechanic Valley
              </h3>
              <div className="grid grid-cols-4 gap-2 text-xs">
                <div className="border border-slate-300 rounded-lg p-2.5">
                  <span className="text-slate-500 block">Misiones completadas</span>
                  <strong className="font-mono text-sm text-[#0B6E3D]">{gameMissions.length} / 8</strong>
                </div>
                <div className="border border-slate-300 rounded-lg p-2.5">
                  <span className="text-slate-500 block">Construcciones</span>
                  <strong className="font-mono text-sm">{gameConstructions.length} / 3</strong>
                </div>
                <div className="border border-slate-300 rounded-lg p-2.5">
                  <span className="text-slate-500 block">Minijuegos</span>
                  <strong className="font-mono text-sm">{gameMinigames.length} / 7</strong>
                </div>
                <div className="border border-slate-300 rounded-lg p-2.5">
                  <span className="text-slate-500 block">Medallas / Logros</span>
                  <strong className="font-mono text-sm">
                    {gameBadges.length} / {GAME_BADGES.length}
                  </strong>
                </div>
              </div>
              {gameHistory.length > 0 ? (
                <table className="w-full text-left text-xs border border-slate-300 border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-300">
                      <th className="p-2 border-r border-slate-300 font-bold">Actividad</th>
                      <th className="p-2 border-r border-slate-300 font-bold">Tipo</th>
                      <th className="p-2 border-r border-slate-300 font-bold">Tema</th>
                      <th className="p-2 border-r border-slate-300 font-bold text-right">Aciertos</th>
                      <th className="p-2 border-r border-slate-300 font-bold text-right">Errores</th>
                      <th className="p-2 border-r border-slate-300 font-bold text-right">Puntaje</th>
                      <th className="p-2 font-bold text-right">Nota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gameHistory.slice(0, 15).map((item) => (
                      <tr key={item.id} className="border-b border-slate-200">
                        <td className="p-2 border-r border-slate-200 font-semibold">{item.name}</td>
                        <td className="p-2 border-r border-slate-200 capitalize">{item.kind}</td>
                        <td className="p-2 border-r border-slate-200">{item.topic}</td>
                        <td className="p-2 border-r border-slate-200 text-right font-mono tabular-nums">
                          {item.correctAnswers}
                        </td>
                        <td className="p-2 border-r border-slate-200 text-right font-mono tabular-nums">
                          {item.incorrectAnswers}
                        </td>
                        <td className="p-2 border-r border-slate-200 text-right font-mono tabular-nums">
                          {item.scorePercent}%
                        </td>
                        <td className="p-2 text-right font-mono tabular-nums font-bold">
                          {item.gradeScore.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-slate-600 border border-slate-300 rounded-lg p-3">
                  Sin misiones, construcciones o minijuegos registrados aún en Mechanic Valley.
                </p>
              )}
              {gameBadges.length > 0 && (
                <p className="text-xs text-slate-700">
                  <strong>Logros obtenidos en el videojuego:</strong>{' '}
                  {GAME_BADGES.filter((b) => gameBadges.includes(b.id))
                    .map((b) => b.title)
                    .join(' · ')}
                </p>
              )}
            </div>

            <div className="space-y-2 print-break-avoid">
              <h3 className="text-sm font-bold text-[#0B6E3D] uppercase tracking-wide">
                4. Estado de los Módulos de Aprendizaje
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {moduleStats.map((m) => (
                  <div
                    key={m.id}
                    className="border border-slate-300 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="font-semibold">
                      M{m.number}. {m.shortTitle}
                    </span>
                    <span className="font-mono tabular-nums">
                      {m.completed ? (
                        <span className="inline-flex items-center gap-1 text-[#0B6E3D] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completado ({m.masteryPercent}%)
                        </span>
                      ) : (
                        <span className="text-slate-500">Pendiente ({m.masteryPercent}%)</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs print-break-avoid">
              <div className="border border-slate-300 rounded-lg p-3 space-y-1.5">
                <h4 className="font-bold text-[#0B6E3D]">5. Temas que domina</h4>
                {masteredTopics.length === 0 ? (
                  <p className="text-slate-500">
                    Aún no se registran módulos aprobados o con dominio ≥ 70%.
                  </p>
                ) : (
                  <ul className="space-y-1 list-disc pl-4">
                    {masteredTopics.map((t) => (
                      <li key={t.id}>
                        {t.shortTitle} ({t.masteryPercent}%)
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border border-slate-300 rounded-lg p-3 space-y-1.5">
                <h4 className="font-bold text-[#B45309]">6. Temas que necesita reforzar</h4>
                {reinforceTopics.length === 0 ? (
                  <p className="text-emerald-700 font-semibold">
                    Domina satisfactoriamente los 8 módulos del curso.
                  </p>
                ) : (
                  <ul className="space-y-1 list-disc pl-4">
                    {reinforceTopics.map((t) => (
                      <li key={t.id}>
                        {t.shortTitle} ({t.masteryPercent}%)
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="border border-slate-300 rounded-lg p-4 space-y-2 text-xs print-break-avoid">
              <h3 className="text-sm font-bold text-[#0B6E3D] uppercase tracking-wide">
                7. Observaciones del Docente
              </h3>
              {progress.teacherObservation ? (
                <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                  {progress.teacherObservation}
                </p>
              ) : (
                <div className="space-y-4 pt-2">
                  <div className="border-b border-slate-300 h-4" />
                  <div className="border-b border-slate-300 h-4" />
                  <div className="border-b border-slate-300 h-4" />
                </div>
              )}
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-10 pt-8 text-xs text-center print-break-avoid">
              <div>
                <div className="border-t border-slate-700 pt-2 font-semibold text-slate-800">
                  Firma del Docente · Tecnología e Informática
                </div>
                <p className="text-[11px] text-slate-500">Colegio CASD José Prudencio Padilla</p>
              </div>
              <div>
                <div className="border-t border-slate-700 pt-2 font-semibold text-slate-800">
                  Firma del Estudiante / Acudiente
                </div>
                <p className="text-[11px] text-slate-500">
                  {studentName} · {studentGrade}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
