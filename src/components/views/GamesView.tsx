import { useMemo, useState } from 'react';
import {
  Gamepad2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Wrench,
} from 'lucide-react';
import {
  BUILD_MACHINE_PUZZLES,
  GUESS_MECHANISM_ITEMS,
  MATCH_PAIRS_DATA,
  TRUE_FALSE_ARCADE,
  WHAT_MECHANISM_ITEMS,
} from '../../data/gamesData';
import { MechanismIllustration } from '../common/MechanismIllustration';

type GameTab = 'adivina' | 'parejas' | 'que-es' | 'construye' | 'verdadero-falso';

interface GamesViewProps {
  playedGames: string[];
  onRecordGameWin: (gameId: string, xpBonus?: number) => void;
  onOpenVideojuego?: () => void;
}

const GAME_TABS: { id: GameTab; label: string; desc: string }[] = [
  { id: 'adivina', label: 'Adivina el mecanismo', desc: 'Identifica mecanismos por su ilustración' },
  { id: 'parejas', label: 'Une las parejas', desc: 'Conecta conceptos con sus definiciones' },
  { id: 'que-es', label: '¿Qué mecanismo es?', desc: 'Analiza objetos de la vida cotidiana' },
  { id: 'construye', label: 'Construye tu máquina', desc: 'Elige piezas para resolver misiones' },
  { id: 'verdadero-falso', label: 'Verdadero o falso', desc: 'Responde afirmaciones rápidas' },
];

export function GamesView({ playedGames, onRecordGameWin, onOpenVideojuego }: GamesViewProps) {
  const [activeGame, setActiveGame] = useState<GameTab>('adivina');

  // 1. Adivina el mecanismo state
  const [guessIdx, setGuessIdx] = useState(0);
  const [guessPick, setGuessPick] = useState<string | null>(null);
  const [guessScore, setGuessScore] = useState(0);

  // 2. Une las parejas state
  const shuffledDefs = useMemo(() => {
    const arr = [...MATCH_PAIRS_DATA];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, []);
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [pairError, setPairError] = useState(false);

  // 3. ¿Qué mecanismo es? state
  const [whatIdx, setWhatIdx] = useState(0);
  const [whatPick, setWhatPick] = useState<number | null>(null);
  const [whatScore, setWhatScore] = useState(0);

  // 4. Construye tu máquina state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [chosenParts, setChosenParts] = useState<string[]>([]);
  const [puzzleChecked, setPuzzleChecked] = useState(false);

  // 5. Verdadero o falso state
  const [tfIdx, setTfIdx] = useState(0);
  const [tfPick, setTfPick] = useState<boolean | null>(null);
  const [tfScore, setTfScore] = useState(0);

  const currentGuess = GUESS_MECHANISM_ITEMS[guessIdx];
  const currentWhat = WHAT_MECHANISM_ITEMS[whatIdx];
  const currentPuzzle = BUILD_MACHINE_PUZZLES[puzzleIdx];
  const currentTf = TRUE_FALSE_ARCADE[tfIdx];

  const handleMatchDef = (defId: string) => {
    if (!selectedConceptId || matchedIds.includes(defId)) return;
    if (selectedConceptId === defId) {
      const next = [...matchedIds, defId];
      setMatchedIds(next);
      setSelectedConceptId(null);
      setPairError(false);
      if (next.length === MATCH_PAIRS_DATA.length) {
        onRecordGameWin('parejas', 60);
      }
    } else {
      setPairError(true);
      setTimeout(() => setPairError(false), 700);
    }
  };

  const togglePart = (partId: string) => {
    if (puzzleChecked) return;
    setChosenParts((prev) =>
      prev.includes(partId) ? prev.filter((p) => p !== partId) : [...prev, partId]
    );
  };

  const isPuzzleCorrect =
    puzzleChecked &&
    currentPuzzle.requiredParts.length === chosenParts.length &&
    currentPuzzle.requiredParts.every((p) => chosenParts.includes(p));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header + Game Switcher */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <Gamepad2 className="w-4 h-4" />
              <span>Zona de Juegos Educativos · Aprende jugando</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              5 Minijuegos de Mecanismos
            </h1>
          </div>
          <span className="font-mono tabular-nums text-xs font-bold text-[#0B6E3D]">
            Juegos completados: {playedGames.length}/5
          </span>
        </div>

        {onOpenVideojuego && (
          <div className="mb-5 bg-[#074D2A] text-white rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#FDE047]">Nuevo · Videojuego 2D Pixel Art</p>
              <h2 className="text-base sm:text-lg font-extrabold text-[#FDFCE6]">
                Mechanic Valley: La Aventura de los Mecanismos
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5">
                Explora el pueblo completo, entra a edificios, habla con los personajes y recoge mecanismos.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenVideojuego}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Gamepad2 className="w-4 h-4" />
              Entrar al Videojuego 2D
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {GAME_TABS.map((tab) => {
            const active = activeGame === tab.id;
            const won = playedGames.includes(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveGame(tab.id)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold truncate">{tab.label}</span>
                  {won && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-emerald-300' : 'text-emerald-600'}`}
                    />
                  )}
                </div>
                <span className={`block text-[11px] mt-0.5 truncate ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                  {tab.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* GAME 1: Adivina el mecanismo */}
      {activeGame === 'adivina' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <MechanismIllustration mechanism={currentGuess.mechanism} className="w-full h-56" />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500">
              <span>Reto {guessIdx + 1} de {GUESS_MECHANISM_ITEMS.length}</span>
              <span className="font-bold text-[#0B6E3D]">Puntaje: {guessScore}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">¿Qué mecanismo muestra la imagen?</h2>
            <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <strong>Pista:</strong> {currentGuess.clue}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {currentGuess.options.map((opt) => {
                const answered = guessPick !== null;
                const isPicked = guessPick === opt.id;
                const isRight = opt.id === currentGuess.mechanism;
                let style = 'bg-white border-slate-200 hover:border-[#074D2A] text-slate-800';
                if (answered) {
                  if (isRight) style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                  else if (isPicked) style = 'bg-red-50 border-red-400 text-red-900';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setGuessPick(opt.id);
                      if (opt.id === currentGuess.mechanism) {
                        const nextScore = guessScore + 1;
                        setGuessScore(nextScore);
                        if (guessIdx + 1 === GUESS_MECHANISM_ITEMS.length && nextScore >= 4) {
                          onRecordGameWin('adivina', 50);
                        }
                      }
                    }}
                    className={`py-3 px-4 rounded-xl border text-sm font-bold cursor-pointer disabled:cursor-default ${style}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {guessPick !== null && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-slate-700">{currentGuess.explanation}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (guessIdx + 1 < GUESS_MECHANISM_ITEMS.length) {
                      setGuessIdx((i) => i + 1);
                      setGuessPick(null);
                    } else {
                      if (guessScore >= 4) onRecordGameWin('adivina', 50);
                      setGuessIdx(0);
                      setGuessPick(null);
                      setGuessScore(0);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                >
                  {guessIdx + 1 < GUESS_MECHANISM_ITEMS.length ? 'Siguiente' : 'Jugar de nuevo'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GAME 2: Une las parejas */}
      {activeGame === 'parejas' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Une cada concepto con su definición</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Haz clic primero en un término de la izquierda y luego en su pareja de la derecha.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums text-xs font-bold text-[#0B6E3D]">
                {matchedIds.length} / {MATCH_PAIRS_DATA.length} parejas
              </span>
              <button
                type="button"
                onClick={() => {
                  setMatchedIds([]);
                  setSelectedConceptId(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
              </button>
            </div>
          </div>

          {pairError && (
            <p className="text-xs font-semibold text-[#DC2626]">
              Esa pareja no coincide. ¡Observa bien el término e inténtalo de nuevo!
            </p>
          )}

          {matchedIds.length === MATCH_PAIRS_DATA.length && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm font-bold text-emerald-800">
              ¡Excelente memoria mecánica! Completaste todas las parejas (+60 XP).
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-500">1. Conceptos</p>
              {MATCH_PAIRS_DATA.map((item) => {
                const matched = matchedIds.includes(item.id);
                const selected = selectedConceptId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched}
                    onClick={() => setSelectedConceptId(item.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                      matched
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : selected
                          ? 'bg-[#0B6E3D] border-[#0B6E3D] text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-[#074D2A]'
                    }`}
                  >
                    {item.concept}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-500">2. Definiciones</p>
              {shuffledDefs.map((item) => {
                const matched = matchedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched || !selectedConceptId}
                    onClick={() => handleMatchDef(item.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${
                      matched
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : selectedConceptId
                          ? 'bg-white border-slate-300 text-slate-800 hover:border-[#074D2A] hover:bg-[#FDFCE6]/40'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {item.definition}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GAME 3: ¿Qué mecanismo es? */}
      {activeGame === 'que-es' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <MechanismIllustration mechanism={currentWhat.visualMechanism} className="w-full h-56" />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500">
              <span>Máquina {whatIdx + 1} de {WHAT_MECHANISM_ITEMS.length}</span>
              <span className="font-bold text-[#0B6E3D]">Aciertos: {whatScore}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-[#0B6E3D]">¿Qué mecanismo utiliza?</span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">{currentWhat.machineName}</h2>
              <p className="text-sm text-slate-600 mt-1">{currentWhat.description}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentWhat.options.map((opt, idx) => {
                const answered = whatPick !== null;
                const isRight = idx === currentWhat.correctIndex;
                const isPicked = whatPick === idx;
                let style = 'bg-white border-slate-200 text-slate-800 hover:border-[#074D2A]';
                if (answered) {
                  if (isRight) style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                  else if (isPicked) style = 'bg-red-50 border-red-400 text-red-900';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setWhatPick(idx);
                      if (idx === currentWhat.correctIndex) {
                        const ns = whatScore + 1;
                        setWhatScore(ns);
                        if (whatIdx + 1 === WHAT_MECHANISM_ITEMS.length && ns >= 3) {
                          onRecordGameWin('que-es', 50);
                        }
                      }
                    }}
                    className={`px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-bold cursor-pointer disabled:cursor-default ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {whatPick !== null && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-slate-700">{currentWhat.explanation}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (whatIdx + 1 < WHAT_MECHANISM_ITEMS.length) {
                      setWhatIdx((i) => i + 1);
                      setWhatPick(null);
                    } else {
                      if (whatScore >= 3) onRecordGameWin('que-es', 50);
                      setWhatIdx(0);
                      setWhatPick(null);
                      setWhatScore(0);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                >
                  {whatIdx + 1 < WHAT_MECHANISM_ITEMS.length ? 'Siguiente máquina' : 'Volver a jugar'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GAME 4: Construye tu máquina */}
      {activeGame === 'construye' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#074D2A]">
                Misión {puzzleIdx + 1} de {BUILD_MACHINE_PUZZLES.length}
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                {currentPuzzle.missionTitle}
              </h2>
            </div>
            <Wrench className="w-6 h-6 text-[#0B6E3D]" />
          </div>

          <p className="text-sm text-slate-700 bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-4">
            {currentPuzzle.problem}
          </p>

          <div>
            <p className="text-xs font-bold text-slate-600 mb-2.5">
              Selecciona las piezas exactas necesarias ({currentPuzzle.requiredParts.length} piezas):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {currentPuzzle.availableParts.map((part) => {
                const picked = chosenParts.includes(part.id);
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => togglePart(part.id)}
                    className={`px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      picked
                        ? 'bg-[#0B6E3D] text-white border-[#0B6E3D]'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-[#074D2A]'
                    }`}
                  >
                    {part.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={chosenParts.length === 0}
              onClick={() => {
                setPuzzleChecked(true);
                const ok =
                  currentPuzzle.requiredParts.length === chosenParts.length &&
                  currentPuzzle.requiredParts.every((p) => chosenParts.includes(p));
                if (ok) {
                  onRecordGameWin('construye', 60);
                }
              }}
              className="px-5 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs sm:text-sm font-bold hover:bg-[#074D2A] disabled:opacity-50 cursor-pointer"
            >
              Ensamblar máquina
            </button>
            <button
              type="button"
              onClick={() => {
                setChosenParts([]);
                setPuzzleChecked(false);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Limpiar piezas
            </button>
          </div>

          {puzzleChecked && (
            <div
              className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                isPuzzleCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-red-50 border-red-300 text-red-900'
              }`}
            >
              <div className="flex items-start gap-2 text-xs sm:text-sm">
                {isPuzzleCorrect ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 text-[#DC2626]" />
                )}
                <span>
                  {isPuzzleCorrect
                    ? currentPuzzle.explanation
                    : `Revisa tu selección: necesitas exactamente las ${currentPuzzle.requiredParts.length} piezas adecuadas para esta misión.`}
                </span>
              </div>

              {isPuzzleCorrect && (
                <button
                  type="button"
                  onClick={() => {
                    setPuzzleIdx((i) => (i + 1) % BUILD_MACHINE_PUZZLES.length);
                    setChosenParts([]);
                    setPuzzleChecked(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold cursor-pointer"
                >
                  Siguiente misión <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* GAME 5: Verdadero o falso */}
      {activeGame === 'verdadero-falso' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500">
            <span>Afirmación {tfIdx + 1} de {TRUE_FALSE_ARCADE.length}</span>
            <span className="font-bold text-[#0B6E3D]">Puntaje: {tfScore}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 text-center leading-snug">
            &ldquo;{currentTf.statement}&rdquo;
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {[
              { val: true, label: 'VERDADERO' },
              { val: false, label: 'FALSO' },
            ].map((btn) => {
              const answered = tfPick !== null;
              const isPicked = tfPick === btn.val;
              const isRight = currentTf.isTrue === btn.val;
              let style = 'bg-slate-50 border-slate-200 text-slate-900 hover:border-[#074D2A]';
              if (answered) {
                if (isRight) style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                else if (isPicked) style = 'bg-red-50 border-red-400 text-red-900';
              }
              return (
                <button
                  key={btn.label}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setTfPick(btn.val);
                    if (btn.val === currentTf.isTrue) {
                      const nextS = tfScore + 1;
                      setTfScore(nextS);
                      if (tfIdx + 1 === TRUE_FALSE_ARCADE.length && nextS >= 5) {
                        onRecordGameWin('verdadero-falso', 50);
                      }
                    }
                  }}
                  className={`py-4 px-5 rounded-xl border text-base font-extrabold transition-colors cursor-pointer disabled:cursor-default ${style}`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {tfPick !== null && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-700">{currentTf.explanation}</p>
              <button
                type="button"
                onClick={() => {
                  if (tfIdx + 1 < TRUE_FALSE_ARCADE.length) {
                    setTfIdx((i) => i + 1);
                    setTfPick(null);
                  } else {
                    if (tfScore >= 5) onRecordGameWin('verdadero-falso', 50);
                    setTfIdx(0);
                    setTfPick(null);
                    setTfScore(0);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                {tfIdx + 1 < TRUE_FALSE_ARCADE.length ? 'Siguiente' : 'Reiniciar ronda'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
