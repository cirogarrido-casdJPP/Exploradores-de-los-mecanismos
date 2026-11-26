import { useState } from 'react';
import { Award, CheckCircle2, Lock, ArrowRight, RotateCcw, XCircle } from 'lucide-react';
import { CHALLENGE_LEVELS } from '../../data/challengesData';
import { QuestionAnswerDetail } from '../../types/app';
import { MechanismIllustration } from '../common/MechanismIllustration';

interface ChallengesViewProps {
  completedChallenges: number[];
  onCompleteChallenge: (levelId: number, xpReward: number, medalId: string) => void;
  onRecordChallengeResult: (entry: {
    name: string;
    type: 'reto';
    totalQuestions: number;
    correctAnswers: number;
    questionDetails?: QuestionAnswerDetail[];
  }) => void;
}

export function ChallengesView({
  completedChallenges,
  onCompleteChallenge,
  onRecordChallengeResult,
}: ChallengesViewProps) {
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [answerDetails, setAnswerDetails] = useState<QuestionAnswerDetail[]>([]);
  const [levelFinished, setLevelFinished] = useState<boolean>(false);

  const level = CHALLENGE_LEVELS.find((l) => l.id === selectedLevelId) ?? CHALLENGE_LEVELS[0];
  const currentQ = level.questions[questionIndex];

  const isLevelUnlocked = (id: number) => {
    if (id === 1) return true;
    return completedChallenges.includes(id - 1) || completedChallenges.includes(id);
  };

  const selectLevel = (id: number) => {
    if (!isLevelUnlocked(id)) return;
    setSelectedLevelId(id);
    setQuestionIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setAnswerDetails([]);
    setLevelFinished(false);
  };

  const handlePickOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const isCorrect = idx === currentQ.correctIndex;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    }
    setAnswerDetails((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        prompt: currentQ.prompt,
        topic: `Reto Nivel ${level.id}`,
        selectedText: currentQ.options[idx] ?? 'Sin responder',
        correctText: currentQ.options[currentQ.correctIndex] ?? '',
        isCorrect,
      },
    ]);
  };

  const handleNextQuestion = () => {
    if (questionIndex + 1 < level.questions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      onRecordChallengeResult({
        name: `Reto Nivel ${level.id}: ${level.rankName}`,
        type: 'reto',
        totalQuestions: level.questions.length,
        correctAnswers: correctCount,
        questionDetails: answerDetails,
      });
      const passed = correctCount >= 3;
      if (passed) {
        onCompleteChallenge(level.id, level.xpReward, level.medalId);
      }
      setLevelFinished(true);
    }
  };

  const restartLevel = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setAnswerDetails([]);
    setLevelFinished(false);
  };

  const typeLabel: Record<string, string> = {
    'multiple-choice': 'Selección múltiple',
    'true-false': 'Verdadero o falso',
    'visual-id': 'Identificación visual',
    matching: 'Relacionar conceptos',
    scenario: 'Situación cotidiana',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <p className="text-xs font-semibold text-[#D97706]">Retos y Desafíos CASD</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
          Supera los 4 niveles de ingeniería
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Responde al menos 3 de 4 preguntas en cada nivel para ganar su medalla y desbloquear el
          siguiente rango.
        </p>

        {/* 4 Level Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-6">
          {CHALLENGE_LEVELS.map((lvl) => {
            const unlocked = isLevelUnlocked(lvl.id);
            const completed = completedChallenges.includes(lvl.id);
            const active = lvl.id === selectedLevelId;

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => selectLevel(lvl.id)}
                className={`rounded-2xl border p-4 text-left transition-all flex flex-col justify-between gap-2 ${
                  !unlocked
                    ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                    : active
                      ? 'bg-[#0B6E3D] text-white border-[#0B6E3D] cursor-pointer'
                      : 'bg-white border-slate-200 hover:border-[#074D2A] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className={active ? 'text-[#FDFCE6]' : 'text-[#074D2A]'}>
                    Nivel {lvl.id}
                  </span>
                  {!unlocked ? (
                    <Lock className="w-4 h-4 text-slate-400" />
                  ) : completed ? (
                    <CheckCircle2 className={`w-4 h-4 ${active ? 'text-emerald-300' : 'text-emerald-600'}`} />
                  ) : (
                    <Award className={`w-4 h-4 ${active ? 'text-amber-300' : 'text-[#D97706]'}`} />
                  )}
                </div>
                <div>
                  <h2 className="text-sm font-bold">{lvl.rankName}</h2>
                  <p className={`text-xs mt-1 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                    +{lvl.xpReward} XP · {lvl.medalName}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Challenge Question Stage */}
      {!levelFinished ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-semibold text-[#074D2A]">
                {level.title} · {typeLabel[currentQ.type]}
              </span>
              <p className="font-mono tabular-nums text-xs text-slate-500 mt-0.5">
                Pregunta {questionIndex + 1} de {level.questions.length}
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs font-bold text-slate-700">
              Aciertos actuales: {correctCount}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {currentQ.visualMechanism && (
              <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <MechanismIllustration mechanism={currentQ.visualMechanism} className="w-full h-48" />
              </div>
            )}

            <div className={currentQ.visualMechanism ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                {currentQ.prompt}
              </h3>

              {currentQ.matchPairs && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  {currentQ.matchPairs.map((pair, idx) => (
                    <div key={pair.left} className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs">
                      <span className="font-bold text-[#0B6E3D]">{idx + 1}. {pair.left}</span>
                      <span className="block text-slate-500 mt-0.5">Concepto: {pair.right}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, idx) => {
                  const answered = selectedOption !== null;
                  const isPicked = selectedOption === idx;
                  const isCorrect = idx === currentQ.correctIndex;

                  let style = 'bg-white border-slate-200 text-slate-800 hover:border-[#074D2A]';
                  if (answered) {
                    if (isCorrect) {
                      style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    } else if (isPicked) {
                      style = 'bg-red-50 border-red-400 text-red-900';
                    } else {
                      style = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => handlePickOption(idx)}
                      className={`px-4 py-3.5 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div
                  className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    selectedOption === currentQ.correctIndex
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                    {selectedOption === currentQ.correctIndex ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0 text-[#DC2626] mt-0.5" />
                    )}
                    <div>
                      <strong className="block mb-0.5">
                        {selectedOption === currentQ.correctIndex
                          ? '¡Respuesta correcta!'
                          : 'Respuesta incorrecta'}
                      </strong>
                      <span>{currentQ.explanation}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{questionIndex + 1 < level.questions.length ? 'Siguiente' : 'Ver resultado'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-[#D97706] flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            {correctCount >= 3 ? `¡Superaste el Nivel ${level.id}!` : `Sigue practicando el Nivel ${level.id}`}
          </h2>
          <p className="text-sm text-slate-600">
            Lograste <strong className="font-mono">{correctCount} de {level.questions.length}</strong> aciertos.{' '}
            {correctCount >= 3
              ? `Ganaste la ${level.medalName} y +${level.xpReward} puntos XP.`
              : 'Necesitas al menos 3 aciertos para desbloquear la medalla y el siguiente nivel.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={restartLevel}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Repetir nivel
            </button>
            {correctCount >= 3 && level.id < 4 && (
              <button
                type="button"
                onClick={() => selectLevel(level.id + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                <span>Ir al Nivel {level.id + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
