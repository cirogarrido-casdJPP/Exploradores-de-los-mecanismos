import { useCallback, useState } from 'react';
import {
  getInMemoryAuthToken,
  syncStudentAction,
  syncStudentEvaluation,
  syncStudentGameActivity,
  syncStudentProfileUpdate,
} from '../services/platformApi';
import {
  EvaluationAttempt,
  EvaluationHistoryRecord,
  ExplorerProgress,
  GameActivityResult,
  MechanismId,
  QuestionAnswerDetail,
  StudentProfile,
} from '../types/app';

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

export function useExplorerProgress() {
  const [progress, setProgress] = useState<ExplorerProgress>(INITIAL_PROGRESS);

  const hydrateFromServer = useCallback((serverProgress: ExplorerProgress) => {
    setProgress({
      ...INITIAL_PROGRESS,
      ...serverProgress,
      completedModules: Array.isArray(serverProgress.completedModules)
        ? serverProgress.completedModules
        : [],
      completedPractice: Array.isArray(serverProgress.completedPractice)
        ? serverProgress.completedPractice
        : [],
      completedExperiments: Array.isArray(serverProgress.completedExperiments)
        ? serverProgress.completedExperiments
        : [],
      completedChallenges: Array.isArray(serverProgress.completedChallenges)
        ? serverProgress.completedChallenges
        : [],
      playedGames: Array.isArray(serverProgress.playedGames) ? serverProgress.playedGames : [],
      earnedBadges: Array.isArray(serverProgress.earnedBadges) ? serverProgress.earnedBadges : [],
      evaluationHistory: Array.isArray(serverProgress.evaluationHistory)
        ? serverProgress.evaluationHistory
        : [],
      gameActivityResults: Array.isArray(serverProgress.gameActivityResults)
        ? serverProgress.gameActivityResults
        : [],
      gameCompletedMissions: Array.isArray(serverProgress.gameCompletedMissions)
        ? serverProgress.gameCompletedMissions
        : [],
      gameCompletedConstructions: Array.isArray(serverProgress.gameCompletedConstructions)
        ? serverProgress.gameCompletedConstructions
        : [],
      gameCompletedMinigames: Array.isArray(serverProgress.gameCompletedMinigames)
        ? serverProgress.gameCompletedMinigames
        : [],
      gameEarnedBadges: Array.isArray(serverProgress.gameEarnedBadges)
        ? serverProgress.gameEarnedBadges
        : [],
    });
  }, []);

  const clearProgress = useCallback(() => {
    setProgress(INITIAL_PROGRESS);
  }, []);

  const setProfile = useCallback(
    (name: string, grade: string, enrolledDate?: string, group?: string) => {
      const cleanName = name.trim();
      const today = getTodayDateInput();
      setProgress((prev) => {
        const nextGroup = group || prev.profile?.group || '1';
        const profile: StudentProfile = {
          id: prev.profile?.id,
          name: cleanName || 'Explorador CASD',
          grade,
          group: nextGroup,
          studentCode: prev.profile?.studentCode,
          status: prev.profile?.status ?? 'activo',
          enrolledDate: enrolledDate || prev.profile?.enrolledDate || today,
          startedAt: prev.profile?.startedAt || new Date().toISOString(),
        };
        if (getInMemoryAuthToken()) {
          void syncStudentProfileUpdate({
            fullName: profile.name,
            grade: profile.grade,
            group: nextGroup,
          }).catch(() => {});
        }
        return {
          ...prev,
          profile,
        };
      });
    },
    []
  );

  const completePractice = useCallback((moduleId: MechanismId) => {
    setProgress((prev) => {
      if (prev.completedPractice.includes(moduleId)) return prev;
      return {
        ...prev,
        xp: prev.xp + 40,
        completedPractice: [...prev.completedPractice, moduleId],
      };
    });
    if (getInMemoryAuthToken()) {
      void syncStudentAction({ actionType: 'practice', moduleId })
        .then((srv) => {
          if (srv) setProgress(srv);
        })
        .catch(() => {});
    }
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
    if (getInMemoryAuthToken()) {
      void syncStudentAction({ actionType: 'module', moduleId })
        .then((srv) => {
          if (srv) setProgress(srv);
        })
        .catch(() => {});
    }
  }, []);

  const recordAssessmentResult = useCallback(
    (entry: {
      name: string;
      type: 'final' | 'modulo' | 'reto';
      moduleId?: MechanismId;
      totalQuestions: number;
      correctAnswers: number;
      moduleBreakdown?: Record<MechanismId, { correct: number; total: number }>;
      questionDetails?: QuestionAnswerDetail[];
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
        questionDetails: entry.questionDetails,
      };

      setProgress((prev) => ({
        ...prev,
        evaluationHistory: [record, ...prev.evaluationHistory],
      }));

      if (getInMemoryAuthToken()) {
        void syncStudentEvaluation(entry)
          .then((srv) => {
            if (srv) setProgress(srv);
          })
          .catch(() => {});
      }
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
    if (getInMemoryAuthToken()) {
      void syncStudentAction({ actionType: 'experiment', experimentId, badgeId })
        .then((srv) => {
          if (srv) setProgress(srv);
        })
        .catch(() => {});
    }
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
    if (getInMemoryAuthToken()) {
      void syncStudentAction({ actionType: 'challenge', levelId, xpReward, medalId })
        .then((srv) => {
          if (srv) setProgress(srv);
        })
        .catch(() => {});
    }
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
    if (getInMemoryAuthToken()) {
      void syncStudentAction({ actionType: 'gameWin', gameId, xpBonus })
        .then((srv) => {
          if (srv) setProgress(srv);
        })
        .catch(() => {});
    }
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
      questionDetails: attempt.questionDetails,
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

    if (getInMemoryAuthToken()) {
      void syncStudentEvaluation({
        name: 'Evaluación Final Integrada',
        type: 'final',
        totalQuestions: attempt.total,
        correctAnswers: attempt.score,
        moduleBreakdown: attempt.moduleBreakdown,
        questionDetails: attempt.questionDetails,
      })
        .then((srv) => {
          if (srv) setProgress(srv);
        })
        .catch(() => {});
    }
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

      if (getInMemoryAuthToken()) {
        void syncStudentGameActivity(entry)
          .then((res) => {
            if (res?.progress) setProgress(res.progress);
          })
          .catch(() => {});
      }
    },
    []
  );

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
    hydrateFromServer,
    clearProgress,
    setProfile,
    completePractice,
    completeModule,
    recordAssessmentResult,
    recordGameActivityResult,
    completeExperiment,
    completeChallengeLevel,
    recordGameWin,
    recordEvaluation,
  };
}
