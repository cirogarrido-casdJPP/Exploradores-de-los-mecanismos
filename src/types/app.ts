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

export type UserRole = 'student' | 'teacher';
export type AccountStatus = 'activo' | 'inactivo';

export interface StudentProfile {
  id?: string;
  name: string;
  grade: string;
  group?: string;
  studentCode?: string;
  status?: AccountStatus;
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

export interface QuestionAnswerDetail {
  questionId: string;
  prompt: string;
  topic: string;
  selectedText: string;
  correctText: string;
  isCorrect: boolean;
}

export interface AdminCorrectionInfo {
  teacherName: string;
  previousGrade: number;
  newGrade: number;
  previousPercentage: number;
  newPercentage: number;
  reason: string;
  correctedAt: string;
}

export interface EvaluationAttempt {
  date: string;
  score: number;
  total: number;
  percentage: number;
  moduleBreakdown: Record<MechanismId, { correct: number; total: number }>;
  questionDetails?: QuestionAnswerDetail[];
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
  questionDetails?: QuestionAnswerDetail[];
  lastAdminCorrection?: AdminCorrectionInfo;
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

export interface AdminAuditLog {
  id: string;
  teacherId: string;
  teacherName: string;
  evaluationId: string;
  evaluationName: string;
  studentId: string;
  studentName: string;
  previousGrade: number;
  newGrade: number;
  previousPercentage: number;
  newPercentage: number;
  reason: string;
  createdAt: string;
}

export interface TeacherStudentSummary {
  id: string;
  fullName: string;
  grade: string;
  group: string;
  studentCode: string;
  status: AccountStatus;
  enrolledDate: string;
  teacherObservation: string;
  createdAt: string;
  progress: ExplorerProgress;
  gameLevel: number;
  gameXp: number;
  gameCoins: number;
  gameMissionsCompleted: string[];
  gameConstructionsCompleted: string[];
  gameMinigamesCompleted: string[];
  gameBadgesEarned: string[];
}

export interface AuthSession {
  role: UserRole;
  token: string;
  userId: string;
  displayName: string;
  username?: string;
  backend: 'express' | 'supabase';
}
