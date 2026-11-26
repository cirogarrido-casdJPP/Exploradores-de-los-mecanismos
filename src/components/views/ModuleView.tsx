import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  BookOpen,
  Sliders,
  Target,
  Award,
  XCircle,
} from 'lucide-react';
import { MODULES_DATA } from '../../data/modulesData';
import { MechanismId, QuestionAnswerDetail } from '../../types/app';
import { MechanismIllustration } from '../common/MechanismIllustration';
import { IntroMachineSim } from '../simulations/IntroMachineSim';
import { LeverSim } from '../simulations/LeverSim';
import { PulleySim } from '../simulations/PulleySim';
import { InclinedPlaneSim } from '../simulations/InclinedPlaneSim';
import { WedgeSim } from '../simulations/WedgeSim';
import { ScrewSim } from '../simulations/ScrewSim';
import { WheelAxleSim } from '../simulations/WheelAxleSim';
import { GearsSim } from '../simulations/GearsSim';

interface ModuleViewProps {
  activeModuleId: MechanismId;
  completedModules: MechanismId[];
  onSelectModule: (id: MechanismId) => void;
  onCompletePractice: (id: MechanismId) => void;
  onCompleteModule: (id: MechanismId) => void;
  onRecordQuizResult: (entry: {
    name: string;
    type: 'modulo';
    moduleId: MechanismId;
    totalQuestions: number;
    correctAnswers: number;
    questionDetails?: QuestionAnswerDetail[];
  }) => void;
  onBackHome: () => void;
}

type LearningStep = 1 | 2 | 3 | 4 | 5;

const STEPS: { step: LearningStep; label: string; icon: typeof Eye }[] = [
  { step: 1, label: '1. Descubre', icon: Eye },
  { step: 2, label: '2. Aprende', icon: BookOpen },
  { step: 3, label: '3. Explora', icon: Sliders },
  { step: 4, label: '4. Practica', icon: Target },
  { step: 5, label: '5. Demuestra', icon: Award },
];

export function ModuleView({
  activeModuleId,
  completedModules,
  onSelectModule,
  onCompletePractice,
  onCompleteModule,
  onRecordQuizResult,
  onBackHome,
}: ModuleViewProps) {
  const [step, setStep] = useState<LearningStep>(1);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const modIndex = MODULES_DATA.findIndex((m) => m.id === activeModuleId);
  const mod = MODULES_DATA[modIndex] ?? MODULES_DATA[0];
  const isCompleted = completedModules.includes(mod.id);

  const switchModule = (id: MechanismId) => {
    onSelectModule(id);
    setStep(1);
    setPracticeAnswers({});
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const renderSimulation = () => {
    switch (mod.id) {
      case 'introduccion':
        return <IntroMachineSim />;
      case 'palancas':
        return <LeverSim />;
      case 'poleas':
        return <PulleySim />;
      case 'plano-inclinado':
        return <InclinedPlaneSim />;
      case 'cuna':
        return <WedgeSim />;
      case 'tornillo':
        return <ScrewSim />;
      case 'ruedas-ejes':
        return <WheelAxleSim />;
      case 'engranajes':
        return <GearsSim />;
    }
  };

  const allPracticeCorrect = mod.practiceItems.every(
    (item) => practiceAnswers[item.id] === item.correctIndex
  );

  const handlePracticeSelect = (itemId: string, idx: number) => {
    const next = { ...practiceAnswers, [itemId]: idx };
    setPracticeAnswers(next);
    const done = mod.practiceItems.every((it) => next[it.id] === it.correctIndex);
    if (done) {
      onCompletePractice(mod.id);
    }
  };

  const quizCorrectCount = mod.quiz.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    const questionDetails: QuestionAnswerDetail[] = mod.quiz.map((q) => {
      const picked = quizAnswers[q.id];
      return {
        questionId: q.id,
        prompt: q.prompt,
        topic: mod.shortTitle,
        selectedText: picked !== undefined && q.options[picked] ? q.options[picked] : 'Sin responder',
        correctText: q.options[q.correctIndex],
        isCorrect: picked === q.correctIndex,
      };
    });
    onRecordQuizResult({
      name: `Módulo ${mod.number}: ${mod.shortTitle}`,
      type: 'modulo',
      moduleId: mod.id,
      totalQuestions: mod.quiz.length,
      correctAnswers: quizCorrectCount,
      questionDetails,
    });
    if (quizCorrectCount >= 2) {
      onCompleteModule(mod.id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Module Selector Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Panel
        </button>
        <div className="w-px h-6 bg-slate-200 shrink-0" />
        {MODULES_DATA.map((m) => {
          const active = m.id === mod.id;
          const done = completedModules.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => switchModule(m.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#0B6E3D] text-white'
                  : done
                    ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>M{m.number}. {m.shortTitle}</span>
              {done && <CheckCircle2 className="w-3.5 h-3.5" />}
            </button>
          );
        })}
      </div>

      {/* Module Header & 5-Step Progress Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#074D2A]">
              Módulo {mod.number} de 8 {isCompleted ? '· Completado (+100 XP)' : '· En progreso'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              {mod.title}
            </h1>
            <p className="text-sm text-slate-600 mt-1">{mod.subtitle}</p>
          </div>
        </div>

        {/* 5-Step Guided Sequence Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-1.5 bg-slate-100 rounded-xl">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.step;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setStep(s.step)}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#0B6E3D] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      {step === 1 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold text-[#0B6E3D] uppercase tracking-wider">
              Paso 1 · Descubre
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
              {mod.discoverQuestion}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">{mod.discoverHook}</p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] transition-colors cursor-pointer"
              >
                <span>Aprender cómo funciona</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <MechanismIllustration mechanism={mod.id} className="w-full h-64" />
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {mod.concepts.map((concept, idx) => (
              <div
                key={concept.title}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-mono font-semibold text-[#074D2A]">
                    0{idx + 1}. Concepto clave
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 mb-2">
                    {concept.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{concept.summary}</p>
                </div>
                {concept.keyFormulaOrRule && (
                  <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs font-mono font-semibold text-[#0B6E3D]">
                    {concept.keyFormulaOrRule}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Ejemplos en la vida cotidiana
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {mod.examples.map((ex) => (
                <div
                  key={ex.name}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4"
                >
                  <h4 className="text-sm font-bold text-slate-900">{ex.name}</h4>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {ex.description}
                  </p>
                  <p className="text-xs font-semibold text-[#074D2A] mt-2.5">
                    {ex.mechanismNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Anterior
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] cursor-pointer"
            >
              <span>Ir a la simulación interactiva</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#0B6E3D]">
              <strong>Paso 3 · Explora:</strong> Mueve los controles y observa en tiempo real cómo
              cambia la fuerza o el movimiento.
            </div>
          </div>

          {renderSimulation()}

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Repasar teoría
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] cursor-pointer"
            >
              <span>Practicar con ejercicios</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div>
            <p className="text-xs font-bold text-[#074D2A]">Paso 4 · Practica</p>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">{mod.practiceTitle}</h2>
            <p className="text-sm text-slate-600 mt-1">{mod.practiceInstructions}</p>
          </div>

          <div className="space-y-4">
            {mod.practiceItems.map((item, idx) => {
              const selectedOpt = practiceAnswers[item.id];
              const answered = selectedOpt !== undefined;
              const correct = selectedOpt === item.correctIndex;

              return (
                <div
                  key={item.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <p className="text-sm font-bold text-slate-900">
                    {idx + 1}. {item.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {item.options.map((opt, optIdx) => {
                      const isThisSelected = selectedOpt === optIdx;
                      const isRightOpt = optIdx === item.correctIndex;
                      let btnStyle =
                        'bg-white border-slate-200 text-slate-800 hover:border-[#074D2A]';
                      if (answered && isThisSelected) {
                        btnStyle = isRightOpt
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-red-50 border-red-400 text-red-900';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handlePracticeSelect(item.id, optIdx)}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p
                      className={`text-xs font-medium flex items-start gap-1.5 ${
                        correct ? 'text-emerald-700' : 'text-[#DC2626]'
                      }`}
                    >
                      {correct ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>
                        {correct
                          ? item.feedback
                          : 'Intenta otra opción observando las partes o el funcionamiento del mecanismo.'}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {allPracticeCorrect && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm font-semibold text-emerald-800 flex items-center justify-between gap-4">
              <span>¡Excelente práctica! Ganaste +40 XP. Ya estás listo para demostrar lo aprendido.</span>
            </div>
          )}

          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Volver a simulación
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] cursor-pointer"
            >
              <span>Demostrar lo aprendido</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div>
            <p className="text-xs font-bold text-[#0B6E3D]">Paso 5 · Demuestra lo aprendido</p>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              Comprobación del Módulo {mod.number}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Responde correctamente al menos 2 de 3 preguntas para completar el módulo y ganar tu
              insignia (+100 XP).
            </p>
          </div>

          <div className="space-y-5">
            {mod.quiz.map((q, qIdx) => {
              const selected = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <p className="text-sm font-bold text-slate-900">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selected === optIdx;
                      const isCorrect = optIdx === q.correctIndex;
                      let style =
                        'bg-white border-slate-200 text-slate-800 hover:border-[#074D2A]';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                        } else if (isSelected) {
                          style = 'bg-red-50 border-red-400 text-red-900';
                        }
                      } else if (isSelected) {
                        style = 'bg-emerald-50 border-[#074D2A] text-[#0B6E3D]';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer disabled:cursor-default ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5">
                      <strong>Explicación:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Anterior
              </button>
              <button
                type="button"
                disabled={Object.keys(quizAnswers).length < mod.quiz.length}
                onClick={handleSubmitQuiz}
                className="px-6 py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                Verificar respuestas
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                  quizCorrectCount >= 2
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                <div>
                  <p className="text-sm font-bold">
                    Resultado: {quizCorrectCount} de {mod.quiz.length} respuestas correctas
                  </p>
                  <p className="text-xs mt-0.5">
                    {quizCorrectCount >= 2
                      ? '¡Módulo superado! Has desbloqueado su insignia y sumado puntos XP.'
                      : 'Te faltó poco para aprobar. Repasa los conceptos e inténtalo nuevamente.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    Reintentar
                  </button>
                  {modIndex < MODULES_DATA.length - 1 && (
                    <button
                      type="button"
                      onClick={() => switchModule(MODULES_DATA[modIndex + 1].id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                    >
                      Siguiente módulo <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
