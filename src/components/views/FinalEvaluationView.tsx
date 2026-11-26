import { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  ArrowRight,
  ArrowLeft,
  Printer,
} from 'lucide-react';
import { buildRandomizedExam } from '../../data/evaluationBank';
import { MODULES_DATA } from '../../data/modulesData';
import { EvaluationAttempt, MechanismId, QuestionAnswerDetail, QuizQuestion } from '../../types/app';

interface FinalEvaluationViewProps {
  studentName: string;
  lastEvaluation: EvaluationAttempt | null;
  onSaveAttempt: (attempt: EvaluationAttempt) => void;
  onGoToModule: (id: MechanismId) => void;
  onOpenProgress?: () => void;
}

export function FinalEvaluationView({
  studentName,
  lastEvaluation,
  onSaveAttempt,
  onGoToModule,
  onOpenProgress,
}: FinalEvaluationViewProps) {
  const [phase, setPhase] = useState<'intro' | 'active' | 'results'>('intro');
  const [useTimer, setUseTimer] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(15 * 60);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentResult, setCurrentResult] = useState<EvaluationAttempt | null>(null);

  const finishExam = (examQuestions: QuizQuestion[], currentAnswers: Record<string, number>) => {
    const breakdown: Record<MechanismId, { correct: number; total: number }> = {
      introduccion: { correct: 0, total: 0 },
      palancas: { correct: 0, total: 0 },
      poleas: { correct: 0, total: 0 },
      'plano-inclinado': { correct: 0, total: 0 },
      cuna: { correct: 0, total: 0 },
      tornillo: { correct: 0, total: 0 },
      'ruedas-ejes': { correct: 0, total: 0 },
      engranajes: { correct: 0, total: 0 },
    };

    const questionDetails: QuestionAnswerDetail[] = [];
    let score = 0;
    for (const q of examQuestions) {
      breakdown[q.moduleId].total += 1;
      const pickedIdx = currentAnswers[q.id];
      const isCorrect = pickedIdx === q.correctIndex;
      if (isCorrect) {
        score += 1;
        breakdown[q.moduleId].correct += 1;
      }
      const modTitle = MODULES_DATA.find((m) => m.id === q.moduleId)?.shortTitle ?? q.moduleId;
      questionDetails.push({
        questionId: q.id,
        prompt: q.prompt,
        topic: modTitle,
        selectedText:
          pickedIdx !== undefined && q.options[pickedIdx]
            ? q.options[pickedIdx]
            : 'Sin responder',
        correctText: q.options[q.correctIndex],
        isCorrect,
      });
    }

    const percentage = Math.round((score / examQuestions.length) * 100);
    const attempt: EvaluationAttempt = {
      date: new Date().toISOString(),
      score,
      total: examQuestions.length,
      percentage,
      moduleBreakdown: breakdown,
      questionDetails,
    };

    setCurrentResult(attempt);
    onSaveAttempt(attempt);
    setPhase('results');
  };

  useEffect(() => {
    if (phase !== 'active' || !useTimer) return;
    if (secondsLeft <= 0) {
      finishExam(questions, answers);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, useTimer, secondsLeft]);

  const startExam = () => {
    const drawn = buildRandomizedExam(20);
    setQuestions(drawn);
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(15 * 60);
    setCurrentResult(null);
    setPhase('active');
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'intro') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-bold text-[#0B6E3D]">Evaluación Final Integrada · CASD</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Evaluación de Máquinas y Mecanismos (20 preguntas)
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Cada intento selecciona 20 preguntas aleatorias de los 8 módulos estudiados. Al
              finalizar recibirás tu puntaje, porcentaje de aciertos y un diagnóstico de los temas
              dominados y por reforzar.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-slate-500 block">Cantidad</span>
              <strong className="text-base text-slate-900 font-mono">20 preguntas</strong>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-slate-500 block">Cobertura</span>
              <strong className="text-base text-slate-900">Los 8 módulos</strong>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-slate-500 block">Insignia Honor CASD</span>
              <strong className="text-base text-[#0B6E3D]">80% o más</strong>
            </div>
          </div>

          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">Temporizador opcional (15 minutos)</p>
              <p className="text-xs text-slate-500">
                Puedes activarlo para simular una prueba real o desactivarlo para responder sin prisa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUseTimer((t) => !t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                useTimer
                  ? 'bg-[#0B6E3D] text-white'
                  : 'bg-white border border-slate-300 text-slate-700'
              }`}
            >
              {useTimer ? 'Activado (15:00)' : 'Sin límite'}
            </button>
          </div>

          {lastEvaluation && (
            <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-4 text-xs text-[#0B6E3D] flex items-center justify-between gap-4">
              <span>
                Último intento: <strong>{lastEvaluation.score}/{lastEvaluation.total}</strong> (
                <strong className="font-mono">{lastEvaluation.percentage}%</strong>)
              </span>
              <span>¡Puedes superarlo en un nuevo intento!</span>
            </div>
          )}

          <button
            type="button"
            onClick={startExam}
            className="w-full py-4 px-6 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white font-display font-bold text-base transition-colors cursor-pointer"
          >
            Iniciar Evaluación Final
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'active') {
    const q = questions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const modMeta = MODULES_DATA.find((m) => m.id === q.moduleId);

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        {/* Status strip */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs">
            <span className="font-bold text-[#0B6E3D] font-mono tabular-nums">
              Pregunta {currentIdx + 1} de {questions.length}
            </span>
            <span className="text-slate-400 mx-2">·</span>
            <span className="text-slate-600">Tema: {modMeta?.shortTitle}</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono tabular-nums text-xs text-slate-600">
              Respondidas: {answeredCount}/{questions.length}
            </span>
            {useTimer && (
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs font-bold text-[#DC2626]">
                <Clock className="w-4 h-4" />
                {formatTime(secondsLeft)}
              </span>
            )}
          </div>
        </div>

        {/* Question Palette */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap gap-1.5">
          {questions.map((item, idx) => {
            const isCurr = idx === currentIdx;
            const isAns = answers[item.id] !== undefined;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                  isCurr
                    ? 'bg-[#0B6E3D] text-white'
                    : isAns
                      ? 'bg-emerald-100 text-[#0B6E3D]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Active Question Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {currentIdx + 1}. {q.prompt}
          </h2>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FDFCE6] border-[#074D2A] text-[#0B6E3D]'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <span className="font-mono mr-2 text-xs text-slate-400">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Anterior
            </button>

            <div className="flex items-center gap-2.5">
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                >
                  Siguiente <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishExam(questions, answers)}
                  className="px-6 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                >
                  Finalizar y calificar ({answeredCount}/{questions.length})
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results phase
  if (!currentResult) return null;

  const mastered: { id: MechanismId; title: string; pct: number }[] = [];
  const toReview: { id: MechanismId; title: string; pct: number }[] = [];

  MODULES_DATA.forEach((m) => {
    const stats = currentResult.moduleBreakdown[m.id];
    if (stats && stats.total > 0) {
      const pct = Math.round((stats.correct / stats.total) * 100);
      if (pct >= 70) {
        mastered.push({ id: m.id, title: m.shortTitle, pct });
      } else {
        toReview.push({ id: m.id, title: m.shortTitle, pct });
      }
    }
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#FDFCE6] text-[#0B6E3D] flex items-center justify-center mx-auto">
          <Award className="w-9 h-9" />
        </div>
        <p className="text-xs font-semibold text-slate-500">
          Resultados de {studentName} · Colegio CASD José Prudencio Padilla
        </p>
        <h1 className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
          {currentResult.score} / {currentResult.total} ({currentResult.percentage}%)
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          {currentResult.percentage >= 80
            ? '¡Desempeño sobresaliente! Obtuviste la insignia Honor Técnico CASD. Demuestras un sólido dominio de las máquinas y mecanismos.'
            : currentResult.percentage >= 60
              ? '¡Buen trabajo! Aprobaste la evaluación. Repasa los módulos recomendados abajo para alcanzar la excelencia.'
              : '¡No te desanimes! Usa el Laboratorio Virtual y los módulos indicados abajo para reforzar conceptos y vuelve a intentarlo.'}
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startExam}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-bold hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Repetir evaluación (nuevas preguntas)
          </button>
          {onOpenProgress && (
            <button
              type="button"
              onClick={onOpenProgress}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              IMPRIMIR MIS RESULTADOS
            </button>
          )}
        </div>
      </div>

      {/* Diagnostic Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> Temas dominados
          </h2>
          {mastered.length === 0 ? (
            <p className="text-xs text-slate-500">Aún no superas el 70% en ningún módulo en este intento.</p>
          ) : (
            <ul className="space-y-2">
              {mastered.map((m) => (
                <li
                  key={m.id}
                  className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-emerald-900"
                >
                  <span>{m.title}</span>
                  <span className="font-mono tabular-nums">{m.pct}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#DC2626] flex items-center gap-2">
            <XCircle className="w-5 h-5" /> Temas por reforzar
          </h2>
          {toReview.length === 0 ? (
            <p className="text-xs text-emerald-700 font-semibold">
              ¡Felicitaciones! Dominaste todos los temas evaluados.
            </p>
          ) : (
            <ul className="space-y-2">
              {toReview.map((m) => (
                <li
                  key={m.id}
                  className="bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-semibold text-red-900"
                >
                  <span>
                    {m.title} (<span className="font-mono">{m.pct}%</span>)
                  </span>
                  <button
                    type="button"
                    onClick={() => onGoToModule(m.id)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-red-200 text-[#DC2626] hover:bg-red-100 cursor-pointer shrink-0"
                  >
                    Repasar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Detailed Question Review */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Retroalimentación pregunta por pregunta</h2>
        <div className="space-y-3">
          {questions.map((q, idx) => {
            const userAns = answers[q.id];
            const isCorrect = userAns === q.correctIndex;
            return (
              <div
                key={q.id}
                className={`rounded-xl border p-4 text-xs space-y-1.5 ${
                  isCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-red-50/50 border-red-200'
                }`}
              >
                <p className="font-bold text-slate-900">
                  {idx + 1}. {q.prompt}
                </p>
                <p className={isCorrect ? 'text-emerald-800 font-semibold' : 'text-[#DC2626] font-semibold'}>
                  Tu respuesta: {userAns !== undefined ? q.options[userAns] : 'Sin responder'} ·{' '}
                  {isCorrect ? 'Correcta' : `Correcta: ${q.options[q.correctIndex]}`}
                </p>
                <p className="text-slate-600">{q.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
