import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Compass,
  GraduationCap,
  KeyRound,
  Lock,
  ShieldCheck,
  Trophy,
  UserCheck,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { APP_ASSETS } from '../../data/assets';
import {
  authenticateStudent,
  bootstrapTeacherAccount,
  getTeacherAuthStatus,
  loginTeacher,
  resetTeacherPassword,
} from '../../services/platformApi';
import { AuthSession, ExplorerProgress } from '../../types/app';
import { GameSaveState } from '../../types/game';
import { SafeImage } from '../common/SafeImage';

interface WelcomeScreenProps {
  onStudentAuthenticated: (payload: {
    session: AuthSession;
    progress: ExplorerProgress;
    gameSave: GameSaveState;
  }) => void;
  onTeacherAuthenticated: (payload: { session: AuthSession }) => void;
}

const GRADES = ['8° (Octavo)'];

const GROUPS = ['1', '2', '3', '4', '5', '6', '7'];

function getTodayLocalDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function WelcomeScreen({
  onStudentAuthenticated,
  onTeacherAuthenticated,
}: WelcomeScreenProps) {
  const [portalRole, setPortalRole] = useState<'student' | 'teacher'>('student');

  // Student Auth State
  const [studentMode, setStudentMode] = useState<'register' | 'login'>('register');
  const [studentName, setStudentName] = useState('');
  const [studentGrade, setStudentGrade] = useState('8° (Octavo)');
  const [studentGroup, setStudentGroup] = useState('1');
  const [studentCode, setStudentCode] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [enrolledDate, setEnrolledDate] = useState(getTodayLocalDate());
  const [studentError, setStudentError] = useState('');
  const [studentLoading, setStudentLoading] = useState(false);

  // Teacher Auth State
  const [teacherStatus, setTeacherStatus] = useState<{
    configured: boolean;
    envManaged: boolean;
    recoveryEnabled: boolean;
    backend: 'express' | 'supabase';
  } | null>(null);
  const [teacherFullName, setTeacherFullName] = useState('');
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherError, setTeacherError] = useState('');
  const [teacherLoading, setTeacherLoading] = useState(false);
  const [showStudentForgot, setShowStudentForgot] = useState(false);
  const [showTeacherForgot, setShowTeacherForgot] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newTeacherPassword, setNewTeacherPassword] = useState('');

  useEffect(() => {
    let active = true;
    getTeacherAuthStatus()
      .then((res) => {
        if (active) setTeacherStatus(res);
      })
      .catch(() => {
        if (active) {
          setTeacherStatus({
            configured: true,
            envManaged: false,
            recoveryEnabled: false,
            backend: 'express',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [portalRole]);

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError('');

    if (studentMode === 'register' && studentName.trim().length < 2) {
      setStudentError('Por favor escribe tu nombre completo para registrarte.');
      return;
    }
    if (studentMode === 'login' && !studentCode.trim() && studentName.trim().length < 2) {
      setStudentError('Ingresa tu código de estudiante o tu nombre completo junto con tu grado y grupo.');
      return;
    }
    if (studentPassword.length < 4) {
      setStudentError('Ingresa tu código o contraseña de acceso (mínimo 4 caracteres).');
      return;
    }

    setStudentLoading(true);
    try {
      const result = await authenticateStudent({
        mode: studentMode,
        fullName: studentName.trim(),
        grade: studentGrade,
        group: studentGroup,
        studentCode: studentCode.trim().toUpperCase(),
        password: studentPassword,
        enrolledDate: enrolledDate || getTodayLocalDate(),
      });
      onStudentAuthenticated(result);
    } catch (err) {
      setStudentError(err instanceof Error ? err.message : 'No fue posible iniciar sesión.');
    } finally {
      setStudentLoading(false);
    }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherError('');

    const needsBootstrap = teacherStatus && !teacherStatus.configured;
    if (needsBootstrap && teacherFullName.trim().length < 3) {
      setTeacherError('Ingresa el nombre completo del docente (mínimo 3 caracteres).');
      return;
    }
    if (teacherUsername.trim().length < 3) {
      setTeacherError('Ingresa un usuario docente válido (mínimo 3 caracteres).');
      return;
    }
    const isResetMode = Boolean(showTeacherForgot && teacherStatus?.recoveryEnabled);
    if (!isResetMode && teacherPassword.length < (needsBootstrap ? 6 : 4)) {
      setTeacherError(
        needsBootstrap
          ? 'La contraseña inicial del docente debe tener al menos 6 caracteres.'
          : 'Ingresa la contraseña docente.'
      );
      return;
    }

    setTeacherLoading(true);
    try {
      if (showTeacherForgot && teacherStatus?.recoveryEnabled) {
        if (newTeacherPassword.length < 6) {
          setTeacherError('La nueva contraseña docente debe tener al menos 6 caracteres.');
          setTeacherLoading(false);
          return;
        }
        const res = await resetTeacherPassword({
          username: teacherUsername.trim(),
          recoveryCode: recoveryCode.trim(),
          newPassword: newTeacherPassword,
        });
        onTeacherAuthenticated(res);
      } else if (needsBootstrap) {
        const res = await bootstrapTeacherAccount({
          fullName: teacherFullName.trim(),
          username: teacherUsername.trim(),
          password: teacherPassword,
        });
        onTeacherAuthenticated(res);
      } else {
        const res = await loginTeacher({
          username: teacherUsername.trim(),
          password: teacherPassword,
        });
        onTeacherAuthenticated(res);
      }
    } catch (err) {
      setTeacherError(err instanceof Error ? err.message : 'Credenciales docentes incorrectas.');
    } finally {
      setTeacherLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex flex-col justify-between">
      {/* Official CASD Green Top Ribbon */}
      <div className="bg-[#0B6E3D] text-white py-2.5 px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
          <span className="font-semibold text-[#FDFCE6]">
            Institución Educativa CASD José Prudencio Padilla · Barrancabermeja
          </span>
          <span className="text-emerald-100">Área de Tecnología e Informática</span>
        </div>
      </div>

      {/* Main Access Portal */}
      <main className="flex-1 flex items-center py-8 sm:py-10 px-4 sm:px-6">
        <div className="max-w-6xl w-full mx-auto space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: CASD Identity + Role Selector + Authentication Card */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center gap-4 mb-5 bg-[#FDFCE6] border border-[#0B6E3D]/20 rounded-2xl p-3.5">
                  <SafeImage
                    src={APP_ASSETS.casdEmblem}
                    alt="Escudo oficial Institución Educativa CASD José Prudencio Padilla"
                    fallbackTitle="CASD"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#0B6E3D] tracking-wide">
                      Colegio CASD José Prudencio Padilla
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      Área de Tecnología e Informática
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Barrancabermeja, Santander
                    </p>
                  </div>
                </div>

                <h1
                  className="text-3xl sm:text-4xl font-extrabold text-[#074D2A] leading-[1.12] tracking-tight mb-2.5"
                  style={{ textWrap: 'balance' }}
                >
                  EXPLORADORES DE LOS MECANISMOS
                </h1>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
                  Selecciona tu tipo de acceso para ingresar a la plataforma educativa y al videojuego
                  Mechanic Valley.
                </p>

                {/* Two Clearly Differentiated Access Portals */}
                <div className="grid grid-cols-2 gap-3 mb-5" role="tablist" aria-label="Tipo de usuario">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={portalRole === 'student'}
                    onClick={() => {
                      setPortalRole('student');
                      setTeacherError('');
                    }}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                      portalRole === 'student'
                        ? 'bg-emerald-50/90 border-[#0B6E3D] text-[#074D2A]'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        portalRole === 'student'
                          ? 'bg-[#0B6E3D] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-extrabold block leading-snug">
                        Ingresar como estudiante
                      </span>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        Módulos, retos y juego
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={portalRole === 'teacher'}
                    onClick={() => {
                      setPortalRole('teacher');
                      setStudentError('');
                    }}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                      portalRole === 'teacher'
                        ? 'bg-[#FDFCE6] border-[#D97706] text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        portalRole === 'teacher'
                          ? 'bg-[#D97706] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-extrabold block leading-snug">
                        Ingresar como docente
                      </span>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        Gestión y seguimiento
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* STUDENT PORTAL FORM */}
              {portalRole === 'student' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setStudentMode('register');
                        setStudentError('');
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        studentMode === 'register'
                          ? 'bg-white text-[#0B6E3D] shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Primera vez (Registrarme)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStudentMode('login');
                        setStudentError('');
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        studentMode === 'login'
                          ? 'bg-white text-[#0B6E3D] shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Ya tengo cuenta
                    </button>
                  </div>

                  <form onSubmit={handleStudentSubmit} className="space-y-3.5">
                    {studentMode === 'login' && (
                      <div>
                        <label htmlFor="student-code" className="block text-xs font-bold text-slate-700 mb-1">
                          Código de estudiante (opcional si usas tu nombre y grupo)
                        </label>
                        <input
                          id="student-code"
                          type="text"
                          value={studentCode}
                          onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                          placeholder="Ej. CASD-81-104"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E3D]"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="student-name" className="block text-xs font-bold text-slate-700 mb-1">
                        Nombre completo {studentMode === 'login' && studentCode.trim() ? '(opcional con código)' : ''}
                      </label>
                      <input
                        id="student-name"
                        type="text"
                        value={studentName}
                        onChange={(e) => {
                          setStudentName(e.target.value);
                          if (studentError) setStudentError('');
                        }}
                        placeholder="Ej. Sofía Martínez Pérez"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E3D]"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="student-grade" className="block text-xs font-bold text-slate-700 mb-1">
                          Grado
                        </label>
                        <select
                          id="student-grade"
                          value={studentGrade}
                          onChange={(e) => setStudentGrade(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D] cursor-pointer"
                        >
                          {GRADES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="student-group" className="block text-xs font-bold text-slate-700 mb-1">
                          Grupo
                        </label>
                        <select
                          id="student-group"
                          value={studentGroup}
                          onChange={(e) => setStudentGroup(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D] cursor-pointer"
                        >
                          {GROUPS.map((grp) => (
                            <option key={grp} value={grp}>
                              Grupo {grp}
                            </option>
                          ))}
                        </select>
                      </div>

                      {studentMode === 'register' && (
                        <div className="col-span-2 sm:col-span-1">
                          <label htmlFor="student-date" className="block text-xs font-bold text-slate-700 mb-1">
                            Fecha de ingreso
                          </label>
                          <input
                            id="student-date"
                            type="date"
                            value={enrolledDate}
                            onChange={(e) => setEnrolledDate(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {studentMode === 'register' && (
                        <div>
                          <label htmlFor="reg-student-code" className="block text-xs font-bold text-slate-700 mb-1">
                            Código personal (opcional)
                          </label>
                          <input
                            id="reg-student-code"
                            type="text"
                            value={studentCode}
                            onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                            placeholder="Se asigna automático"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E3D]"
                          />
                        </div>
                      )}
                      <div className={studentMode === 'login' ? 'sm:col-span-2' : ''}>
                        <label htmlFor="student-pass" className="block text-xs font-bold text-slate-700 mb-1">
                          Contraseña o clave de acceso
                        </label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="student-pass"
                            type="password"
                            value={studentPassword}
                            onChange={(e) => {
                              setStudentPassword(e.target.value);
                              if (studentError) setStudentError('');
                            }}
                            placeholder="Mínimo 4 caracteres"
                            autoComplete={studentMode === 'register' ? 'new-password' : 'current-password'}
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E3D]"
                          />
                        </div>
                      </div>
                    </div>

                    {studentError && (
                      <p className="text-xs font-semibold text-[#DC2626] bg-red-50 border border-red-200 rounded-xl px-3 py-2" role="alert">
                        {studentError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={studentLoading}
                      className="w-full py-3.5 px-6 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] disabled:opacity-60 text-white font-display font-bold text-sm sm:text-base tracking-wide shadow-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <span>
                        {studentLoading
                          ? 'Verificando acceso...'
                          : studentMode === 'register'
                            ? 'REGISTRARME Y COMENZAR'
                            : 'INGRESAR A MI PANEL ESTUDIANTIL'}
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    {studentMode === 'login' && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setShowStudentForgot((v) => !v)}
                          className="text-xs font-semibold text-[#0B6E3D] hover:underline cursor-pointer"
                        >
                          ¿Olvidaste tu contraseña de estudiante?
                        </button>
                        {showStudentForgot && (
                          <p className="mt-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
                            Por seguridad académica, solicita a tu docente de Tecnología e Informática
                            que restablezca tu clave desde <strong>Panel Docente → Estudiantes → Editar</strong>.
                          </p>
                        )}
                      </div>
                    )}
                  </form>
                </div>
              ) : (
                /* TEACHER EXCLUSIVE PORTAL FORM */
                <div className="space-y-4">
                  <div className="bg-[#FDFCE6] border border-[#D97706]/35 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
                    <div className="flex items-center gap-1.5 font-extrabold text-[#92400E]">
                      <Lock className="w-4 h-4" />
                      <span>
                        {teacherStatus && !teacherStatus.configured
                          ? 'Configuración Inicial de Cuenta Docente'
                          : 'Acceso Exclusivo para Docentes'}
                      </span>
                    </div>
                    <p className="leading-relaxed">
                      {teacherStatus && !teacherStatus.configured
                        ? 'Aún no existe una cuenta docente registrada. Crea aquí el usuario y contraseña del profesor administrador (este paso solo ocurre una vez).'
                        : 'Ingresa con tu usuario y contraseña docente para administrar estudiantes, evaluar resultados de Mechanic Valley y generar informes.'}
                    </p>
                  </div>

                  <form onSubmit={handleTeacherSubmit} className="space-y-3.5">
                    {teacherStatus && !teacherStatus.configured && (
                      <div>
                        <label htmlFor="teacher-fullname" className="block text-xs font-bold text-slate-700 mb-1">
                          Nombre completo del docente
                        </label>
                        <input
                          id="teacher-fullname"
                          type="text"
                          value={teacherFullName}
                          onChange={(e) => setTeacherFullName(e.target.value)}
                          placeholder="Ej. Prof. Carlos Mendoza"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="teacher-user" className="block text-xs font-bold text-slate-700 mb-1">
                        Usuario docente
                      </label>
                      <input
                        id="teacher-user"
                        type="text"
                        value={teacherUsername}
                        onChange={(e) => {
                          setTeacherUsername(e.target.value);
                          if (teacherError) setTeacherError('');
                        }}
                        placeholder="Ej. docente.tecnologia"
                        autoComplete="username"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D97706]"
                      />
                    </div>

                    {!(showTeacherForgot && teacherStatus?.recoveryEnabled) && (
                      <div>
                        <label htmlFor="teacher-pass" className="block text-xs font-bold text-slate-700 mb-1">
                          Contraseña docente
                        </label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="teacher-pass"
                            type="password"
                            value={teacherPassword}
                            onChange={(e) => {
                              setTeacherPassword(e.target.value);
                              if (teacherError) setTeacherError('');
                            }}
                            placeholder={
                              teacherStatus && !teacherStatus.configured
                                ? 'Crea una contraseña segura (mínimo 6 caracteres)'
                                : 'Ingresa tu contraseña docente'
                            }
                            autoComplete={
                              teacherStatus && !teacherStatus.configured
                                ? 'new-password'
                                : 'current-password'
                            }
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D97706]"
                          />
                        </div>
                      </div>
                    )}

                    {teacherError && (
                      <p className="text-xs font-semibold text-[#DC2626] bg-red-50 border border-red-200 rounded-xl px-3 py-2" role="alert">
                        {teacherError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={teacherLoading}
                      className="w-full py-3.5 px-6 rounded-xl bg-[#D97706] hover:bg-[#B45309] disabled:opacity-60 text-white font-display font-bold text-sm sm:text-base tracking-wide shadow-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <span>
                        {teacherLoading
                          ? 'Validando credenciales...'
                          : showTeacherForgot && teacherStatus?.recoveryEnabled
                            ? 'RESTABLECER CONTRASEÑA E INGRESAR'
                            : teacherStatus && !teacherStatus.configured
                              ? 'CREAR CUENTA DOCENTE E INGRESAR'
                              : 'INGRESAR AL PANEL DOCENTE'}
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    {teacherStatus?.configured && (
                      <div className="pt-1 space-y-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowTeacherForgot((v) => !v);
                            setTeacherError('');
                          }}
                          className="text-xs font-semibold text-[#92400E] hover:underline cursor-pointer"
                        >
                          {showTeacherForgot
                            ? 'Volver al inicio de sesión docente'
                            : '¿Olvidaste tu contraseña docente?'}
                        </button>

                        {showTeacherForgot &&
                          (teacherStatus.recoveryEnabled ? (
                            <div className="bg-[#FDFCE6] border border-[#D97706]/35 rounded-xl p-3.5 space-y-2.5">
                              <p className="text-xs text-slate-700">
                                Ingresa tu código de recuperación del servidor (<code>TEACHER_RECOVERY_CODE</code>) y define tu nueva contraseña:
                              </p>
                              <input
                                type="password"
                                value={recoveryCode}
                                onChange={(e) => setRecoveryCode(e.target.value)}
                                placeholder="Código de recuperación del servidor"
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                              />
                              <input
                                type="password"
                                value={newTeacherPassword}
                                onChange={(e) => setNewTeacherPassword(e.target.value)}
                                placeholder="Nueva contraseña (mínimo 6 caracteres)"
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                              />
                            </div>
                          ) : (
                            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
                              Por seguridad, la contraseña docente no puede restablecerse sin validación.
                              Configura <code>TEACHER_ACCESS_CODE</code> o <code>TEACHER_RECOVERY_CODE</code> en
                              las variables de entorno (Secrets) del proyecto para recuperar el acceso.
                            </p>
                          ))}
                      </div>
                    )}
                  </form>
                </div>
              )}
            </div>

            {/* Right Column: Hero Illustration */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex-1 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                <SafeImage
                  src={APP_ASSETS.heroWorkshop}
                  alt="Ilustración educativa de máquinas y mecanismos: engranajes, polea, palanca, plano inclinado y tornillo"
                  fallbackTitle="Taller de Mecanismos CASD"
                  className="w-full h-full object-cover min-h-[260px]"
                />
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <span>Las Máquinas y los Mecanismos</span>
                <span aria-hidden="true">·</span>
                <span>Mechanic Valley 2D</span>
                <span aria-hidden="true">·</span>
                <span>Seguimiento académico seguro</span>
              </div>
            </div>
          </div>

          {/* 3-Column Feature Summary Strip below Hero */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#0B6E3D] flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Entorno Estudiantil Personal</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  8 módulos guiados, laboratorio virtual, retos, Mechanic Valley 2D y tus propios resultados.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#FDFCE6] border border-[#0B6E3D]/15 text-[#0B6E3D] flex items-center justify-center shrink-0">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Panel Docente Exclusivo</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Control de estudiantes, seguimiento académico, resultados del videojuego e informes imprimibles.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Base de Datos Compartida</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  El avance en evaluaciones, misiones y talleres se guarda automáticamente por cuenta.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
