import { useCallback, useEffect, useState } from 'react';
import {
  EvaluationAttempt,
  EvaluationHistoryRecord,
  ExplorerProgress,
  GameActivityResult,
  MechanismId,
  StudentProfile,
} from '../types/app';

const STORAGE_KEY = 'casd_exploradores_mecanismos_v1';

const INITIAL_PROGRESS: ExplorerProgress = {
  profile: null,
  xp: 0,
  completedModules: [],
  completedPractice: [],
  completedExperiments: [],
  completedChallenges: [],
  playedGames: [],
  earnedBadges: [],
  lastEvaluation: null,
  bestEvaluationPercentage: 0,
  evaluationHistory: [],
  teacherObservation: '',
  gameActivityResults: [],
  gameCompletedMissions: [],
  gameCompletedConstructions: [],
  gameCompletedMinigames: [],
  gameEarnedBadges: [],
};

export function calculateAcademicGrade(percentage: number): number {
  const clamped = Math.max(0, Math.min(100, percentage));
  return Number((1 + (clamped / 100) * 4).toFixed(1));
}

function getTodayDateInput(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readInitialState(): ExplorerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ExplorerProgress>;

    let profile = parsed.profile ?? null;
    if (profile && !profile.enrolledDate) {
      profile = {
        ...profile,
        enrolledDate: profile.startedAt ? profile.startedAt.slice(0, 10) : getTodayDateInput(),
      };
    }

    let evaluationHistory = Array.isArray(parsed.evaluationHistory)
      ? parsed.evaluationHistory
      : [];

    // Migrate legacy single lastEvaluation into evaluationHistory if history is empty
    if (evaluationHistory.length === 0 && parsed.lastEvaluation) {
      const legacy = parsed.lastEvaluation;
      evaluationHistory = [
        {
          id: `eval-legacy-${legacy.date}`,
          name: 'Evaluación Final Integrada',
          type: 'final',
          date: legacy.date,
          totalQuestions: legacy.total,
          correctAnswers: legacy.score,
          incorrectAnswers: Math.max(0, legacy.total - legacy.score),
          gradeScore: calculateAcademicGrade(legacy.percentage),
          percentage: legacy.percentage,
          moduleBreakdown: legacy.moduleBreakdown,
        },
      ];
    }

    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      profile,
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      completedPractice: Array.isArray(parsed.completedPractice) ? parsed.completedPractice : [],
      completedExperiments: Array.isArray(parsed.completedExperiments) ? parsed.completedExperiments : [],
      completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges : [],
      playedGames: Array.isArray(parsed.playedGames) ? parsed.playedGames : [],
      earnedBadges: Array.isArray(parsed.earnedBadges) ? parsed.earnedBadges : [],
      evaluationHistory,
      teacherObservation: typeof parsed.teacherObservation === 'string' ? parsed.teacherObservation : '',
      gameActivityResults: Array.isArray(parsed.gameActivityResults)
        ? parsed.gameActivityResults
        : [],
      gameCompletedMissions: Array.isArray(parsed.gameCompletedMissions)
        ? parsed.gameCompletedMissions
        : [],
      gameCompletedConstructions: Array.isArray(parsed.gameCompletedConstructions)
        ? parsed.gameCompletedConstructions
        : [],
      gameCompletedMinigames: Array.isArray(parsed.gameCompletedMinigames)
        ? parsed.gameCompletedMinigames
        : [],
      gameEarnedBadges: Array.isArray(parsed.gameEarnedBadges) ? parsed.gameEarnedBadges : [],
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function useExplorerProgress() {
  const [progress, setProgress] = useState<ExplorerProgress>(readInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [progress]);

  const setProfile = useCallback((name: string, grade: string, enrolledDate?: string) => {
    const cleanName = name.trim();
    const today = getTodayDateInput();
    setProgress((prev) => {
      const profile: StudentProfile = {
        name: cleanName || 'Explorador CASD',
        grade,
        enrolledDate: enrolledDate || prev.profile?.enrolledDate || today,
        startedAt: prev.profile?.startedAt || new Date().toISOString(),
      };
      return {
        ...prev,
        profile,
      };
    });
  }, []);

  const setTeacherObservation = useCallback((observation: string) => {
    setProgress((prev) => ({
      ...prev,
      teacherObservation: observation,
    }));
  }, []);

  const completePractice = useCallback((moduleId: MechanismId) => {
    setProgress((prev) => {
      if (prev.completedPractice.includes(moduleId)) return prev;
      return {
        ...prev,
        xp: prev.xp + 40,
        completedPractice: [...prev.completedPractice, moduleId],
      };
    });
  }, []);

  const completeModule = useCallback((moduleId: MechanismId) => {
    setProgress((prev) => {
      const badgeId = `badge-mod-${moduleId}`;
      const alreadyDone = prev.completedModules.includes(moduleId);
      const nextModules = alreadyDone ? prev.completedModules : [...prev.completedModules, moduleId];
      const nextBadges = prev.earnedBadges.includes(badgeId)
        ? prev.earnedBadges
        : [...prev.earnedBadges, badgeId];
      return {
        ...prev,
        xp: alreadyDone ? prev.xp : prev.xp + 100,
        completedModules: nextModules,
        earnedBadges: nextBadges,
      };
    });
  }, []);

  const recordAssessmentResult = useCallback(
    (entry: {
      name: string;
      type: 'final' | 'modulo' | 'reto';
      moduleId?: MechanismId;
      totalQuestions: number;
      correctAnswers: number;
      moduleBreakdown?: Record<MechanismId, { correct: number; total: number }>;
    }) => {
      const percentage =
        entry.totalQuestions > 0
          ? Math.round((entry.correctAnswers / entry.totalQuestions) * 100)
          : 0;
      const record: EvaluationHistoryRecord = {
        id: `eval-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: entry.name,
        type: entry.type,
        moduleId: entry.moduleId,
        date: new Date().toISOString(),
        totalQuestions: entry.totalQuestions,
        correctAnswers: entry.correctAnswers,
        incorrectAnswers: Math.max(0, entry.totalQuestions - entry.correctAnswers),
        gradeScore: calculateAcademicGrade(percentage),
        percentage,
        moduleBreakdown: entry.moduleBreakdown,
      };

      setProgress((prev) => ({
        ...prev,
        evaluationHistory: [record, ...prev.evaluationHistory],
      }));
    },
    []
  );

  const completeExperiment = useCallback((experimentId: string, badgeId: string) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedExperiments.includes(experimentId);
      const nextExperiments = alreadyDone
        ? prev.completedExperiments
        : [...prev.completedExperiments, experimentId];
      const nextBadges = prev.earnedBadges.includes(badgeId)
        ? prev.earnedBadges
        : [...prev.earnedBadges, badgeId];
      return {
        ...prev,
        xp: alreadyDone ? prev.xp : prev.xp + 80,
        completedExperiments: nextExperiments,
        earnedBadges: nextBadges,
      };
    });
  }, []);

  const completeChallengeLevel = useCallback((levelId: number, xpReward: number, medalId: string) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedChallenges.includes(levelId);
      const nextLevels = alreadyDone ? prev.completedChallenges : [...prev.completedChallenges, levelId];
      const nextBadges = prev.earnedBadges.includes(medalId)
        ? prev.earnedBadges
        : [...prev.earnedBadges, medalId];
      return {
        ...prev,
        xp: alreadyDone ? prev.xp : prev.xp + xpReward,
        completedChallenges: nextLevels,
        earnedBadges: nextBadges,
      };
    });
  }, []);

  const recordGameWin = useCallback((gameId: string, xpBonus = 50) => {
    setProgress((prev) => {
      const nextGames = prev.playedGames.includes(gameId)
        ? prev.playedGames
        : [...prev.playedGames, gameId];
      const nextBadges = [...prev.earnedBadges];
      if (nextGames.length >= 3 && !nextBadges.includes('badge-juegos-campeon')) {
        nextBadges.push('badge-juegos-campeon');
      }
      return {
        ...prev,
        xp: prev.xp + xpBonus,
        playedGames: nextGames,
        earnedBadges: nextBadges,
      };
    });
  }, []);

  const recordEvaluation = useCallback((attempt: EvaluationAttempt) => {
    const historyRecord: EvaluationHistoryRecord = {
      id: `eval-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: 'Evaluación Final Integrada',
      type: 'final',
      date: attempt.date,
      totalQuestions: attempt.total,
      correctAnswers: attempt.score,
      incorrectAnswers: Math.max(0, attempt.total - attempt.score),
      gradeScore: calculateAcademicGrade(attempt.percentage),
      percentage: attempt.percentage,
      moduleBreakdown: attempt.moduleBreakdown,
    };

    setProgress((prev) => {
      const nextBadges = [...prev.earnedBadges];
      if (attempt.percentage >= 80 && !nextBadges.includes('badge-evaluacion-excelencia')) {
        nextBadges.push('badge-evaluacion-excelencia');
      }
      const isFirstEval = !prev.lastEvaluation;
      const xpEarned = isFirstEval
        ? Math.max(50, Math.round(attempt.percentage * 2))
        : attempt.percentage > prev.bestEvaluationPercentage
          ? 60
          : 25;

      return {
        ...prev,
        xp: prev.xp + xpEarned,
        lastEvaluation: attempt,
        bestEvaluationPercentage: Math.max(prev.bestEvaluationPercentage, attempt.percentage),
        earnedBadges: nextBadges,
        evaluationHistory: [historyRecord, ...prev.evaluationHistory],
      };
    });
  }, []);

  const recordGameActivityResult = useCallback(
    (entry: {
      activityKey: string;
      name: string;
      kind: 'mision' | 'construccion' | 'minijuego';
      topic: string;
      totalQuestions: number;
      correctAnswers: number;
      incorrectAnswers?: number;
      xpEarned: number;
      badgeIds?: string[];
    }) => {
      const scorePercent =
        entry.totalQuestions > 0
          ? Math.round((entry.correctAnswers / entry.totalQuestions) * 100)
          : 100;
      const incorrect =
        entry.incorrectAnswers ?? Math.max(0, entry.totalQuestions - entry.correctAnswers);
      const record: GameActivityResult = {
        id: `game-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: entry.name,
        kind: entry.kind,
        topic: entry.topic,
        date: new Date().toISOString(),
        totalQuestions: entry.totalQuestions,
        correctAnswers: entry.correctAnswers,
        incorrectAnswers: incorrect,
        scorePercent,
        gradeScore: calculateAcademicGrade(scorePercent),
        xpEarned: entry.xpEarned,
      };

      setProgress((prev) => {
        const nextMissions =
          entry.kind === 'mision' && !prev.gameCompletedMissions.includes(entry.activityKey)
            ? [...prev.gameCompletedMissions, entry.activityKey]
            : prev.gameCompletedMissions;
        const nextConstructions =
          entry.kind === 'construccion' &&
          !prev.gameCompletedConstructions.includes(entry.activityKey)
            ? [...prev.gameCompletedConstructions, entry.activityKey]
            : prev.gameCompletedConstructions;
        const nextMinigames =
          entry.kind === 'minijuego' && !prev.gameCompletedMinigames.includes(entry.activityKey)
            ? [...prev.gameCompletedMinigames, entry.activityKey]
            : prev.gameCompletedMinigames;

        const nextGameBadges = [...prev.gameEarnedBadges];
        (entry.badgeIds ?? []).forEach((b) => {
          if (!nextGameBadges.includes(b)) nextGameBadges.push(b);
        });

        return {
          ...prev,
          xp: prev.xp + Math.round(entry.xpEarned / 2),
          gameActivityResults: [record, ...prev.gameActivityResults],
          gameCompletedMissions: nextMissions,
          gameCompletedConstructions: nextConstructions,
          gameCompletedMinigames: nextMinigames,
          gameEarnedBadges: nextGameBadges,
        };
      });
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setProgress(INITIAL_PROGRESS);
  }, []);

  const overallCompletionPercent = Math.min(
    100,
    Math.round(
      ((progress.completedModules.length / 8) * 50 +
        (progress.completedExperiments.length / 4) * 20 +
        (progress.completedChallenges.length / 4) * 20 +
        (progress.bestEvaluationPercentage >= 60 ? 10 : 0))
    )
  );

  return {
    progress,
    overallCompletionPercent,
    setProfile,
    setTeacherObservation,
    completePractice,
    completeModule,
    recordAssessmentResult,
    recordGameActivityResult,
    completeExperiment,
    completeChallengeLevel,
    recordGameWin,
    recordEvaluation,
    resetAllProgress,
  };
}
