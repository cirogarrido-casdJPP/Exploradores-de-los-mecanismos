import fs from 'fs';
import path from 'path';
import { AccountStatus, AdminAuditLog, ExplorerProgress } from '../src/types/app';
import { GameSaveState } from '../src/types/game';

export interface TeacherAccountRecord {
  id: string;
  fullName: string;
  username: string;
  passwordHash: string;
  role: 'teacher';
  status: 'activo';
  createdAt: string;
}

export interface StudentRecord {
  id: string;
  fullName: string;
  grade: string;
  group: string;
  studentCode: string;
  passwordHash: string;
  role: 'student';
  status: AccountStatus;
  enrolledDate: string;
  startedAt: string;
  teacherObservation: string;
  createdAt: string;
  progress: ExplorerProgress;
  gameSave: GameSaveState;
}

export interface ServerDatabase {
  teachers: TeacherAccountRecord[];
  students: StudentRecord[];
  auditLogs: AdminAuditLog[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'casd_database.json');

export function createEmptyExplorerProgress(student: {
  id: string;
  name: string;
  grade: string;
  group: string;
  studentCode: string;
  status: AccountStatus;
  enrolledDate: string;
  startedAt: string;
}): ExplorerProgress {
  return {
    profile: {
      id: student.id,
      name: student.name,
      grade: student.grade,
      group: student.group,
      studentCode: student.studentCode,
      status: student.status,
      enrolledDate: student.enrolledDate,
      startedAt: student.startedAt,
    },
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

export function createEmptyGameSave(): GameSaveState {
  return {
    character: null,
    location: {
      mapId: 'pueblo',
      x: 24,
      y: 19,
      direction: 'down',
    },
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

function readDbFromDisk(): ServerDatabase {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return { teachers: [], students: [], auditLogs: [] };
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerDatabase>;
    return {
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
      students: Array.isArray(parsed.students) ? parsed.students : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    };
  } catch {
    return { teachers: [], students: [], auditLogs: [] };
  }
}

function writeDbToDisk(db: ServerDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

let cachedDb: ServerDatabase = readDbFromDisk();
let writeChain: Promise<void> = Promise.resolve();

export function getDbSnapshot(): ServerDatabase {
  return cachedDb;
}

export function mutateDb<T>(fn: (db: ServerDatabase) => T): Promise<T> {
  let result!: T;
  const next = writeChain.then(() => {
    result = fn(cachedDb);
    writeDbToDisk(cachedDb);
  });
  writeChain = next.catch(() => {});
  return next.then(() => result);
}
