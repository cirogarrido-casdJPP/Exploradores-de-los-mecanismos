import { useCallback, useEffect, useState } from 'react';
import { EvaluationAttempt, ExplorerProgress, MechanismId, StudentProfile } from '../types/app';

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
};

function readInitialState(): ExplorerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ExplorerProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      completedPractice: Array.isArray(parsed.completedPractice) ? parsed.completedPractice : [],
      completedExperiments: Array.isArray(parsed.completedExperiments) ? parsed.completedExperiments : [],
      completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges : [],
      playedGames: Array.isArray(parsed.playedGames) ? parsed.playedGames : [],
      earnedBadges: Array.isArray(parsed.earnedBadges) ? parsed.earnedBadges : [],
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

  const setProfile = useCallback((name: string, grade: string) => {
    const cleanName = name.trim();
    const profile: StudentProfile = {
      name: cleanName || 'Explorador CASD',
      grade,
      startedAt: new Date().toISOString(),
    };
    setProgress((prev) => ({
      ...prev,
      profile,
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
      };
    });
  }, []);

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
    completePractice,
    completeModule,
    completeExperiment,
    completeChallengeLevel,
    recordGameWin,
    recordEvaluation,
    resetAllProgress,
  };
}
