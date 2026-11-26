export type AppSection =
  | 'inicio'
  | 'panel'
  | 'modulos'
  | 'laboratorio'
  | 'retos'
  | 'juegos'
  | 'mi-progreso'
  | 'evaluacion'
  | 'videojuego';

export type MechanismId =
  | 'introduccion'
  | 'palancas'
  | 'poleas'
  | 'plano-inclinado'
  | 'cuna'
  | 'tornillo'
  | 'ruedas-ejes'
  | 'engranajes';

export interface StudentProfile {
  name: string;
  grade: string;
  enrolledDate: string;
  startedAt: string;
}

export interface QuizQuestion {
  id: string;
  moduleId: MechanismId;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ConceptItem {
  title: string;
  summary: string;
  keyFormulaOrRule?: string;
}

export interface EverydayExample {
  name: string;
  description: string;
  mechanismNote: string;
}

export interface PracticeItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  feedback: string;
}

export interface ModuleData {
  id: MechanismId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  discoverHook: string;
  discoverQuestion: string;
  concepts: ConceptItem[];
  examples: EverydayExample[];
  practiceTitle: string;
  practiceInstructions: string;
  practiceItems: PracticeItem[];
  quiz: QuizQuestion[];
}

export type ChallengeQuestionType =
  | 'multiple-choice'
  | 'true-false'
  | 'visual-id'
  | 'matching'
  | 'scenario';

export interface ChallengeQuestion {
  id: string;
  type: ChallengeQuestionType;
  prompt: string;
  visualMechanism?: MechanismId;
  options: string[];
  correctIndex: number;
  explanation: string;
  matchPairs?: { left: string; right: string }[];
}

export interface ChallengeLevel {
  id: number;
  title: string;
  rankName: string;
  description: string;
  xpReward: number;
  medalId: string;
  medalName: string;
  questions: ChallengeQuestion[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  category: 'modulo' | 'laboratorio' | 'reto' | 'juego' | 'evaluacion';
  description: string;
  iconKey: string;
}

export interface LabTrial {
  id: string;
  label: string;
  summary: string;
  resultValue: string;
}

export interface EvaluationAttempt {
  date: string;
  score: number;
  total: number;
  percentage: number;
  moduleBreakdown: Record<MechanismId, { correct: number; total: number }>;
}

export interface EvaluationHistoryRecord {
  id: string;
  name: string;
  type: 'final' | 'modulo' | 'reto';
  moduleId?: MechanismId;
  date: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  gradeScore: number; // Escala 1.0 a 5.0
  percentage: number;
  moduleBreakdown?: Record<MechanismId, { correct: number; total: number }>;
}

export interface GameActivityResult {
  id: string;
  name: string;
  kind: 'mision' | 'construccion' | 'minijuego';
  topic: string;
  date: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  scorePercent: number;
  gradeScore: number; // Escala 1.0 a 5.0
  xpEarned: number;
}

export interface ExplorerProgress {
  profile: StudentProfile | null;
  xp: number;
  completedModules: MechanismId[];
  completedPractice: MechanismId[];
  completedExperiments: string[];
  completedChallenges: number[];
  playedGames: string[];
  earnedBadges: string[];
  lastEvaluation: EvaluationAttempt | null;
  bestEvaluationPercentage: number;
  evaluationHistory: EvaluationHistoryRecord[];
  teacherObservation?: string;
  gameActivityResults: GameActivityResult[];
  gameCompletedMissions: string[];
  gameCompletedConstructions: string[];
  gameCompletedMinigames: string[];
  gameEarnedBadges: string[];
}
