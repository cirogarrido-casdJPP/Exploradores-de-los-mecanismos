import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import {
  createEmptyExplorerProgress,
  createEmptyGameSave,
  getDbSnapshot,
  mutateDb,
  StudentRecord,
} from './server/db';
import {
  hashPassword,
  safeEqualString,
  signAuthToken,
  TokenPayload,
  verifyAuthToken,
  verifyPassword,
} from './server/security';
import {
  AccountStatus,
  AdminAuditLog,
  EvaluationHistoryRecord,
  GameActivityResult,
  MechanismId,
  QuestionAnswerDetail,
  TeacherStudentSummary,
} from './src/types/app';
import { GameSaveState } from './src/types/game';

interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

const VALID_GRADES = ['8° (Octavo)'];

const VALID_GROUPS = ['1', '2', '3', '4', '5', '6', '7'];

const VALID_MECHANISMS: MechanismId[] = [
  'introduccion',
  'palancas',
  'poleas',
  'plano-inclinado',
  'cuna',
  'tornillo',
  'ruedas-ejes',
  'engranajes',
];

function calculateAcademicGrade(percentage: number): number {
  const clamped = Math.max(0, Math.min(100, percentage));
  return Number((1 + (clamped / 100) * 4).toFixed(1));
}

function generateStudentCode(grade: string, group: string, existingCodes: Set<string>): string {
  const gradeNum = grade.match(/\d+/)?.[0] ?? '8';
  const cleanGroup = (group || '1').replace(/[^A-Za-z0-9]/g, '').toUpperCase() || '1';
  for (let i = 0; i < 40; i++) {
    const num = String(Math.floor(100 + Math.random() * 900));
    const candidate = `CASD-${gradeNum}${cleanGroup}-${num}`;
    if (!existingCodes.has(candidate.toUpperCase())) return candidate;
  }
  return `CASD-${Date.now().toString().slice(-5)}`;
}

function sanitizeStudentSummary(s: StudentRecord): TeacherStudentSummary {
  const syncedProgress = {
    ...s.progress,
    profile: {
      id: s.id,
      name: s.fullName,
      grade: s.grade,
      group: s.group,
      studentCode: s.studentCode,
      status: s.status,
      enrolledDate: s.enrolledDate,
      startedAt: s.startedAt,
    },
    teacherObservation: s.teacherObservation,
    gameCompletedMissions: s.gameSave.completedMissions,
    gameCompletedConstructions: s.gameSave.completedConstructions,
    gameCompletedMinigames: s.gameSave.completedMinigames,
    gameEarnedBadges: s.gameSave.earnedGameBadges,
  };

  return {
    id: s.id,
    fullName: s.fullName,
    grade: s.grade,
    group: s.group,
    studentCode: s.studentCode,
    status: s.status,
    enrolledDate: s.enrolledDate,
    teacherObservation: s.teacherObservation,
    createdAt: s.createdAt,
    progress: syncedProgress,
    gameLevel: s.gameSave.level,
    gameXp: s.gameSave.xp,
    gameCoins: s.gameSave.coins,
    gameMissionsCompleted: s.gameSave.completedMissions,
    gameConstructionsCompleted: s.gameSave.completedConstructions,
    gameMinigamesCompleted: s.gameSave.completedMinigames,
    gameBadgesEarned: s.gameSave.earnedGameBadges,
  };
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Sesión no autenticada.' });
    return;
  }
  const payload = verifyAuthToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sesión inválida o expirada. Inicia sesión nuevamente.' });
    return;
  }
  if (payload.role === 'student') {
    const db = getDbSnapshot();
    const st = db.students.find((s) => s.id === payload.userId);
    if (!st) {
      res.status(401).json({ error: 'Cuenta de estudiante no encontrada.' });
      return;
    }
    if (st.status !== 'activo') {
      res.status(403).json({ error: 'Tu cuenta está desactivada. Consulta con el docente.' });
      return;
    }
  }
  req.auth = payload;
  next();
}

function requireTeacher(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.auth || req.auth.role !== 'teacher') {
    res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de docente.' });
    return;
  }
  next();
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // =========================================================================
  // AUTH ROUTES (STUDENT & TEACHER)
  // =========================================================================

  app.get('/api/auth/teacher-status', (_req, res) => {
    const db = getDbSnapshot();
    const envCode = process.env.TEACHER_ACCESS_CODE?.trim();
    const recoveryEnabled = Boolean(process.env.TEACHER_RECOVERY_CODE?.trim());
    const configured = Boolean(envCode) || db.teachers.length > 0;
    res.json({
      configured,
      envManaged: Boolean(envCode),
      recoveryEnabled,
    });
  });

  app.post('/api/auth/teacher-bootstrap', async (req, res) => {
    const envCode = process.env.TEACHER_ACCESS_CODE?.trim();
    if (envCode) {
      res.status(403).json({
        error: 'El acceso docente está administrado mediante variables de entorno del servidor.',
      });
      return;
    }
    const dbSnap = getDbSnapshot();
    if (dbSnap.teachers.length > 0) {
      res.status(403).json({
        error: 'La cuenta docente ya fue configurada. Inicia sesión con tu usuario y contraseña.',
      });
      return;
    }

    const fullName = String(req.body?.fullName ?? '').trim();
    const username = String(req.body?.username ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (fullName.length < 3 || username.length < 3 || password.length < 6) {
      res.status(400).json({
        error: 'Ingresa nombre completo, usuario (mínimo 3 caracteres) y contraseña (mínimo 6 caracteres).',
      });
      return;
    }

    const teacherId = `docente-${crypto.randomUUID()}`;
    const created = await mutateDb((db) => {
      if (db.teachers.length > 0) return null;
      const teacher = {
        id: teacherId,
        fullName,
        username,
        passwordHash: hashPassword(password),
        role: 'teacher' as const,
        status: 'activo' as const,
        createdAt: new Date().toISOString(),
      };
      db.teachers.push(teacher);
      return teacher;
    });

    if (!created) {
      res.status(403).json({ error: 'Ya existe un docente registrado.' });
      return;
    }

    const token = signAuthToken({
      userId: created.id,
      role: 'teacher',
      displayName: created.fullName,
      username: created.username,
    });

    res.status(201).json({
      token,
      user: {
        id: created.id,
        role: 'teacher',
        displayName: created.fullName,
        username: created.username,
      },
    });
  });

  app.post('/api/auth/teacher-login', (req, res) => {
    const username = String(req.body?.username ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!username || !password) {
      res.status(400).json({ error: 'Debes ingresar usuario y contraseña docente.' });
      return;
    }

    const envCode = process.env.TEACHER_ACCESS_CODE?.trim();
    const envUser = process.env.TEACHER_USERNAME?.trim().toLowerCase();

    if (envCode) {
      if (envUser && !safeEqualString(username, envUser)) {
        res.status(401).json({ error: 'Credenciales docentes incorrectas.' });
        return;
      }
      if (!safeEqualString(password, envCode)) {
        res.status(401).json({ error: 'Credenciales docentes incorrectas.' });
        return;
      }
      const displayName = envUser ? `Docente (${envUser})` : `Docente (${username})`;
      const token = signAuthToken({
        userId: `teacher-env-${username}`,
        role: 'teacher',
        displayName,
        username,
      });
      res.json({
        token,
        user: {
          id: `teacher-env-${username}`,
          role: 'teacher',
          displayName,
          username,
        },
      });
      return;
    }

    const db = getDbSnapshot();
    if (db.teachers.length === 0) {
      res.status(400).json({ error: 'Aún no se ha configurado la cuenta docente inicial.' });
      return;
    }

    const teacher = db.teachers.find((t) => t.username.toLowerCase() === username);
    if (!teacher || !verifyPassword(password, teacher.passwordHash)) {
      res.status(401).json({ error: 'Usuario o contraseña docente incorrectos.' });
      return;
    }

    const token = signAuthToken({
      userId: teacher.id,
      role: 'teacher',
      displayName: teacher.fullName,
      username: teacher.username,
    });

    res.json({
      token,
      user: {
        id: teacher.id,
        role: 'teacher',
        displayName: teacher.fullName,
        username: teacher.username,
      },
    });
  });

  app.post('/api/auth/teacher-reset', async (req, res) => {
    const expectedRecovery = process.env.TEACHER_RECOVERY_CODE?.trim();
    if (!expectedRecovery) {
      res.status(403).json({
        error:
          'El restablecimiento remoto requiere configurar TEACHER_RECOVERY_CODE o TEACHER_ACCESS_CODE en las variables del servidor.',
      });
      return;
    }

    const recoveryCode = String(req.body?.recoveryCode ?? '').trim();
    const username = String(req.body?.username ?? '').trim().toLowerCase();
    const newPassword = String(req.body?.newPassword ?? '');

    if (!recoveryCode || !safeEqualString(recoveryCode, expectedRecovery)) {
      res.status(401).json({ error: 'Código de recuperación docente inválido.' });
      return;
    }
    if (username.length < 3 || newPassword.length < 6) {
      res.status(400).json({
        error: 'Ingresa el usuario docente y una nueva contraseña de al menos 6 caracteres.',
      });
      return;
    }

    const updated = await mutateDb((db) => {
      const idx = db.teachers.findIndex((t) => t.username.toLowerCase() === username);
      if (idx >= 0) {
        db.teachers[idx].passwordHash = hashPassword(newPassword);
        return db.teachers[idx];
      }
      if (db.teachers.length === 1) {
        db.teachers[0].username = username;
        db.teachers[0].passwordHash = hashPassword(newPassword);
        return db.teachers[0];
      }
      const created = {
        id: `docente-${crypto.randomUUID()}`,
        fullName: `Docente (${username})`,
        username,
        passwordHash: hashPassword(newPassword),
        role: 'teacher' as const,
        status: 'activo' as const,
        createdAt: new Date().toISOString(),
      };
      db.teachers.push(created);
      return created;
    });

    const token = signAuthToken({
      userId: updated.id,
      role: 'teacher',
      displayName: updated.fullName,
      username: updated.username,
    });

    res.json({
      token,
      user: {
        id: updated.id,
        role: 'teacher',
        displayName: updated.fullName,
        username: updated.username,
      },
    });
  });

  app.post('/api/auth/student-login', async (req, res) => {
    const mode = req.body?.mode === 'register' ? 'register' : 'login';
    const fullName = String(req.body?.fullName ?? '').trim();
    const grade = String(req.body?.grade ?? '8° (Octavo)').trim();
    const group = String(req.body?.group ?? '1').trim().toUpperCase().slice(0, 8) || '1';
    const rawCode = String(req.body?.studentCode ?? '').trim().toUpperCase();
    const password = String(req.body?.password ?? '');
    const enrolledDate = String(req.body?.enrolledDate ?? '').trim() || new Date().toISOString().slice(0, 10);

    if (password.length < 4) {
      res.status(400).json({ error: 'Ingresa un código o contraseña de acceso de al menos 4 caracteres.' });
      return;
    }

    const dbSnap = getDbSnapshot();

    if (mode === 'login') {
      let student: StudentRecord | undefined;
      if (rawCode) {
        student = dbSnap.students.find((s) => s.studentCode.toUpperCase() === rawCode);
      }
      if (!student && fullName) {
        const normName = fullName.toLowerCase();
        student = dbSnap.students.find(
          (s) =>
            s.fullName.trim().toLowerCase() === normName &&
            s.grade === grade &&
            s.group.toUpperCase() === group
        );
      }

      if (!student) {
        res.status(404).json({
          error: 'No encontramos ese estudiante. Verifica tu código o selecciona "Registrarme por primera vez".',
        });
        return;
      }

      if (student.status !== 'activo') {
        res.status(403).json({
          error: 'Esta cuenta se encuentra desactivada. Solicita activación al docente.',
        });
        return;
      }

      if (!verifyPassword(password, student.passwordHash)) {
        res.status(401).json({ error: 'Contraseña de acceso incorrecta.' });
        return;
      }

      const token = signAuthToken({
        userId: student.id,
        role: 'student',
        displayName: student.fullName,
        username: student.studentCode,
      });

      res.json({
        token,
        student: sanitizeStudentSummary(student),
        progress: sanitizeStudentSummary(student).progress,
        gameSave: student.gameSave,
      });
      return;
    }

    // Registration path
    if (fullName.length < 2) {
      res.status(400).json({ error: 'Escribe tu nombre completo para registrarte.' });
      return;
    }

    const safeGrade = VALID_GRADES.includes(grade) ? grade : '8° (Octavo)';
    const safeGroup = VALID_GROUPS.includes(group) ? group : '1';

    if (rawCode) {
      const codeTaken = dbSnap.students.some((s) => s.studentCode.toUpperCase() === rawCode);
      if (codeTaken) {
        res.status(409).json({
          error: `El código ${rawCode} ya está registrado. Usa "Ya tengo cuenta" para ingresar.`,
        });
        return;
      }
    }

    const dupName = dbSnap.students.find(
      (s) =>
        s.fullName.trim().toLowerCase() === fullName.toLowerCase() &&
        s.grade === safeGrade &&
        s.group.toUpperCase() === safeGroup
    );
    if (dupName) {
      res.status(409).json({
        error: `Ya existe un estudiante llamado "${fullName}" en ${safeGrade} Grupo ${safeGroup}. Ingresa usando "Ya tengo cuenta" con su código ${dupName.studentCode}.`,
      });
      return;
    }

    const newStudent = await mutateDb((db) => {
      const existingCodes = new Set(db.students.map((s) => s.studentCode.toUpperCase()));
      const assignedCode = rawCode || generateStudentCode(safeGrade, safeGroup, existingCodes);
      const id = `est-${crypto.randomUUID()}`;
      const nowIso = new Date().toISOString();
      const record: StudentRecord = {
        id,
        fullName,
        grade: safeGrade,
        group: safeGroup,
        studentCode: assignedCode,
        passwordHash: hashPassword(password),
        role: 'student',
        status: 'activo',
        enrolledDate,
        startedAt: nowIso,
        teacherObservation: '',
        createdAt: nowIso,
        progress: createEmptyExplorerProgress({
          id,
          name: fullName,
          grade: safeGrade,
          group: safeGroup,
          studentCode: assignedCode,
          status: 'activo',
          enrolledDate,
          startedAt: nowIso,
        }),
        gameSave: createEmptyGameSave(),
      };
      db.students.push(record);
      return record;
    });

    const token = signAuthToken({
      userId: newStudent.id,
      role: 'student',
      displayName: newStudent.fullName,
      username: newStudent.studentCode,
    });

    res.status(201).json({
      token,
      student: sanitizeStudentSummary(newStudent),
      progress: sanitizeStudentSummary(newStudent).progress,
      gameSave: newStudent.gameSave,
    });
  });

  // =========================================================================
  // STUDENT PROTECTED ROUTES (Strictly own data only, zero grade/role tampering)
  // =========================================================================

  app.get('/api/student/me', requireAuth, (req: AuthedRequest, res) => {
    if (req.auth?.role !== 'student') {
      res.status(403).json({ error: 'Ruta exclusiva para estudiantes.' });
      return;
    }
    const db = getDbSnapshot();
    const st = db.students.find((s) => s.id === req.auth!.userId);
    if (!st) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    const summary = sanitizeStudentSummary(st);
    res.json({
      student: summary,
      progress: summary.progress,
      gameSave: st.gameSave,
    });
  });

  app.put('/api/student/profile', requireAuth, async (req: AuthedRequest, res) => {
    if (req.auth?.role !== 'student') {
      res.status(403).json({ error: 'Ruta exclusiva para estudiantes.' });
      return;
    }
    const fullName = String(req.body?.fullName ?? '').trim();
    const grade = String(req.body?.grade ?? '').trim();
    const group = String(req.body?.group ?? '').trim().toUpperCase().slice(0, 8);
    if (fullName.length < 2) {
      res.status(400).json({ error: 'Nombre inválido.' });
      return;
    }

    const updated = await mutateDb((db) => {
      const st = db.students.find((s) => s.id === req.auth!.userId);
      if (!st) return null;
      st.fullName = fullName;
      if (VALID_GRADES.includes(grade)) st.grade = grade;
      if (group && VALID_GROUPS.includes(group)) st.group = group;
      return sanitizeStudentSummary(st);
    });

    if (!updated) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    res.json({ progress: updated.progress });
  });

  app.post('/api/student/progress/action', requireAuth, async (req: AuthedRequest, res) => {
    if (req.auth?.role !== 'student') {
      res.status(403).json({ error: 'Ruta exclusiva para estudiantes.' });
      return;
    }
    const actionType = String(req.body?.actionType ?? '');

    const updated = await mutateDb((db) => {
      const st = db.students.find((s) => s.id === req.auth!.userId);
      if (!st) return null;
      const p = st.progress;

      if (actionType === 'practice') {
        const modId = req.body?.moduleId as MechanismId;
        if (VALID_MECHANISMS.includes(modId) && !p.completedPractice.includes(modId)) {
          p.completedPractice.push(modId);
          p.xp += 40;
        }
      } else if (actionType === 'module') {
        const modId = req.body?.moduleId as MechanismId;
        if (VALID_MECHANISMS.includes(modId)) {
          if (!p.completedModules.includes(modId)) {
            p.completedModules.push(modId);
            p.xp += 100;
          }
          const badgeId = `badge-mod-${modId}`;
          if (!p.earnedBadges.includes(badgeId)) p.earnedBadges.push(badgeId);
        }
      } else if (actionType === 'experiment') {
        const experimentId = String(req.body?.experimentId ?? '').slice(0, 64);
        const badgeId = String(req.body?.badgeId ?? '').slice(0, 64);
        if (experimentId && !p.completedExperiments.includes(experimentId)) {
          p.completedExperiments.push(experimentId);
          p.xp += 80;
        }
        if (badgeId && !p.earnedBadges.includes(badgeId)) p.earnedBadges.push(badgeId);
      } else if (actionType === 'challenge') {
        const levelId = Number(req.body?.levelId);
        const xpReward = Math.min(300, Math.max(20, Number(req.body?.xpReward) || 80));
        const medalId = String(req.body?.medalId ?? '').slice(0, 64);
        if (Number.isInteger(levelId) && levelId >= 1 && levelId <= 10) {
          if (!p.completedChallenges.includes(levelId)) {
            p.completedChallenges.push(levelId);
            p.xp += xpReward;
          }
          if (medalId && !p.earnedBadges.includes(medalId)) p.earnedBadges.push(medalId);
        }
      } else if (actionType === 'gameWin') {
        const gameId = String(req.body?.gameId ?? '').slice(0, 64);
        const xpBonus = Math.min(120, Math.max(10, Number(req.body?.xpBonus) || 50));
        if (gameId) {
          if (!p.playedGames.includes(gameId)) p.playedGames.push(gameId);
          p.xp += xpBonus;
          if (p.playedGames.length >= 3 && !p.earnedBadges.includes('badge-juegos-campeon')) {
            p.earnedBadges.push('badge-juegos-campeon');
          }
        }
      }
      return sanitizeStudentSummary(st).progress;
    });

    if (!updated) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    res.json({ progress: updated });
  });

  app.post('/api/student/evaluations', requireAuth, async (req: AuthedRequest, res) => {
    if (req.auth?.role !== 'student') {
      res.status(403).json({ error: 'Ruta exclusiva para estudiantes.' });
      return;
    }

    const name = String(req.body?.name ?? '').trim().slice(0, 140);
    const type = req.body?.type;
    const moduleId = req.body?.moduleId as MechanismId | undefined;
    const totalQuestions = Math.max(1, Math.min(100, Math.floor(Number(req.body?.totalQuestions) || 0)));
    const correctAnswers = Math.max(
      0,
      Math.min(totalQuestions, Math.floor(Number(req.body?.correctAnswers) || 0))
    );
    const questionDetails = Array.isArray(req.body?.questionDetails)
      ? (req.body.questionDetails as QuestionAnswerDetail[]).slice(0, 50)
      : undefined;

    if (!name || !['final', 'modulo', 'reto'].includes(type)) {
      res.status(400).json({ error: 'Datos de evaluación inválidos.' });
      return;
    }

    const percentage = Math.round((correctAnswers / totalQuestions) * 100);
    const gradeScore = calculateAcademicGrade(percentage);
    const incorrectAnswers = totalQuestions - correctAnswers;
    const nowIso = new Date().toISOString();

    const record: EvaluationHistoryRecord = {
      id: `eval-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      type,
      moduleId: moduleId && VALID_MECHANISMS.includes(moduleId) ? moduleId : undefined,
      date: nowIso,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      gradeScore,
      percentage,
      moduleBreakdown: req.body?.moduleBreakdown,
      questionDetails,
    };

    const updatedProgress = await mutateDb((db) => {
      const st = db.students.find((s) => s.id === req.auth!.userId);
      if (!st) return null;
      const p = st.progress;
      p.evaluationHistory.unshift(record);

      if (type === 'final') {
        const isFirst = !p.lastEvaluation;
        const xpEarned = isFirst
          ? Math.max(50, Math.round(percentage * 2))
          : percentage > p.bestEvaluationPercentage
            ? 60
            : 25;
        p.xp += xpEarned;
        p.lastEvaluation = {
          date: nowIso,
          score: correctAnswers,
          total: totalQuestions,
          percentage,
          moduleBreakdown: req.body?.moduleBreakdown,
          questionDetails,
        };
        p.bestEvaluationPercentage = Math.max(p.bestEvaluationPercentage, percentage);
        if (percentage >= 80 && !p.earnedBadges.includes('badge-evaluacion-excelencia')) {
          p.earnedBadges.push('badge-evaluacion-excelencia');
        }
      }
      return sanitizeStudentSummary(st).progress;
    });

    if (!updatedProgress) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    res.status(201).json({ record, progress: updatedProgress });
  });

  app.post('/api/student/game-activities', requireAuth, async (req: AuthedRequest, res) => {
    if (req.auth?.role !== 'student') {
      res.status(403).json({ error: 'Ruta exclusiva para estudiantes.' });
      return;
    }

    const activityKey = String(req.body?.activityKey ?? '').trim().slice(0, 80);
    const name = String(req.body?.name ?? '').trim().slice(0, 140);
    const kind = req.body?.kind;
    const topic = String(req.body?.topic ?? '').trim().slice(0, 80);
    const totalQuestions = Math.max(1, Math.min(50, Math.floor(Number(req.body?.totalQuestions) || 1)));
    const correctAnswers = Math.max(
      0,
      Math.min(totalQuestions, Math.floor(Number(req.body?.correctAnswers) || 0))
    );
    const incorrectAnswers = Math.max(0, Math.floor(Number(req.body?.incorrectAnswers) || 0));
    const xpEarned = Math.max(0, Math.min(400, Math.floor(Number(req.body?.xpEarned) || 0)));
    const badgeIds = Array.isArray(req.body?.badgeIds)
      ? (req.body.badgeIds as string[]).map((b) => String(b).slice(0, 64))
      : [];

    if (!activityKey || !name || !['mision', 'construccion', 'minijuego'].includes(kind)) {
      res.status(400).json({ error: 'Datos de actividad del videojuego inválidos.' });
      return;
    }

    const scorePercent = Math.round((correctAnswers / totalQuestions) * 100);
    const gradeScore = calculateAcademicGrade(scorePercent);

    const record: GameActivityResult = {
      id: `game-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      kind,
      topic,
      date: new Date().toISOString(),
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      scorePercent,
      gradeScore,
      xpEarned,
    };

    const result = await mutateDb((db) => {
      const st = db.students.find((s) => s.id === req.auth!.userId);
      if (!st) return null;

      st.progress.gameActivityResults.unshift(record);
      st.progress.xp += Math.round(xpEarned / 2);

      if (kind === 'mision') {
        const missionKey = activityKey as GameSaveState['completedMissions'][number];
        if (!st.gameSave.completedMissions.includes(missionKey)) {
          st.gameSave.completedMissions.push(missionKey);
        }
      }
      if (kind === 'construccion' && !st.gameSave.completedConstructions.includes(activityKey)) {
        st.gameSave.completedConstructions.push(activityKey);
      }
      if (kind === 'minijuego') {
        const minigameKey = activityKey as GameSaveState['completedMinigames'][number];
        if (!st.gameSave.completedMinigames.includes(minigameKey)) {
          st.gameSave.completedMinigames.push(minigameKey);
        }
      }
      badgeIds.forEach((b) => {
        if (b && !st.gameSave.earnedGameBadges.includes(b)) {
          st.gameSave.earnedGameBadges.push(b);
        }
      });

      const summary = sanitizeStudentSummary(st);
      return { progress: summary.progress, gameSave: st.gameSave };
    });

    if (!result) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    res.status(201).json(result);
  });

  app.put('/api/student/game-save', requireAuth, async (req: AuthedRequest, res) => {
    if (req.auth?.role !== 'student') {
      res.status(403).json({ error: 'Ruta exclusiva para estudiantes.' });
      return;
    }
    const incoming = req.body?.gameSave as Partial<GameSaveState> | undefined;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Estado de juego inválido.' });
      return;
    }

    const updatedSave = await mutateDb((db) => {
      const st = db.students.find((s) => s.id === req.auth!.userId);
      if (!st) return null;
      st.gameSave = {
        ...st.gameSave,
        ...incoming,
        // Preserve arrays cleanly
        completedMissions: Array.isArray(incoming.completedMissions)
          ? incoming.completedMissions
          : st.gameSave.completedMissions,
        completedConstructions: Array.isArray(incoming.completedConstructions)
          ? incoming.completedConstructions
          : st.gameSave.completedConstructions,
        completedMinigames: Array.isArray(incoming.completedMinigames)
          ? incoming.completedMinigames
          : st.gameSave.completedMinigames,
        earnedGameBadges: Array.isArray(incoming.earnedGameBadges)
          ? incoming.earnedGameBadges
          : st.gameSave.earnedGameBadges,
        lastSavedAt: new Date().toISOString(),
      };
      return st.gameSave;
    });

    if (!updatedSave) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    res.json({ gameSave: updatedSave });
  });

  // =========================================================================
  // TEACHER PROTECTED ROUTES (Strictly role === 'teacher')
  // =========================================================================

  app.get('/api/teacher/overview', requireAuth, requireTeacher, (_req: AuthedRequest, res) => {
    const db = getDbSnapshot();
    const students = db.students.map(sanitizeStudentSummary);
    res.json({
      students,
      auditLogs: db.auditLogs,
    });
  });

  app.post('/api/teacher/students', requireAuth, requireTeacher, async (req: AuthedRequest, res) => {
    const fullName = String(req.body?.fullName ?? '').trim();
    const grade = String(req.body?.grade ?? '8° (Octavo)').trim();
    const group = String(req.body?.group ?? '1').trim().toUpperCase().slice(0, 8) || '1';
    const rawCode = String(req.body?.studentCode ?? '').trim().toUpperCase();
    const password = String(req.body?.password ?? '');
    const enrolledDate = String(req.body?.enrolledDate ?? '').trim() || new Date().toISOString().slice(0, 10);

    if (fullName.length < 2 || password.length < 4) {
      res.status(400).json({
        error: 'Se requiere nombre completo y contraseña de acceso (mínimo 4 caracteres).',
      });
      return;
    }

    const dbSnap = getDbSnapshot();
    if (rawCode && dbSnap.students.some((s) => s.studentCode.toUpperCase() === rawCode)) {
      res.status(409).json({ error: `Ya existe un estudiante con el código ${rawCode}.` });
      return;
    }

    const safeGrade = VALID_GRADES.includes(grade) ? grade : '8° (Octavo)';
    const safeGroup = VALID_GROUPS.includes(group) ? group : '1';

    const created = await mutateDb((db) => {
      const codes = new Set(db.students.map((s) => s.studentCode.toUpperCase()));
      const studentCode = rawCode || generateStudentCode(safeGrade, safeGroup, codes);
      const id = `est-${crypto.randomUUID()}`;
      const nowIso = new Date().toISOString();
      const record: StudentRecord = {
        id,
        fullName,
        grade: safeGrade,
        group: safeGroup,
        studentCode,
        passwordHash: hashPassword(password),
        role: 'student',
        status: 'activo',
        enrolledDate,
        startedAt: nowIso,
        teacherObservation: '',
        createdAt: nowIso,
        progress: createEmptyExplorerProgress({
          id,
          name: fullName,
          grade: safeGrade,
          group: safeGroup,
          studentCode,
          status: 'activo',
          enrolledDate,
          startedAt: nowIso,
        }),
        gameSave: createEmptyGameSave(),
      };
      db.students.push(record);
      return sanitizeStudentSummary(record);
    });

    res.status(201).json({ student: created });
  });

  app.put('/api/teacher/students/:id', requireAuth, requireTeacher, async (req: AuthedRequest, res) => {
    const targetId = req.params.id;
    const fullName = req.body?.fullName !== undefined ? String(req.body.fullName).trim() : undefined;
    const grade = req.body?.grade !== undefined ? String(req.body.grade).trim() : undefined;
    const group = req.body?.group !== undefined ? String(req.body.group).trim().toUpperCase().slice(0, 8) : undefined;
    const studentCode =
      req.body?.studentCode !== undefined
        ? String(req.body.studentCode).trim().toUpperCase()
        : undefined;
    const status = req.body?.status as AccountStatus | undefined;
    const teacherObservation =
      req.body?.teacherObservation !== undefined ? String(req.body.teacherObservation) : undefined;
    const newPassword = req.body?.newPassword ? String(req.body.newPassword) : undefined;

    if (studentCode) {
      const conflict = getDbSnapshot().students.some(
        (s) => s.id !== targetId && s.studentCode.toUpperCase() === studentCode
      );
      if (conflict) {
        res.status(409).json({ error: `El código ${studentCode} ya pertenece a otro estudiante.` });
        return;
      }
    }

    const updated = await mutateDb((db) => {
      const st = db.students.find((s) => s.id === targetId);
      if (!st) return null;
      if (fullName && fullName.length >= 2) st.fullName = fullName;
      if (grade && VALID_GRADES.includes(grade)) st.grade = grade;
      if (group && VALID_GROUPS.includes(group)) st.group = group;
      if (studentCode) st.studentCode = studentCode;
      if (status === 'activo' || status === 'inactivo') st.status = status;
      if (teacherObservation !== undefined) st.teacherObservation = teacherObservation;
      if (newPassword && newPassword.length >= 4) {
        st.passwordHash = hashPassword(newPassword);
      }
      return sanitizeStudentSummary(st);
    });

    if (!updated) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    res.json({ student: updated });
  });

  app.delete('/api/teacher/students/:id', requireAuth, requireTeacher, async (req: AuthedRequest, res) => {
    const targetId = req.params.id;
    const deleted = await mutateDb((db) => {
      const idx = db.students.findIndex((s) => s.id === targetId);
      if (idx < 0) return false;
      db.students.splice(idx, 1);
      return true;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Estudiante no encontrado.' });
      return;
    }
    res.json({ ok: true });
  });

  // Audited non-silent evaluation correction (Requirement 3.G)
  app.post(
    '/api/teacher/evaluations/:evalId/correct',
    requireAuth,
    requireTeacher,
    async (req: AuthedRequest, res) => {
      const evalId = req.params.evalId;
      const studentId = String(req.body?.studentId ?? '').trim();
      const newCorrectAnswers = Math.floor(Number(req.body?.newCorrectAnswers));
      const reason = String(req.body?.reason ?? '').trim();

      if (!studentId || Number.isNaN(newCorrectAnswers) || reason.length < 5) {
        res.status(400).json({
          error: 'Debes indicar el nuevo número de respuestas correctas y un motivo administrativo (mínimo 5 caracteres).',
        });
        return;
      }

      const result = await mutateDb((db) => {
        const st = db.students.find((s) => s.id === studentId);
        if (!st) return { error: 'Estudiante no encontrado.', status: 404 as const };
        const ev = st.progress.evaluationHistory.find((e) => e.id === evalId);
        if (!ev) return { error: 'Evaluación no encontrada.', status: 404 as const };

        const clampedCorrect = Math.max(0, Math.min(ev.totalQuestions, newCorrectAnswers));
        const newPercentage = Math.round((clampedCorrect / ev.totalQuestions) * 100);
        const newGrade = calculateAcademicGrade(newPercentage);

        const auditEntry: AdminAuditLog = {
          id: `audit-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          teacherId: req.auth!.userId,
          teacherName: req.auth!.displayName,
          evaluationId: ev.id,
          evaluationName: ev.name,
          studentId: st.id,
          studentName: st.fullName,
          previousGrade: ev.gradeScore,
          newGrade,
          previousPercentage: ev.percentage,
          newPercentage,
          reason,
          createdAt: new Date().toISOString(),
        };

        ev.lastAdminCorrection = {
          teacherName: req.auth!.displayName,
          previousGrade: ev.gradeScore,
          newGrade,
          previousPercentage: ev.percentage,
          newPercentage,
          reason,
          correctedAt: auditEntry.createdAt,
        };
        ev.correctAnswers = clampedCorrect;
        ev.incorrectAnswers = ev.totalQuestions - clampedCorrect;
        ev.percentage = newPercentage;
        ev.gradeScore = newGrade;

        if (ev.type === 'final') {
          st.progress.bestEvaluationPercentage = Math.max(
            ...st.progress.evaluationHistory
              .filter((item) => item.type === 'final')
              .map((item) => item.percentage),
            0
          );
        }

        db.auditLogs.unshift(auditEntry);
        return {
          status: 200 as const,
          student: sanitizeStudentSummary(st),
          auditEntry,
        };
      });

      if ('error' in result) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json({ student: result.student, auditEntry: result.auditEntry });
    }
  );

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint de API no encontrado.' });
  });

  // =========================================================================
  // VITE / STATIC SERVING
  // =========================================================================

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Exploradores CASD server running on http://0.0.0.0:${port}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
