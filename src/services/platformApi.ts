import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  AccountStatus,
  AdminAuditLog,
  AuthSession,
  ExplorerProgress,
  MechanismId,
  QuestionAnswerDetail,
  TeacherStudentSummary,
} from '../types/app';
import { GameSaveState } from '../types/game';

// Session token is held strictly in JS memory (never stored in localStorage/sessionStorage).
let memoryToken: string | null = null;

export function setInMemoryAuthToken(token: string | null) {
  memoryToken = token;
}

export function getInMemoryAuthToken(): string | null {
  return memoryToken;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Error del servidor (${res.status})`);
  }
  return data;
}

function emptyProgress(profile: ExplorerProgress['profile']): ExplorerProgress {
  return {
    profile,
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
}

function emptyGameSave(): GameSaveState {
  return {
    character: null,
    location: { mapId: 'pueblo', x: 24, y: 19, direction: 'down' },
    energy: 100,
    coins: 50,
    xp: 0,
    level: 1,
    inventory: [
      {
        id: 'item-cuaderno-casd',
        name: 'Cuaderno de Campo CASD',
        category: 'herramienta',
        description: 'Registra mecanismos, inventos y pistas educativas del valle.',
        iconKey: 'blueprint',
        quantity: 1,
      },
      {
        id: 'item-manzana-inicial',
        name: 'Manzana del Valle',
        category: 'energia',
        description: 'Fruta fresca que restaura +30 de energía al instante.',
        iconKey: 'apple',
        quantity: 2,
        energyRestore: 30,
      },
    ],
    collectedObjectIds: [],
    discoveredZones: ['plaza'],
    talkedNpcIds: [],
    openedDoorIds: [],
    completedMissions: [],
    completedConstructions: [],
    completedMinigames: [],
    earnedGameBadges: [],
    soundEnabled: true,
    musicEnabled: false,
    lastSavedAt: new Date().toISOString(),
  };
}

// =========================================================================
// AUTHENTICATION API
// =========================================================================

export async function getTeacherAuthStatus(): Promise<{
  configured: boolean;
  envManaged: boolean;
  recoveryEnabled: boolean;
  backend: 'express' | 'supabase';
}> {
  if (isSupabaseConfigured) {
    return { configured: true, envManaged: true, recoveryEnabled: false, backend: 'supabase' };
  }
  const res = await apiRequest<{
    configured: boolean;
    envManaged: boolean;
    recoveryEnabled?: boolean;
  }>('/api/auth/teacher-status');
  return {
    configured: res.configured,
    envManaged: res.envManaged,
    recoveryEnabled: Boolean(res.recoveryEnabled),
    backend: 'express',
  };
}

export async function bootstrapTeacherAccount(input: {
  fullName: string;
  username: string;
  password: string;
}): Promise<{ session: AuthSession }> {
  const res = await apiRequest<{
    token: string;
    user: { id: string; role: 'teacher'; displayName: string; username: string };
  }>('/api/auth/teacher-bootstrap', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  setInMemoryAuthToken(res.token);
  return {
    session: {
      role: 'teacher',
      token: res.token,
      userId: res.user.id,
      displayName: res.user.displayName,
      username: res.user.username,
      backend: 'express',
    },
  };
}

export async function loginTeacher(input: {
  username: string;
  password: string;
}): Promise<{ session: AuthSession }> {
  if (isSupabaseConfigured && supabase) {
    const email = input.username.includes('@')
      ? input.username
      : `${input.username}@casd.edu.co`;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: input.password,
    });
    if (error || !data.user || !data.session) {
      throw new Error(error?.message || 'Credenciales docentes incorrectas en Supabase.');
    }
    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('id, role, full_name, account_status')
      .eq('id', data.user.id)
      .single();
    if (profErr || !profile || profile.role !== 'teacher' || profile.account_status !== 'activo') {
      await supabase.auth.signOut();
      throw new Error('Acceso denegado: la cuenta no tiene rol docente activo.');
    }
    setInMemoryAuthToken(data.session.access_token);
    return {
      session: {
        role: 'teacher',
        token: data.session.access_token,
        userId: profile.id,
        displayName: profile.full_name,
        username: email,
        backend: 'supabase',
      },
    };
  }

  const res = await apiRequest<{
    token: string;
    user: { id: string; role: 'teacher'; displayName: string; username: string };
  }>('/api/auth/teacher-login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  setInMemoryAuthToken(res.token);
  return {
    session: {
      role: 'teacher',
      token: res.token,
      userId: res.user.id,
      displayName: res.user.displayName,
      username: res.user.username,
      backend: 'express',
    },
  };
}

export async function resetTeacherPassword(input: {
  username: string;
  recoveryCode: string;
  newPassword: string;
}): Promise<{ session: AuthSession }> {
  const res = await apiRequest<{
    token: string;
    user: { id: string; role: 'teacher'; displayName: string; username: string };
  }>('/api/auth/teacher-reset', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  setInMemoryAuthToken(res.token);
  return {
    session: {
      role: 'teacher',
      token: res.token,
      userId: res.user.id,
      displayName: res.user.displayName,
      username: res.user.username,
      backend: 'express',
    },
  };
}

export async function authenticateStudent(input: {
  mode: 'login' | 'register';
  fullName: string;
  grade: string;
  group: string;
  studentCode: string;
  password: string;
  enrolledDate: string;
}): Promise<{
  session: AuthSession;
  progress: ExplorerProgress;
  gameSave: GameSaveState;
}> {
  if (isSupabaseConfigured && supabase) {
    const cleanCode =
      input.studentCode.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') ||
      `est-${input.fullName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10)}`;
    const syntheticEmail = `${cleanCode}@estudiantes.casd.local`;

    if (input.mode === 'register') {
      const { data, error } = await supabase.auth.signUp({
        email: syntheticEmail,
        password: input.password,
      });
      if (error || !data.user || !data.session) {
        throw new Error(error?.message || 'No se pudo registrar el estudiante en Supabase.');
      }
      const studentCode = (input.studentCode || cleanCode).toUpperCase();
      await supabase.from('profiles').insert({
        id: data.user.id,
        role: 'student',
        full_name: input.fullName,
        grade: input.grade,
        student_group: input.group,
        student_code: studentCode,
        account_status: 'activo',
        enrolled_date: input.enrolledDate,
      });
      await supabase.from('student_progress').insert({ student_id: data.user.id });
      const initialSave = emptyGameSave();
      await supabase.from('game_progress').insert({
        student_id: data.user.id,
        save_state: initialSave,
      });
      setInMemoryAuthToken(data.session.access_token);
      const profile = {
        id: data.user.id,
        name: input.fullName,
        grade: input.grade,
        group: input.group,
        studentCode,
        status: 'activo' as const,
        enrolledDate: input.enrolledDate,
        startedAt: new Date().toISOString(),
      };
      return {
        session: {
          role: 'student',
          token: data.session.access_token,
          userId: data.user.id,
          displayName: input.fullName,
          username: studentCode,
          backend: 'supabase',
        },
        progress: emptyProgress(profile),
        gameSave: initialSave,
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: syntheticEmail,
      password: input.password,
    });
    if (error || !data.user || !data.session) {
      throw new Error('Código o contraseña de estudiante incorrectos.');
    }
    const bundle = await fetchSupabaseStudentBundle(data.user.id);
    setInMemoryAuthToken(data.session.access_token);
    return {
      session: {
        role: 'student',
        token: data.session.access_token,
        userId: data.user.id,
        displayName: bundle.progress.profile?.name ?? input.fullName,
        username: bundle.progress.profile?.studentCode,
        backend: 'supabase',
      },
      progress: bundle.progress,
      gameSave: bundle.gameSave,
    };
  }

  const res = await apiRequest<{
    token: string;
    student: TeacherStudentSummary;
    progress: ExplorerProgress;
    gameSave: GameSaveState;
  }>('/api/auth/student-login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  setInMemoryAuthToken(res.token);
  return {
    session: {
      role: 'student',
      token: res.token,
      userId: res.student.id,
      displayName: res.student.fullName,
      username: res.student.studentCode,
      backend: 'express',
    },
    progress: res.progress,
    gameSave: res.gameSave,
  };
}

async function fetchSupabaseStudentBundle(userId: string): Promise<{
  progress: ExplorerProgress;
  gameSave: GameSaveState;
}> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const [{ data: pRow }, { data: spRow }, { data: evalRows }, { data: gpRow }, { data: gaRows }] =
    await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('student_progress').select('*').eq('student_id', userId).maybeSingle(),
      supabase
        .from('evaluation_results')
        .select('*')
        .eq('student_id', userId)
        .order('created_at', { ascending: false }),
      supabase.from('game_progress').select('*').eq('student_id', userId).maybeSingle(),
      supabase
        .from('game_activity_results')
        .select('*')
        .eq('student_id', userId)
        .order('created_at', { ascending: false }),
    ]);

  if (!pRow || pRow.account_status !== 'activo') {
    throw new Error('La cuenta del estudiante no está activa.');
  }

  const profile = {
    id: pRow.id,
    name: pRow.full_name,
    grade: pRow.grade,
    group: pRow.student_group,
    studentCode: pRow.student_code,
    status: pRow.account_status as AccountStatus,
    enrolledDate: pRow.enrolled_date,
    startedAt: pRow.created_at,
  };

  const gameSave: GameSaveState = {
    ...emptyGameSave(),
    ...(gpRow?.save_state ?? {}),
    level: gpRow?.level ?? 1,
    xp: gpRow?.xp ?? 0,
    coins: gpRow?.coins ?? 50,
    completedMissions: gpRow?.completed_missions ?? [],
    completedConstructions: gpRow?.completed_constructions ?? [],
    completedMinigames: gpRow?.completed_minigames ?? [],
    earnedGameBadges: gpRow?.earned_badges ?? [],
  };

  const progress: ExplorerProgress = {
    profile,
    xp: spRow?.xp ?? 0,
    completedModules: (spRow?.completed_modules ?? []) as MechanismId[],
    completedPractice: (spRow?.completed_practice ?? []) as MechanismId[],
    completedExperiments: spRow?.completed_experiments ?? [],
    completedChallenges: spRow?.completed_challenges ?? [],
    playedGames: spRow?.played_games ?? [],
    earnedBadges: spRow?.earned_badges ?? [],
    bestEvaluationPercentage: spRow?.best_evaluation_percentage ?? 0,
    lastEvaluation: spRow?.last_evaluation ?? null,
    teacherObservation: pRow.teacher_observation ?? '',
    evaluationHistory: (evalRows ?? []).map((e) => ({
      id: e.id,
      name: e.evaluation_name,
      type: e.eval_type,
      moduleId: e.module_id ?? undefined,
      date: e.created_at,
      totalQuestions: e.total_questions,
      correctAnswers: e.correct_answers,
      incorrectAnswers: e.incorrect_answers,
      gradeScore: Number(e.grade_score),
      percentage: e.percentage,
      moduleBreakdown: e.module_breakdown ?? undefined,
      questionDetails: e.question_details ?? undefined,
      lastAdminCorrection: e.last_admin_correction ?? undefined,
    })),
    gameActivityResults: (gaRows ?? []).map((g) => ({
      id: g.id,
      name: g.name,
      kind: g.kind,
      topic: g.topic,
      date: g.created_at,
      totalQuestions: g.total_questions,
      correctAnswers: g.correct_answers,
      incorrectAnswers: g.incorrect_answers,
      scorePercent: g.score_percent,
      gradeScore: Number(g.grade_score),
      xpEarned: g.xp_earned,
    })),
    gameCompletedMissions: gameSave.completedMissions,
    gameCompletedConstructions: gameSave.completedConstructions,
    gameCompletedMinigames: gameSave.completedMinigames,
    gameEarnedBadges: gameSave.earnedGameBadges,
  };

  return { progress, gameSave };
}

export async function logoutSession(): Promise<void> {
  setInMemoryAuthToken(null);
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut().catch(() => {});
  }
}

// =========================================================================
// STUDENT SYNC ACTIONS
// =========================================================================

export async function syncStudentAction(
  action:
    | { actionType: 'practice'; moduleId: MechanismId }
    | { actionType: 'module'; moduleId: MechanismId }
    | { actionType: 'experiment'; experimentId: string; badgeId: string }
    | { actionType: 'challenge'; levelId: number; xpReward: number; medalId: string }
    | { actionType: 'gameWin'; gameId: string; xpBonus: number }
): Promise<ExplorerProgress | null> {
  if (!memoryToken) return null;
  if (isSupabaseConfigured && supabase) {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) return null;
    const bundle = await fetchSupabaseStudentBundle(userRes.user.id);
    const p = { ...bundle.progress };
    if (action.actionType === 'practice' && !p.completedPractice.includes(action.moduleId)) {
      p.completedPractice = [...p.completedPractice, action.moduleId];
      p.xp += 40;
    } else if (action.actionType === 'module') {
      if (!p.completedModules.includes(action.moduleId)) {
        p.completedModules = [...p.completedModules, action.moduleId];
        p.xp += 100;
      }
      const badgeId = `badge-mod-${action.moduleId}`;
      if (!p.earnedBadges.includes(badgeId)) p.earnedBadges = [...p.earnedBadges, badgeId];
    } else if (action.actionType === 'experiment') {
      if (!p.completedExperiments.includes(action.experimentId)) {
        p.completedExperiments = [...p.completedExperiments, action.experimentId];
        p.xp += 80;
      }
      if (!p.earnedBadges.includes(action.badgeId)) p.earnedBadges = [...p.earnedBadges, action.badgeId];
    } else if (action.actionType === 'challenge') {
      if (!p.completedChallenges.includes(action.levelId)) {
        p.completedChallenges = [...p.completedChallenges, action.levelId];
        p.xp += action.xpReward;
      }
      if (!p.earnedBadges.includes(action.medalId)) p.earnedBadges = [...p.earnedBadges, action.medalId];
    } else if (action.actionType === 'gameWin') {
      if (!p.playedGames.includes(action.gameId)) p.playedGames = [...p.playedGames, action.gameId];
      p.xp += action.xpBonus;
      if (p.playedGames.length >= 3 && !p.earnedBadges.includes('badge-juegos-campeon')) {
        p.earnedBadges = [...p.earnedBadges, 'badge-juegos-campeon'];
      }
    }
    await supabase
      .from('student_progress')
      .update({
        xp: p.xp,
        completed_modules: p.completedModules,
        completed_practice: p.completedPractice,
        completed_experiments: p.completedExperiments,
        completed_challenges: p.completedChallenges,
        played_games: p.playedGames,
        earned_badges: p.earnedBadges,
      })
      .eq('student_id', userRes.user.id);
    return p;
  }

  const res = await apiRequest<{ progress: ExplorerProgress }>('/api/student/progress/action', {
    method: 'POST',
    body: JSON.stringify(action),
  });
  return res.progress;
}

export async function syncStudentEvaluation(entry: {
  name: string;
  type: 'final' | 'modulo' | 'reto';
  moduleId?: MechanismId;
  totalQuestions: number;
  correctAnswers: number;
  moduleBreakdown?: Record<MechanismId, { correct: number; total: number }>;
  questionDetails?: QuestionAnswerDetail[];
}): Promise<ExplorerProgress | null> {
  if (!memoryToken) return null;
  if (isSupabaseConfigured && supabase) {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) return null;
    const pct =
      entry.totalQuestions > 0
        ? Math.round((entry.correctAnswers / entry.totalQuestions) * 100)
        : 0;
    const grade = Number((1 + (pct / 100) * 4).toFixed(1));
    await supabase.from('evaluation_results').insert({
      student_id: userRes.user.id,
      evaluation_name: entry.name,
      eval_type: entry.type,
      module_id: entry.moduleId ?? null,
      total_questions: entry.totalQuestions,
      correct_answers: entry.correctAnswers,
      incorrect_answers: Math.max(0, entry.totalQuestions - entry.correctAnswers),
      grade_score: grade,
      percentage: pct,
      module_breakdown: entry.moduleBreakdown ?? null,
      question_details: entry.questionDetails ?? null,
    });
    const bundle = await fetchSupabaseStudentBundle(userRes.user.id);
    return bundle.progress;
  }

  const res = await apiRequest<{ progress: ExplorerProgress }>('/api/student/evaluations', {
    method: 'POST',
    body: JSON.stringify(entry),
  });
  return res.progress;
}

export async function syncStudentGameActivity(entry: {
  activityKey: string;
  name: string;
  kind: 'mision' | 'construccion' | 'minijuego';
  topic: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers?: number;
  xpEarned: number;
  badgeIds?: string[];
}): Promise<{ progress: ExplorerProgress; gameSave: GameSaveState } | null> {
  if (!memoryToken) return null;
  if (isSupabaseConfigured && supabase) {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) return null;
    const scorePercent =
      entry.totalQuestions > 0
        ? Math.round((entry.correctAnswers / entry.totalQuestions) * 100)
        : 100;
    const gradeScore = Number((1 + (scorePercent / 100) * 4).toFixed(1));
    await supabase.from('game_activity_results').insert({
      student_id: userRes.user.id,
      activity_key: entry.activityKey,
      name: entry.name,
      kind: entry.kind,
      topic: entry.topic,
      total_questions: entry.totalQuestions,
      correct_answers: entry.correctAnswers,
      incorrect_answers: entry.incorrectAnswers ?? Math.max(0, entry.totalQuestions - entry.correctAnswers),
      score_percent: scorePercent,
      grade_score: gradeScore,
      xp_earned: entry.xpEarned,
    });
    return fetchSupabaseStudentBundle(userRes.user.id);
  }

  return apiRequest<{ progress: ExplorerProgress; gameSave: GameSaveState }>(
    '/api/student/game-activities',
    {
      method: 'POST',
      body: JSON.stringify(entry),
    }
  );
}

export async function syncStudentGameSave(gameSave: GameSaveState): Promise<void> {
  if (!memoryToken) return;
  if (isSupabaseConfigured && supabase) {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) return;
    await supabase
      .from('game_progress')
      .update({
        save_state: gameSave,
        level: gameSave.level,
        xp: gameSave.xp,
        coins: gameSave.coins,
        completed_missions: gameSave.completedMissions,
        completed_constructions: gameSave.completedConstructions,
        completed_minigames: gameSave.completedMinigames,
        earned_badges: gameSave.earnedGameBadges,
      })
      .eq('student_id', userRes.user.id);
    return;
  }

  await apiRequest('/api/student/game-save', {
    method: 'PUT',
    body: JSON.stringify({ gameSave }),
  });
}

export async function syncStudentProfileUpdate(input: {
  fullName: string;
  grade: string;
  group: string;
}): Promise<ExplorerProgress | null> {
  if (!memoryToken) return null;
  if (isSupabaseConfigured && supabase) {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) return null;
    await supabase
      .from('profiles')
      .update({
        full_name: input.fullName,
        grade: input.grade,
        student_group: input.group,
      })
      .eq('id', userRes.user.id);
    const bundle = await fetchSupabaseStudentBundle(userRes.user.id);
    return bundle.progress;
  }

  const res = await apiRequest<{ progress: ExplorerProgress }>('/api/student/profile', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return res.progress;
}

// =========================================================================
// TEACHER ADMINISTRATIVE API (Protected by role === 'teacher')
// =========================================================================

export async function fetchTeacherOverview(): Promise<{
  students: TeacherStudentSummary[];
  auditLogs: AdminAuditLog[];
}> {
  if (isSupabaseConfigured && supabase) {
    const [
      { data: profiles, error: pErr },
      { data: progresses },
      { data: evals },
      { data: gameProgs },
      { data: gameActs },
      { data: audits },
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'student').order('full_name'),
      supabase.from('student_progress').select('*'),
      supabase.from('evaluation_results').select('*').order('created_at', { ascending: false }),
      supabase.from('game_progress').select('*'),
      supabase.from('game_activity_results').select('*').order('created_at', { ascending: false }),
      supabase.from('admin_audit_logs').select('*').order('created_at', { ascending: false }),
    ]);

    if (pErr) throw new Error('Sin permisos para consultar el panel docente.');

    const students: TeacherStudentSummary[] = (profiles ?? []).map((p) => {
      const sp = (progresses ?? []).find((r) => r.student_id === p.id);
      const gp = (gameProgs ?? []).find((r) => r.student_id === p.id);
      const stEvals = (evals ?? []).filter((e) => e.student_id === p.id);
      const stActs = (gameActs ?? []).filter((g) => g.student_id === p.id);
      return {
        id: p.id,
        fullName: p.full_name,
        grade: p.grade,
        group: p.student_group,
        studentCode: p.student_code ?? '',
        status: p.account_status as AccountStatus,
        enrolledDate: p.enrolled_date,
        teacherObservation: p.teacher_observation ?? '',
        createdAt: p.created_at,
        gameLevel: gp?.level ?? 1,
        gameXp: gp?.xp ?? 0,
        gameCoins: gp?.coins ?? 50,
        gameMissionsCompleted: gp?.completed_missions ?? [],
        gameConstructionsCompleted: gp?.completed_constructions ?? [],
        gameMinigamesCompleted: gp?.completed_minigames ?? [],
        gameBadgesEarned: gp?.earned_badges ?? [],
        progress: {
          profile: {
            id: p.id,
            name: p.full_name,
            grade: p.grade,
            group: p.student_group,
            studentCode: p.student_code ?? '',
            status: p.account_status as AccountStatus,
            enrolledDate: p.enrolled_date,
            startedAt: p.created_at,
          },
          xp: sp?.xp ?? 0,
          completedModules: sp?.completed_modules ?? [],
          completedPractice: sp?.completed_practice ?? [],
          completedExperiments: sp?.completed_experiments ?? [],
          completedChallenges: sp?.completed_challenges ?? [],
          playedGames: sp?.played_games ?? [],
          earnedBadges: sp?.earned_badges ?? [],
          lastEvaluation: sp?.last_evaluation ?? null,
          bestEvaluationPercentage: sp?.best_evaluation_percentage ?? 0,
          teacherObservation: p.teacher_observation ?? '',
          evaluationHistory: stEvals.map((e) => ({
            id: e.id,
            name: e.evaluation_name,
            type: e.eval_type,
            moduleId: e.module_id ?? undefined,
            date: e.created_at,
            totalQuestions: e.total_questions,
            correctAnswers: e.correct_answers,
            incorrectAnswers: e.incorrect_answers,
            gradeScore: Number(e.grade_score),
            percentage: e.percentage,
            moduleBreakdown: e.module_breakdown ?? undefined,
            questionDetails: e.question_details ?? undefined,
            lastAdminCorrection: e.last_admin_correction ?? undefined,
          })),
          gameActivityResults: stActs.map((g) => ({
            id: g.id,
            name: g.name,
            kind: g.kind,
            topic: g.topic,
            date: g.created_at,
            totalQuestions: g.total_questions,
            correctAnswers: g.correct_answers,
            incorrectAnswers: g.incorrect_answers,
            scorePercent: g.score_percent,
            gradeScore: Number(g.grade_score),
            xpEarned: g.xp_earned,
          })),
          gameCompletedMissions: gp?.completed_missions ?? [],
          gameCompletedConstructions: gp?.completed_constructions ?? [],
          gameCompletedMinigames: gp?.completed_minigames ?? [],
          gameEarnedBadges: gp?.earned_badges ?? [],
        },
      };
    });

    const auditLogs: AdminAuditLog[] = (audits ?? []).map((a) => ({
      id: a.id,
      teacherId: a.teacher_id,
      teacherName: a.teacher_name,
      evaluationId: a.evaluation_id,
      evaluationName: '',
      studentId: a.student_id,
      studentName: profiles?.find((p) => p.id === a.student_id)?.full_name ?? 'Estudiante',
      previousGrade: Number(a.previous_grade),
      newGrade: Number(a.new_grade),
      previousPercentage: a.previous_percentage,
      newPercentage: a.new_percentage,
      reason: a.reason,
      createdAt: a.created_at,
    }));

    return { students, auditLogs };
  }

  return apiRequest<{ students: TeacherStudentSummary[]; auditLogs: AdminAuditLog[] }>(
    '/api/teacher/overview'
  );
}

export async function teacherCreateStudent(input: {
  fullName: string;
  grade: string;
  group: string;
  studentCode?: string;
  password: string;
  enrolledDate: string;
}): Promise<TeacherStudentSummary> {
  const res = await apiRequest<{ student: TeacherStudentSummary }>('/api/teacher/students', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.student;
}

export async function teacherUpdateStudent(
  studentId: string,
  input: {
    fullName?: string;
    grade?: string;
    group?: string;
    studentCode?: string;
    status?: AccountStatus;
    teacherObservation?: string;
    newPassword?: string;
  }
): Promise<TeacherStudentSummary> {
  if (isSupabaseConfigured && supabase) {
    const patch: Record<string, unknown> = {};
    if (input.fullName !== undefined) patch.full_name = input.fullName;
    if (input.grade !== undefined) patch.grade = input.grade;
    if (input.group !== undefined) patch.student_group = input.group;
    if (input.studentCode !== undefined) patch.student_code = input.studentCode;
    if (input.status !== undefined) patch.account_status = input.status;
    if (input.teacherObservation !== undefined) patch.teacher_observation = input.teacherObservation;
    await supabase.from('profiles').update(patch).eq('id', studentId);
    const overview = await fetchTeacherOverview();
    const found = overview.students.find((s) => s.id === studentId);
    if (!found) throw new Error('Estudiante no encontrado.');
    return found;
  }

  const res = await apiRequest<{ student: TeacherStudentSummary }>(
    `/api/teacher/students/${encodeURIComponent(studentId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    }
  );
  return res.student;
}

export async function teacherDeleteStudent(studentId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('profiles').delete().eq('id', studentId);
    return;
  }
  await apiRequest(`/api/teacher/students/${encodeURIComponent(studentId)}`, {
    method: 'DELETE',
  });
}

export async function teacherCorrectEvaluation(input: {
  evaluationId: string;
  studentId: string;
  newCorrectAnswers: number;
  reason: string;
}): Promise<{ student: TeacherStudentSummary; auditEntry: AdminAuditLog }> {
  return apiRequest<{ student: TeacherStudentSummary; auditEntry: AdminAuditLog }>(
    `/api/teacher/evaluations/${encodeURIComponent(input.evaluationId)}/correct`,
    {
      method: 'POST',
      body: JSON.stringify({
        studentId: input.studentId,
        newCorrectAnswers: input.newCorrectAnswers,
        reason: input.reason,
      }),
    }
  );
}
