import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Eye,
  FileDown,
  FileText,
  Gamepad2,
  GraduationCap,
  History,
  LogOut,
  Menu,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { APP_ASSETS } from '../../data/assets';
import { CHALLENGE_LEVELS } from '../../data/challengesData';
import { EVALUATION_BANK } from '../../data/evaluationBank';
import { MODULES_DATA } from '../../data/modulesData';
import { GAME_BADGES, MISSIONS_DATA } from '../../game/missionsData';
import {
  fetchTeacherOverview,
  teacherCorrectEvaluation,
  teacherCreateStudent,
  teacherDeleteStudent,
  teacherUpdateStudent,
} from '../../services/platformApi';
import {
  AccountStatus,
  AdminAuditLog,
  AuthSession,
  EvaluationHistoryRecord,
  TeacherStudentSummary,
} from '../../types/app';

interface TeacherDashboardViewProps {
  session: AuthSession;
  onLogout: () => void;
}

type TeacherNavId =
  | 'dashboard'
  | 'estudiantes'
  | 'seguimiento'
  | 'evaluaciones'
  | 'videojuego'
  | 'informes'
  | 'admin-evaluaciones';

type ReportScope = 'individual' | 'grupo' | 'grado' | 'general';

const GRADES = ['8° (Octavo)'];

const GROUPS = ['1', '2', '3', '4', '5', '6', '7'];

function calcCompletionPercent(st: TeacherStudentSummary): number {
  const p = st.progress;
  return Math.min(
    100,
    Math.round(
      (p.completedModules.length / 8) * 50 +
        (p.completedExperiments.length / 4) * 20 +
        (p.completedChallenges.length / 4) * 20 +
        (p.bestEvaluationPercentage >= 60 ? 10 : 0)
    )
  );
}

function calcAvgEvalPct(st: TeacherStudentSummary): number | null {
  const hist = st.progress.evaluationHistory;
  if (!hist || hist.length === 0) return null;
  const sum = hist.reduce((acc, r) => acc + r.percentage, 0);
  return Math.round(sum / hist.length);
}

function calcAvgGrade(st: TeacherStudentSummary): number | null {
  const hist = st.progress.evaluationHistory;
  if (!hist || hist.length === 0) return null;
  const sum = hist.reduce((acc, r) => acc + r.gradeScore, 0);
  return Number((sum / hist.length).toFixed(1));
}

function formatDateTimeEs(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function TeacherDashboardView({ session, onLogout }: TeacherDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<TeacherNavId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [students, setStudents] = useState<TeacherStudentSummary[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  // Shared filters
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('todos');
  const [groupFilter, setGroupFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | AccountStatus>('todos');

  // Modals / Drawers
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createGrade, setCreateGrade] = useState('8° (Octavo)');
  const [createGroup, setCreateGroup] = useState('1');
  const [createCode, setCreateCode] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createError, setCreateError] = useState('');
  const [savingAction, setSavingAction] = useState(false);

  const [editingStudent, setEditingStudent] = useState<TeacherStudentSummary | null>(null);
  const [editName, setEditName] = useState('');
  const [editGrade, setEditGrade] = useState('8° (Octavo)');
  const [editGroup, setEditGroup] = useState('1');
  const [editCode, setEditCode] = useState('');
  const [editStatus, setEditStatus] = useState<AccountStatus>('activo');
  const [editObservation, setEditObservation] = useState('');
  const [editNewPassword, setEditNewPassword] = useState('');

  const [historyStudent, setHistoryStudent] = useState<TeacherStudentSummary | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeacherStudentSummary | null>(null);

  const [evalDetailModal, setEvalDetailModal] = useState<{
    student: TeacherStudentSummary;
    record: EvaluationHistoryRecord;
  } | null>(null);

  // Section F: Reports
  const [reportScope, setReportScope] = useState<ReportScope>('individual');
  const [reportStudentId, setReportStudentId] = useState<string>('');
  const [reportGrade, setReportGrade] = useState<string>('8° (Octavo)');
  const [reportGroup, setReportGroup] = useState<string>('1');
  const [reportObsDraft, setReportObsDraft] = useState('');
  const [showReportPreview, setShowReportPreview] = useState(true);

  // Section G: Admin Evaluations
  const [evalAdminSubTab, setEvalAdminSubTab] = useState<'banco' | 'errores' | 'correcciones'>('banco');
  const [bankFilter, setBankFilter] = useState<'final' | 'modulos' | 'retos'>('final');
  const [correctionTarget, setCorrectionTarget] = useState<{
    student: TeacherStudentSummary;
    record: EvaluationHistoryRecord;
  } | null>(null);
  const [newCorrectCount, setNewCorrectCount] = useState(0);
  const [correctionReason, setCorrectionReason] = useState('');
  const [correctionError, setCorrectionError] = useState('');

  const showToast = (msg: string) => {
    setBannerMsg(msg);
    window.setTimeout(() => setBannerMsg(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchTeacherOverview();
      setStudents(data.students);
      setAuditLogs(data.auditLogs);
      if (data.students.length > 0 && !reportStudentId) {
        setReportStudentId(data.students[0].id);
        setReportObsDraft(data.students[0].teacherObservation ?? '');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No fue posible cargar los datos del panel.');
    } finally {
      setLoading(false);
    }
  }, [reportStudentId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Filtered students list shared across views
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      if (gradeFilter !== 'todos' && st.grade !== gradeFilter) return false;
      if (groupFilter !== 'todos' && st.group.toUpperCase() !== groupFilter) return false;
      if (statusFilter !== 'todos' && st.status !== statusFilter) return false;
      if (
        q &&
        !st.fullName.toLowerCase().includes(q) &&
        !st.studentCode.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, searchQuery, gradeFilter, groupFilter, statusFilter]);

  // Global Dashboard KPIs (Section A)
  const dashboardStats = useMemo(() => {
    const totalStudents = students.length;
    const allEvaluations = students.flatMap((s) => s.progress.evaluationHistory);
    const totalEvaluations = allEvaluations.length;
    const avgGeneralPct =
      totalEvaluations > 0
        ? Math.round(allEvaluations.reduce((a, e) => a + e.percentage, 0) / totalEvaluations)
        : 0;
    const avgGeneralGrade =
      totalEvaluations > 0
        ? Number((allEvaluations.reduce((a, e) => a + e.gradeScore, 0) / totalEvaluations).toFixed(1))
        : 0;
    const passedCount = allEvaluations.filter((e) => e.percentage >= 60).length;
    const approvalRate = totalEvaluations > 0 ? Math.round((passedCount / totalEvaluations) * 100) : 0;

    const strugglingStudents = students.filter((s) => {
      const avg = calcAvgEvalPct(s);
      return avg !== null && avg < 60;
    });

    const avgGameMissions =
      totalStudents > 0
        ? Number(
            (
              students.reduce((acc, s) => acc + s.gameMissionsCompleted.length, 0) / totalStudents
            ).toFixed(1)
          )
        : 0;

    const byGroup = GROUPS.map((grp) => {
      const groupList = students.filter((s) => s.group === grp);
      const evals = groupList.flatMap((s) => s.progress.evaluationHistory);
      const avg =
        evals.length > 0 ? Math.round(evals.reduce((a, e) => a + e.percentage, 0) / evals.length) : 0;
      return {
        group: grp,
        label: `8° · Grupo ${grp}`,
        count: groupList.length,
        avgPct: avg,
      };
    });

    return {
      totalStudents,
      totalEvaluations,
      avgGeneralPct,
      avgGeneralGrade,
      approvalRate,
      strugglingStudents,
      avgGameMissions,
      byGroup,
    };
  }, [students]);

  // Flattened cross-student evaluations (Section D & G)
  const flattenedEvaluations = useMemo(() => {
    const rows: { student: TeacherStudentSummary; record: EvaluationHistoryRecord }[] = [];
    filteredStudents.forEach((st) => {
      st.progress.evaluationHistory.forEach((rec) => {
        rows.push({ student: st, record: rec });
      });
    });
    rows.sort((a, b) => new Date(b.record.date).getTime() - new Date(a.record.date).getTime());
    return rows;
  }, [filteredStudents]);

  // Hardest questions aggregation (Section G)
  const hardestQuestions = useMemo(() => {
    const map = new Map<
      string,
      { questionId: string; prompt: string; topic: string; attempts: number; errors: number }
    >();
    students.forEach((st) => {
      st.progress.evaluationHistory.forEach((ev) => {
        (ev.questionDetails ?? []).forEach((qd) => {
          const prev = map.get(qd.questionId) ?? {
            questionId: qd.questionId,
            prompt: qd.prompt,
            topic: qd.topic,
            attempts: 0,
            errors: 0,
          };
          prev.attempts += 1;
          if (!qd.isCorrect) prev.errors += 1;
          map.set(qd.questionId, prev);
        });
      });
    });
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        errorPct: item.attempts > 0 ? Math.round((item.errors / item.attempts) * 100) : 0,
      }))
      .sort((a, b) => b.errorPct - a.errorPct || b.errors - a.errors);
  }, [students]);

  // Handlers
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    if (createName.trim().length < 2) {
      setCreateError('Ingresa el nombre completo del estudiante.');
      return;
    }
    if (createPassword.length < 4) {
      setCreateError('La contraseña de acceso debe tener al menos 4 caracteres.');
      return;
    }
    setSavingAction(true);
    try {
      const created = await teacherCreateStudent({
        fullName: createName.trim(),
        grade: createGrade,
        group: createGroup,
        studentCode: createCode.trim() || undefined,
        password: createPassword,
        enrolledDate: new Date().toISOString().slice(0, 10),
      });
      setStudents((prev) => [...prev, created].sort((a, b) => a.fullName.localeCompare(b.fullName)));
      setShowCreateModal(false);
      setCreateName('');
      setCreateCode('');
      setCreatePassword('');
      showToast(`Estudiante registrado (${created.fullName} · Código ${created.studentCode}).`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'No fue posible registrar al estudiante.');
    } finally {
      setSavingAction(false);
    }
  };

  const openEditModal = (st: TeacherStudentSummary) => {
    setEditingStudent(st);
    setEditName(st.fullName);
    setEditGrade(st.grade);
    setEditGroup(st.group);
    setEditCode(st.studentCode);
    setEditStatus(st.status);
    setEditObservation(st.teacherObservation ?? '');
    setEditNewPassword('');
  };

  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSavingAction(true);
    try {
      const updated = await teacherUpdateStudent(editingStudent.id, {
        fullName: editName.trim(),
        grade: editGrade,
        group: editGroup,
        studentCode: editCode.trim(),
        status: editStatus,
        teacherObservation: editObservation,
        newPassword: editNewPassword.trim() || undefined,
      });
      setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setEditingStudent(null);
      showToast(`Perfil actualizado: ${updated.fullName}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al actualizar estudiante.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleStatus = async (st: TeacherStudentSummary) => {
    const nextStatus: AccountStatus = st.status === 'activo' ? 'inactivo' : 'activo';
    try {
      const updated = await teacherUpdateStudent(st.id, { status: nextStatus });
      setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showToast(
        `${updated.fullName} ahora está ${nextStatus === 'activo' ? 'ACTIVO' : 'INACTIVO'}.`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo cambiar el estado.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSavingAction(true);
    try {
      await teacherDeleteStudent(deleteTarget.id);
      setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      if (historyStudent?.id === deleteTarget.id) setHistoryStudent(null);
      setDeleteTarget(null);
      showToast('Estudiante eliminado correctamente.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al eliminar estudiante.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleSaveReportObservation = async () => {
    if (!reportStudentId) return;
    setSavingAction(true);
    try {
      const updated = await teacherUpdateStudent(reportStudentId, {
        teacherObservation: reportObsDraft.trim(),
      });
      setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showToast(`Observación guardada en el perfil de ${updated.fullName}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo guardar la observación.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleApplyGradeCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionTarget) return;
    setCorrectionError('');
    if (correctionReason.trim().length < 5) {
      setCorrectionError('Escribe el motivo pedagógico de la corrección (mínimo 5 caracteres).');
      return;
    }
    setSavingAction(true);
    try {
      const res = await teacherCorrectEvaluation({
        evaluationId: correctionTarget.record.id,
        studentId: correctionTarget.student.id,
        newCorrectAnswers: newCorrectCount,
        reason: correctionReason.trim(),
      });
      setStudents((prev) => prev.map((s) => (s.id === res.student.id ? res.student : s)));
      setAuditLogs((prev) => [res.auditEntry, ...prev]);
      setCorrectionTarget(null);
      setCorrectionReason('');
      showToast('Calificación actualizada con registro en auditoría.');
    } catch (err) {
      setCorrectionError(
        err instanceof Error ? err.message : 'No fue posible registrar la corrección.'
      );
    } finally {
      setSavingAction(false);
    }
  };

  const selectedReportStudent = useMemo(
    () => students.find((s) => s.id === reportStudentId) ?? students[0] ?? null,
    [students, reportStudentId]
  );

  const reportStudentsList = useMemo(() => {
    if (reportScope === 'individual') {
      return selectedReportStudent ? [selectedReportStudent] : [];
    }
    if (reportScope === 'grupo') {
      return students.filter((s) => s.grade === reportGrade && s.group === reportGroup);
    }
    if (reportScope === 'grado') {
      return students.filter((s) => s.grade === reportGrade);
    }
    return students;
  }, [reportScope, selectedReportStudent, students, reportGrade, reportGroup]);

  const navItems: { id: TeacherNavId; label: string; icon: typeof BarChart3 }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'estudiantes', label: 'Estudiantes', icon: Users },
    { id: 'seguimiento', label: 'Seguimiento Académico', icon: TrendingUp },
    { id: 'evaluaciones', label: 'Resultados Evaluaciones', icon: ClipboardCheck },
    { id: 'videojuego', label: 'Mechanic Valley', icon: Gamepad2 },
    { id: 'informes', label: 'Informes Académicos', icon: FileText },
    { id: 'admin-evaluaciones', label: 'Admin. Evaluaciones', icon: Settings2 },
  ];

  const todayFormatted = new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex flex-col lg:flex-row">
      {/* LEFT FIXED ADMIN SIDEBAR (Desktop) */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 bg-[#074D2A] text-white min-h-screen sticky top-0">
        <div className="p-5 border-b border-white/15 flex items-center gap-3">
          <img
            src={APP_ASSETS.casdEmblem}
            alt="Escudo CASD"
            className="w-11 h-11 object-contain bg-white rounded-xl p-1 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#FDE047] uppercase tracking-wider truncate">
              Portal Docente
            </p>
            <p className="text-sm font-extrabold text-[#FDFCE6] leading-tight">
              Exploradores CASD
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Navegación docente">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#FDFCE6] text-[#074D2A]'
                    : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/15 space-y-3 text-xs">
          <div className="bg-white/10 rounded-xl p-3">
            <p className="text-[11px] text-emerald-200">Sesión activa</p>
            <p className="font-bold text-white truncate">{session.displayName}</p>
            <p className="text-[11px] text-emerald-100 font-mono">
              {session.backend === 'supabase' ? 'Supabase + RLS' : 'Servidor CASD'}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-red-600/90 text-white font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER SIDEBAR */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#074D2A] text-white flex flex-col justify-between p-4 z-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/15">
                <div className="flex items-center gap-2.5">
                  <img
                    src={APP_ASSETS.casdEmblem}
                    alt="CASD"
                    className="w-9 h-9 object-contain bg-white rounded-lg p-1"
                  />
                  <span className="font-extrabold text-sm text-[#FDFCE6]">Panel Docente CASD</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-white hover:bg-white/10 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                        active ? 'bg-[#FDFCE6] text-[#074D2A]' : 'text-emerald-100 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          </aside>
        </div>
      )}

      {/* MAIN TEACHER WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Abrir menú docente"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#0B6E3D] font-bold">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Colegio CASD José Prudencio Padilla · Tecnología e Informática
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {navItems.find((n) => n.id === activeTab)?.label ?? 'Panel Docente'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadData()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Actualizar datos</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Salir</span>
            </button>
          </div>
        </header>

        {/* Feedback Toast */}
        {bannerMsg && (
          <div className="no-print mx-4 sm:mx-6 mt-4 bg-emerald-50 border border-[#0B6E3D]/30 text-[#074D2A] rounded-xl px-4 py-2.5 text-xs font-bold flex items-center justify-between">
            <span>{bannerMsg}</span>
            <button type="button" onClick={() => setBannerMsg(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="no-print mx-4 sm:mx-6 mt-4 bg-red-50 border border-red-200 text-[#DC2626] rounded-xl px-4 py-3 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {/* Shared Filter Bar for Student-Focused Tabs */}
          {(activeTab === 'estudiantes' ||
            activeTab === 'seguimiento' ||
            activeTab === 'evaluaciones' ||
            activeTab === 'videojuego') && (
            <section className="no-print bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre o código CASD..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
                />
              </div>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                aria-label="Filtrar por grado"
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <option value="todos">Todos los grados</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                aria-label="Filtrar por grupo"
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <option value="todos">Todos los grupos</option>
                {GROUPS.map((grp) => (
                  <option key={grp} value={grp}>
                    Grupo {grp}
                  </option>
                ))}
              </select>
              {activeTab === 'estudiantes' && (
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'todos' | AccountStatus)}
                  aria-label="Filtrar por estado"
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="activo">Activos</option>
                  <option value="inactivo">Inactivos</option>
                </select>
              )}
            </section>
          )}

          {/* ============================================================== */}
          {/* SECTION A: DASHBOARD                                           */}
          {/* ============================================================== */}
          {activeTab === 'dashboard' && (
            <div className="no-print space-y-6">
              {/* KPI Strip */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-xs text-slate-500 font-medium block">Total estudiantes</span>
                  <strong className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-1 block">
                    {dashboardStats.totalStudents}
                  </strong>
                  <span className="text-[11px] text-slate-500">
                    {students.filter((s) => s.status === 'activo').length} activos
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-xs text-slate-500 font-medium block">Evaluaciones</span>
                  <strong className="font-mono tabular-nums text-2xl font-extrabold text-[#0B6E3D] mt-1 block">
                    {dashboardStats.totalEvaluations}
                  </strong>
                  <span className="text-[11px] text-slate-500">Registradas en BD</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-xs text-slate-500 font-medium block">Promedio general</span>
                  <strong className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-1 block">
                    {dashboardStats.avgGeneralGrade.toFixed(1)} / 5.0
                  </strong>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {dashboardStats.avgGeneralPct}% aciertos
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-xs text-slate-500 font-medium block">% Aprobación</span>
                  <strong className="font-mono tabular-nums text-2xl font-extrabold text-emerald-700 mt-1 block">
                    {dashboardStats.approvalRate}%
                  </strong>
                  <span className="text-[11px] text-slate-500">Nota ≥ 3.4 (60%)</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-xs text-slate-500 font-medium block">Con dificultades</span>
                  <strong className="font-mono tabular-nums text-2xl font-extrabold text-[#DC2626] mt-1 block">
                    {dashboardStats.strugglingStudents.length}
                  </strong>
                  <span className="text-[11px] text-slate-500">Promedio &lt; 60%</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="text-xs text-slate-500 font-medium block">Mechanic Valley</span>
                  <strong className="font-mono tabular-nums text-2xl font-extrabold text-[#D97706] mt-1 block">
                    {dashboardStats.avgGameMissions} / 8
                  </strong>
                  <span className="text-[11px] text-slate-500">Misiones promedio</span>
                </div>
              </div>

              {/* Charts Row: Students by Group (8°) + Average Performance by Group */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Estudiantes de 8° por Grupo</h2>
                    <p className="text-xs text-slate-500">
                      Distribución actual de cuentas registradas en los grupos 1 al 7.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {dashboardStats.byGroup.map((row) => {
                      const pct =
                        dashboardStats.totalStudents > 0
                          ? Math.round((row.count / dashboardStats.totalStudents) * 100)
                          : 0;
                      return (
                        <div key={row.group} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-700">{row.label}</span>
                            <span className="font-mono tabular-nums text-[#0B6E3D]">
                              {row.count} est. ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#0B6E3D] rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Desempeño Promedio por Grupo (8°)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Porcentaje promedio de aciertos en evaluaciones presentadas.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {dashboardStats.byGroup.map((row) => (
                      <div key={row.group} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-700">{row.label}</span>
                          <span className="font-mono tabular-nums text-slate-800">
                            {row.avgPct}%
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              row.avgPct >= 60 ? 'bg-[#15803D]' : 'bg-[#D97706]'
                            }`}
                            style={{ width: `${row.avgPct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Support Needed & Empty State */}
              {students.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
                  <GraduationCap className="w-10 h-10 text-[#0B6E3D] mx-auto" />
                  <h2 className="text-base font-bold text-slate-900">
                    Aún no hay estudiantes registrados en la plataforma
                  </h2>
                  <p className="text-xs text-slate-600 max-w-lg mx-auto">
                    Los estudiantes pueden registrarse desde la pantalla de acceso inicial o puedes
                    registrarlos directamente desde la pestaña &ldquo;Estudiantes&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('estudiantes');
                      setShowCreateModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Registrar primer estudiante
                  </button>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                      Estudiantes que requieren refuerzo (&lt; 60%)
                    </h2>
                    <span className="font-mono text-xs font-bold text-slate-600">
                      {dashboardStats.strugglingStudents.length} detectados
                    </span>
                  </div>
                  {dashboardStats.strugglingStudents.length === 0 ? (
                    <p className="text-xs text-emerald-700 font-semibold">
                      Ningún estudiante con evaluaciones registradas presenta promedio inferior al 60%.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {dashboardStats.strugglingStudents.map((st) => (
                        <div
                          key={st.id}
                          className="border border-amber-200 bg-amber-50/50 rounded-xl p-3.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{st.fullName}</p>
                            <p className="text-xs text-slate-600">
                              {st.grade} · Grupo {st.group} · Promedio:{' '}
                              <strong className="text-[#DC2626]">{calcAvgEvalPct(st)}%</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setHistoryStudent(st)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer shrink-0"
                          >
                            Revisar
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION B: STUDENT ADMINISTRATION                              */}
          {/* ============================================================== */}
          {activeTab === 'estudiantes' && (
            <div className="no-print bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Administración de Estudiantes ({filteredStudents.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Registra estudiantes, actualiza su información, consulta su historial o cambia su estado.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCreateError('');
                    setShowCreateModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  Registrar estudiante
                </button>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-500">
                  No se encontraron estudiantes con los filtros actuales.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 text-xs">
                        <th className="py-3 pr-4 font-semibold">Nombre</th>
                        <th className="py-3 pr-4 font-semibold">Grado</th>
                        <th className="py-3 pr-4 font-semibold">Grupo</th>
                        <th className="py-3 pr-4 font-semibold">Identificador</th>
                        <th className="py-3 pr-4 font-semibold">Estado</th>
                        <th className="py-3 text-right font-semibold">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((st) => (
                        <tr key={st.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-semibold text-slate-900">{st.fullName}</td>
                          <td className="py-3 pr-4 text-xs text-slate-700">{st.grade}</td>
                          <td className="py-3 pr-4 text-xs font-semibold text-slate-700">
                            Grupo {st.group}
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-[#0B6E3D] font-bold">
                            {st.studentCode}
                          </td>
                          <td className="py-3 pr-4 text-xs font-bold">
                            <span
                              className={
                                st.status === 'activo' ? 'text-emerald-700' : 'text-[#DC2626]'
                              }
                            >
                              {st.status === 'activo' ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setHistoryStudent(st)}
                                title="Ver historial completo"
                                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(st)}
                                title="Editar datos y observación"
                                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-[#0B6E3D] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleToggleStatus(st)}
                                title={st.status === 'activo' ? 'Desactivar cuenta' : 'Activar cuenta'}
                                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-[#D97706] cursor-pointer"
                              >
                                {st.status === 'activo' ? (
                                  <UserX className="w-3.5 h-3.5" />
                                ) : (
                                  <UserCheck className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(st)}
                                title="Eliminar estudiante"
                                className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION C: ACADEMIC TRACKING                                   */}
          {/* ============================================================== */}
          {activeTab === 'seguimiento' && (
            <div className="no-print bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Seguimiento Académico</h2>
                <p className="text-xs text-slate-500">
                  Avance de módulos, promedio en evaluaciones y progreso general por estudiante.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-xs">
                      <th className="py-3 pr-4 font-semibold">Estudiante</th>
                      <th className="py-3 pr-4 font-semibold">Grado · Grupo</th>
                      <th className="py-3 pr-4 font-semibold text-right">Evaluaciones</th>
                      <th className="py-3 pr-4 font-semibold text-right">Promedio</th>
                      <th className="py-3 pr-4 font-semibold text-right">% Aciertos</th>
                      <th className="py-3 pr-4 font-semibold text-right">Módulos</th>
                      <th className="py-3 pr-4 font-semibold text-right">Progreso general</th>
                      <th className="py-3 text-right font-semibold">Detalle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((st) => {
                      const avgPct = calcAvgEvalPct(st);
                      const avgGrade = calcAvgGrade(st);
                      const overallPct = calcCompletionPercent(st);
                      return (
                        <tr key={st.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-semibold text-slate-900">
                            {st.fullName}
                            <span className="block text-[11px] font-mono text-slate-500">
                              {st.studentCode}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-xs text-slate-700">
                            {st.grade} · {st.group}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums">
                            {st.progress.evaluationHistory.length}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-[#0B6E3D]">
                            {avgGrade !== null ? `${avgGrade.toFixed(1)} / 5.0` : '—'}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold">
                            {avgPct !== null ? (
                              <span className={avgPct >= 60 ? 'text-emerald-700' : 'text-[#DC2626]'}>
                                {avgPct}%
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums">
                            {st.progress.completedModules.length} / 8
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-slate-800">
                            {overallPct}%
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setReportScope('individual');
                                setReportStudentId(st.id);
                                setReportObsDraft(st.teacherObservation ?? '');
                                setActiveTab('informes');
                              }}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-[#0B6E3D] cursor-pointer"
                            >
                              Informe
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION D: EVALUATION RESULTS                                  */}
          {/* ============================================================== */}
          {activeTab === 'evaluaciones' && (
            <div className="no-print bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Resultados de Evaluaciones ({flattenedEvaluations.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Haz clic en &ldquo;Ver detalle&rdquo; para inspeccionar el desglose por tema y pregunta.
                </p>
              </div>

              {flattenedEvaluations.length === 0 ? (
                <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-500">
                  Aún no hay evaluaciones registradas para los filtros seleccionados.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 text-xs">
                        <th className="py-3 pr-4 font-semibold">Evaluación</th>
                        <th className="py-3 pr-4 font-semibold">Estudiante</th>
                        <th className="py-3 pr-4 font-semibold">Fecha</th>
                        <th className="py-3 pr-4 font-semibold text-right">Correctas</th>
                        <th className="py-3 pr-4 font-semibold text-right">Incorrectas</th>
                        <th className="py-3 pr-4 font-semibold text-right">Nota</th>
                        <th className="py-3 pr-4 font-semibold text-right">%</th>
                        <th className="py-3 text-right font-semibold">Detalle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {flattenedEvaluations.map(({ student, record }) => (
                        <tr key={record.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-semibold text-slate-900">
                            {record.name}
                            {record.lastAdminCorrection && (
                              <span className="block text-[11px] text-[#D97706] font-semibold">
                                Ajustada por docente ({record.lastAdminCorrection.previousGrade.toFixed(1)} →{' '}
                                {record.lastAdminCorrection.newGrade.toFixed(1)})
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-xs">
                            <strong className="text-slate-900 block">{student.fullName}</strong>
                            <span className="text-slate-500">
                              {student.grade} · Grupo {student.group}
                            </span>
                          </td>
                          <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                            {formatDateTimeEs(record.date)}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-emerald-700">
                            {record.correctAnswers} / {record.totalQuestions}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-[#DC2626]">
                            {record.incorrectAnswers}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-[#0B6E3D]">
                            {record.gradeScore.toFixed(1)}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold">
                            <span
                              className={
                                record.percentage >= 60 ? 'text-emerald-700' : 'text-[#DC2626]'
                              }
                            >
                              {record.percentage}%
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setEvalDetailModal({ student, record })}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                            >
                              Ver detalle
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION E: MECHANIC VALLEY TRACKING                            */}
          {/* ============================================================== */}
          {activeTab === 'videojuego' && (
            <div className="no-print bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Seguimiento del Videojuego: Mechanic Valley
                </h2>
                <p className="text-xs text-slate-500">
                  Nivel alcanzado, misiones completadas o pendientes, construcciones, medallas y temas trabajados.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-xs">
                      <th className="py-3 pr-4 font-semibold">Estudiante</th>
                      <th className="py-3 pr-4 font-semibold text-right">Nivel / XP</th>
                      <th className="py-3 pr-4 font-semibold text-right">Misiones</th>
                      <th className="py-3 pr-4 font-semibold text-right">Pendientes</th>
                      <th className="py-3 pr-4 font-semibold text-right">Taller</th>
                      <th className="py-3 pr-4 font-semibold text-right">Minijuegos</th>
                      <th className="py-3 pr-4 font-semibold text-right">Medallas</th>
                      <th className="py-3 font-semibold">Temas trabajados</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((st) => {
                      const pendingCount = Math.max(0, 8 - st.gameMissionsCompleted.length);
                      const topicsSet = new Set<string>();
                      MISSIONS_DATA.forEach((m) => {
                        if (st.gameMissionsCompleted.includes(m.id)) topicsSet.add(m.topic);
                      });
                      st.progress.gameActivityResults.forEach((a) => topicsSet.add(a.topic));
                      const topics = Array.from(topicsSet);

                      return (
                        <tr key={st.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-semibold text-slate-900">
                            {st.fullName}
                            <span className="block text-[11px] text-slate-500">
                              {st.grade} · Grupo {st.group}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums">
                            <strong className="text-[#0B6E3D]">Nv. {st.gameLevel}</strong>
                            <span className="block text-[11px] text-slate-500">{st.gameXp} XP</span>
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-emerald-700">
                            {st.gameMissionsCompleted.length} / 8
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-600">
                            {pendingCount}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums">
                            {st.gameConstructionsCompleted.length} / 3
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums">
                            {st.gameMinigamesCompleted.length} / 7
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-bold text-[#D97706]">
                            {st.gameBadgesEarned.length} / {GAME_BADGES.length}
                          </td>
                          <td className="py-3 text-xs text-slate-700 max-w-[240px]">
                            {topics.length > 0 ? topics.join(', ') : 'Sin actividades aún'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION F: ACADEMIC REPORTS (PRINTABLE + PDF)                  */}
          {/* ============================================================== */}
          {activeTab === 'informes' && (
            <div className="space-y-6">
              <section className="no-print bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Generador de Informes Académicos
                    </h2>
                    <p className="text-xs text-slate-500">
                      Emite informes individuales, por grupo, por grado o generales listos para imprimir o guardar en PDF.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReportPreview((v) => !v)}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {showReportPreview ? 'Ocultar vista previa' : 'Ver vista previa'}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs font-bold cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      Imprimir informe
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold cursor-pointer"
                    >
                      <FileDown className="w-4 h-4" />
                      Guardar en PDF
                    </button>
                  </div>
                </div>

                {/* Scope Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tipo de informe
                    </label>
                    <select
                      value={reportScope}
                      onChange={(e) => setReportScope(e.target.value as ReportScope)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 cursor-pointer"
                    >
                      <option value="individual">Individual por estudiante</option>
                      <option value="grupo">Consolidado por grupo</option>
                      <option value="grado">Consolidado por grado</option>
                      <option value="general">Informe general institucional</option>
                    </select>
                  </div>

                  {reportScope === 'individual' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Seleccionar estudiante
                      </label>
                      <select
                        value={selectedReportStudent?.id ?? ''}
                        onChange={(e) => {
                          const id = e.target.value;
                          setReportStudentId(id);
                          const st = students.find((s) => s.id === id);
                          setReportObsDraft(st?.teacherObservation ?? '');
                        }}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 cursor-pointer"
                      >
                        {students.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.fullName} · {st.grade} Grupo {st.group} ({st.studentCode})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {(reportScope === 'grupo' || reportScope === 'grado') && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Grado</label>
                      <select
                        value={reportGrade}
                        onChange={(e) => setReportGrade(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 cursor-pointer"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {reportScope === 'grupo' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Grupo</label>
                      <select
                        value={reportGroup}
                        onChange={(e) => setReportGroup(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 cursor-pointer"
                      >
                        {GROUPS.map((grp) => (
                          <option key={grp} value={grp}>
                            Grupo {grp}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Inline Teacher Observation Editor for Individual Student */}
                {reportScope === 'individual' && selectedReportStudent && (
                  <div className="bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-4 space-y-2.5">
                    <label
                      htmlFor="teacher-obs-report"
                      className="block text-xs font-bold text-[#074D2A]"
                    >
                      Observación pedagógica del docente para {selectedReportStudent.fullName}
                    </label>
                    <textarea
                      id="teacher-obs-report"
                      rows={3}
                      value={reportObsDraft}
                      onChange={(e) => setReportObsDraft(e.target.value)}
                      placeholder="Escribe observaciones de desempeño, fortalezas o recomendaciones de refuerzo..."
                      className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B6E3D]"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={savingAction}
                        onClick={() => void handleSaveReportObservation()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs font-bold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Guardar observación
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* PRINTABLE REPORT DOCUMENT */}
              <div
                id="printable-academic-report"
                className={
                  showReportPreview
                    ? 'bg-white border-2 border-[#0B6E3D]/30 rounded-2xl p-6 sm:p-10 shadow-sm space-y-5'
                    : 'print-only space-y-5 text-slate-900'
                }
              >
                <div className="border-b-2 border-[#0B6E3D] pb-4 flex items-center justify-between gap-4 print-break-avoid">
                  <div className="flex items-center gap-4">
                    <img
                      src={APP_ASSETS.casdEmblem}
                      alt="Escudo Colegio CASD"
                      className="w-16 h-16 object-contain shrink-0"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#0B6E3D] uppercase tracking-wider">
                        Colegio CASD José Prudencio Padilla · Barrancabermeja
                      </p>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {reportScope === 'individual'
                          ? 'Informe Académico Individual'
                          : reportScope === 'grupo'
                            ? `Informe Académico — ${reportGrade} Grupo ${reportGroup}`
                            : reportScope === 'grado'
                              ? `Informe Académico — Grado ${reportGrade}`
                              : 'Informe Académico General Institucional'}
                      </h2>
                      <p className="text-xs text-slate-600">
                        Área: Tecnología e Informática · Exploradores de los Mecanismos
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">Fecha de emisión:</p>
                    <p>{todayFormatted}</p>
                    <p className="text-[11px] text-slate-500">Docente: {session.displayName}</p>
                  </div>
                </div>

                {reportScope === 'individual' && selectedReportStudent ? (
                  <>
                    <div className="grid grid-cols-4 gap-3 bg-[#FDFCE6] border border-[#0B6E3D]/25 rounded-xl p-4 text-xs print-break-avoid">
                      <div>
                        <span className="text-slate-500 block">Estudiante</span>
                        <strong className="text-sm text-slate-900">
                          {selectedReportStudent.fullName}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Grado y Grupo</span>
                        <strong className="text-sm text-slate-900">
                          {selectedReportStudent.grade} · {selectedReportStudent.group}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Código</span>
                        <strong className="text-sm font-mono text-slate-900">
                          {selectedReportStudent.studentCode}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Progreso General</span>
                        <strong className="text-sm font-mono text-[#0B6E3D]">
                          {calcCompletionPercent(selectedReportStudent)}% ({selectedReportStudent.progress.completedModules.length}/8 mód.)
                        </strong>
                      </div>
                    </div>

                    <div className="space-y-2 print-break-avoid">
                      <h3 className="text-sm font-bold text-[#0B6E3D] uppercase">
                        Resultados de Evaluaciones
                      </h3>
                      {selectedReportStudent.progress.evaluationHistory.length === 0 ? (
                        <p className="text-xs text-slate-600 border border-slate-300 rounded-lg p-3">
                          Sin evaluaciones presentadas hasta la fecha.
                        </p>
                      ) : (
                        <table className="w-full text-left text-xs border border-slate-300 border-collapse">
                          <thead>
                            <tr className="bg-slate-100 border-b border-slate-300">
                              <th className="p-2 border-r border-slate-300">Evaluación</th>
                              <th className="p-2 border-r border-slate-300">Fecha</th>
                              <th className="p-2 border-r border-slate-300 text-right">Aciertos</th>
                              <th className="p-2 border-r border-slate-300 text-right">Nota</th>
                              <th className="p-2 text-right">%</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedReportStudent.progress.evaluationHistory.map((ev) => (
                              <tr key={ev.id} className="border-b border-slate-200">
                                <td className="p-2 border-r border-slate-200 font-semibold">{ev.name}</td>
                                <td className="p-2 border-r border-slate-200 font-mono">
                                  {formatDateTimeEs(ev.date)}
                                </td>
                                <td className="p-2 border-r border-slate-200 text-right font-mono">
                                  {ev.correctAnswers}/{ev.totalQuestions}
                                </td>
                                <td className="p-2 border-r border-slate-200 text-right font-mono font-bold">
                                  {ev.gradeScore.toFixed(1)}
                                </td>
                                <td className="p-2 text-right font-mono font-bold">{ev.percentage}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs print-break-avoid">
                      <div className="border border-slate-300 rounded-lg p-3 space-y-1">
                        <h4 className="font-bold text-[#0B6E3D]">Progreso Mechanic Valley</h4>
                        <p>
                          Nivel {selectedReportStudent.gameLevel} · {selectedReportStudent.gameXp} XP
                        </p>
                        <p>
                          Misiones: {selectedReportStudent.gameMissionsCompleted.length}/8 · Taller:{' '}
                          {selectedReportStudent.gameConstructionsCompleted.length}/3 · Minijuegos:{' '}
                          {selectedReportStudent.gameMinigamesCompleted.length}/7
                        </p>
                      </div>
                      <div className="border border-slate-300 rounded-lg p-3 space-y-1">
                        <h4 className="font-bold text-[#B45309]">Dificultades Detectadas</h4>
                        {(() => {
                          const avg = calcAvgEvalPct(selectedReportStudent);
                          if (avg === null) return <p>Pendiente de presentar evaluaciones.</p>;
                          if (avg < 60)
                            return (
                              <p className="text-[#DC2626] font-semibold">
                                Promedio inferior al 60% ({avg}%). Requiere refuerzo guiado en módulos pendientes.
                              </p>
                            );
                          return <p className="text-emerald-700 font-semibold">Desempeño satisfactorio ({avg}%).</p>;
                        })()}
                      </div>
                    </div>

                    <div className="border border-slate-300 rounded-lg p-4 text-xs space-y-1.5 print-break-avoid">
                      <h4 className="font-bold text-[#0B6E3D] uppercase">Observaciones del Docente</h4>
                      <p className="text-slate-800 whitespace-pre-line">
                        {selectedReportStudent.teacherObservation || 'Sin observaciones registradas.'}
                      </p>
                    </div>
                  </>
                ) : (
                  /* Consolidated Group / Grade / Institutional Table */
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-xs print-break-avoid">
                      <div className="border border-slate-300 rounded-lg p-3">
                        <span className="text-slate-500 block">Estudiantes incluidos</span>
                        <strong className="font-mono text-base">{reportStudentsList.length}</strong>
                      </div>
                      <div className="border border-slate-300 rounded-lg p-3">
                        <span className="text-slate-500 block">Evaluaciones acumuladas</span>
                        <strong className="font-mono text-base">
                          {reportStudentsList.reduce(
                            (acc, s) => acc + s.progress.evaluationHistory.length,
                            0
                          )}
                        </strong>
                      </div>
                      <div className="border border-slate-300 rounded-lg p-3">
                        <span className="text-slate-500 block">Con dificultades (&lt; 60%)</span>
                        <strong className="font-mono text-base text-[#DC2626]">
                          {
                            reportStudentsList.filter((s) => {
                              const a = calcAvgEvalPct(s);
                              return a !== null && a < 60;
                            }).length
                          }
                        </strong>
                      </div>
                    </div>

                    {reportStudentsList.length === 0 ? (
                      <p className="text-xs text-slate-600 border border-slate-300 rounded-lg p-4">
                        No hay estudiantes registrados en este alcance.
                      </p>
                    ) : (
                      <table className="w-full text-left text-xs border border-slate-300 border-collapse">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-300">
                            <th className="p-2 border-r border-slate-300">Estudiante</th>
                            <th className="p-2 border-r border-slate-300">Grado / Grupo</th>
                            <th className="p-2 border-r border-slate-300 text-right">Módulos</th>
                            <th className="p-2 border-r border-slate-300 text-right">Misiones 2D</th>
                            <th className="p-2 border-r border-slate-300 text-right">Prom. Eval.</th>
                            <th className="p-2 text-right">Progreso</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportStudentsList.map((st) => {
                            const avg = calcAvgEvalPct(st);
                            return (
                              <tr key={st.id} className="border-b border-slate-200">
                                <td className="p-2 border-r border-slate-200 font-semibold">
                                  {st.fullName}
                                </td>
                                <td className="p-2 border-r border-slate-200">
                                  {st.grade} · {st.group}
                                </td>
                                <td className="p-2 border-r border-slate-200 text-right font-mono">
                                  {st.progress.completedModules.length}/8
                                </td>
                                <td className="p-2 border-r border-slate-200 text-right font-mono">
                                  {st.gameMissionsCompleted.length}/8
                                </td>
                                <td className="p-2 border-r border-slate-200 text-right font-mono font-bold">
                                  {avg !== null ? `${avg}%` : '—'}
                                </td>
                                <td className="p-2 text-right font-mono font-bold">
                                  {calcCompletionPercent(st)}%
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}

                <div className="pt-8 grid grid-cols-2 gap-10 text-xs text-center print-break-avoid">
                  <div>
                    <div className="border-t border-slate-700 pt-2 font-semibold">
                      Firma Docente · Tecnología e Informática
                    </div>
                    <p className="text-[11px] text-slate-500">{session.displayName}</p>
                  </div>
                  <div>
                    <div className="border-t border-slate-700 pt-2 font-semibold">
                      Coordinación Académica CASD
                    </div>
                    <p className="text-[11px] text-slate-500">Barrancabermeja, Santander</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION G: EVALUATIONS ADMIN, HARDEST QUESTIONS & AUDIT LOG    */}
          {/* ============================================================== */}
          {activeTab === 'admin-evaluaciones' && (
            <div className="no-print space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-2 inline-flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setEvalAdminSubTab('banco')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    evalAdminSubTab === 'banco'
                      ? 'bg-[#0B6E3D] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Banco de Evaluaciones y Preguntas
                </button>
                <button
                  type="button"
                  onClick={() => setEvalAdminSubTab('errores')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    evalAdminSubTab === 'errores'
                      ? 'bg-[#0B6E3D] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Preguntas con Mayor % de Error
                </button>
                <button
                  type="button"
                  onClick={() => setEvalAdminSubTab('correcciones')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    evalAdminSubTab === 'correcciones'
                      ? 'bg-[#0B6E3D] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Correcciones y Auditoría ({auditLogs.length})
                </button>
              </div>

              {evalAdminSubTab === 'banco' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Evaluaciones Existentes y Respuestas Correctas
                      </h2>
                      <p className="text-xs text-slate-500">
                        Consulta todas las preguntas oficiales de la Evaluación Final, los 8 Módulos y los 4 Niveles de Retos.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {(['final', 'modulos', 'retos'] as const).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setBankFilter(k)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            bankFilter === k
                              ? 'bg-[#FDFCE6] border-[#0B6E3D] text-[#074D2A]'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {k === 'final'
                            ? `Evaluación Final (${EVALUATION_BANK.length})`
                            : k === 'modulos'
                              ? '8 Módulos'
                              : '4 Niveles de Retos'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {bankFilter === 'final' && (
                    <div className="space-y-3">
                      {EVALUATION_BANK.map((q, i) => (
                        <div key={q.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-bold text-[#0B6E3D]">
                              #{i + 1} · {q.id}
                            </span>
                            <span className="font-semibold text-slate-500 capitalize">
                              Tema: {q.moduleId}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900">{q.prompt}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                            {q.options.map((opt, idx) => (
                              <div
                                key={idx}
                                className={`px-3 py-2 rounded-lg border ${
                                  idx === q.correctIndex
                                    ? 'bg-emerald-50 border-emerald-300 text-[#074D2A] font-bold'
                                    : 'bg-slate-50 border-slate-200 text-slate-700'
                                }`}
                              >
                                {idx === q.correctIndex ? '✓ ' : ''}
                                {opt}
                              </div>
                            ))}
                          </div>
                          <p className="text-xs text-slate-600">
                            <strong>Explicación:</strong> {q.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {bankFilter === 'modulos' && (
                    <div className="space-y-4">
                      {MODULES_DATA.map((mod) => (
                        <div key={mod.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                          <h3 className="text-sm font-extrabold text-[#0B6E3D] flex items-center gap-2">
                            <BookOpen className="w-4 h-4" />
                            Módulo {mod.number}: {mod.title} ({mod.quiz.length} preguntas)
                          </h3>
                          <div className="space-y-2">
                            {mod.quiz.map((q) => (
                              <div key={q.id} className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
                                <p className="font-bold text-slate-900">{q.prompt}</p>
                                <p className="text-emerald-700 font-semibold">
                                  Respuesta correcta: {q.options[q.correctIndex]}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {bankFilter === 'retos' && (
                    <div className="space-y-4">
                      {CHALLENGE_LEVELS.map((lvl) => (
                        <div key={lvl.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                          <h3 className="text-sm font-extrabold text-[#D97706]">
                            {lvl.title} ({lvl.questions.length} preguntas · +{lvl.xpReward} XP)
                          </h3>
                          <div className="space-y-2">
                            {lvl.questions.map((q) => (
                              <div key={q.id} className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
                                <p className="font-bold text-slate-900">{q.prompt}</p>
                                <p className="text-emerald-700 font-semibold">
                                  Respuesta correcta: {q.options[q.correctIndex]}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {evalAdminSubTab === 'errores' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Preguntas con Mayor Porcentaje de Error
                    </h2>
                    <p className="text-xs text-slate-500">
                      Calculado automáticamente con las respuestas reales registradas por los estudiantes.
                    </p>
                  </div>
                  {hardestQuestions.length === 0 ? (
                    <p className="text-xs text-slate-500 border border-dashed border-slate-300 rounded-xl p-6 text-center">
                      Aún no hay respuestas registradas por pregunta para calcular estadísticas de error.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 text-xs">
                            <th className="py-3 pr-4 font-semibold">Pregunta</th>
                            <th className="py-3 pr-4 font-semibold">Tema</th>
                            <th className="py-3 pr-4 font-semibold text-right">Intentos</th>
                            <th className="py-3 pr-4 font-semibold text-right">Errores</th>
                            <th className="py-3 text-right font-semibold">% Error</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {hardestQuestions.map((hq) => (
                            <tr key={hq.questionId} className="hover:bg-slate-50/70">
                              <td className="py-3 pr-4 font-semibold text-slate-900 max-w-md">
                                {hq.prompt}
                              </td>
                              <td className="py-3 pr-4 text-xs capitalize text-[#0B6E3D] font-semibold">
                                {hq.topic}
                              </td>
                              <td className="py-3 pr-4 text-right font-mono tabular-nums">
                                {hq.attempts}
                              </td>
                              <td className="py-3 pr-4 text-right font-mono tabular-nums text-[#DC2626] font-bold">
                                {hq.errors}
                              </td>
                              <td className="py-3 text-right font-mono tabular-nums font-bold">
                                <span
                                  className={
                                    hq.errorPct >= 50 ? 'text-[#DC2626]' : 'text-slate-700'
                                  }
                                >
                                  {hq.errorPct}%
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {evalAdminSubTab === 'correcciones' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Corrección Auditada de Evaluaciones
                      </h2>
                      <p className="text-xs text-slate-500">
                        Toda modificación manual de calificación exige justificación y queda registrada en la bitácora de auditoría.
                      </p>
                    </div>
                    {flattenedEvaluations.length === 0 ? (
                      <p className="text-xs text-slate-500">No hay evaluaciones registradas aún.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500 text-xs">
                              <th className="py-2.5 pr-4 font-semibold">Estudiante</th>
                              <th className="py-2.5 pr-4 font-semibold">Evaluación</th>
                              <th className="py-2.5 pr-4 font-semibold text-right">Aciertos</th>
                              <th className="py-2.5 pr-4 font-semibold text-right">Nota</th>
                              <th className="py-2.5 text-right font-semibold">Ajuste</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {flattenedEvaluations.map(({ student, record }) => (
                              <tr key={record.id}>
                                <td className="py-2.5 pr-4 font-semibold text-slate-900">
                                  {student.fullName}
                                </td>
                                <td className="py-2.5 pr-4 text-xs text-slate-700">{record.name}</td>
                                <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                                  {record.correctAnswers} / {record.totalQuestions}
                                </td>
                                <td className="py-2.5 pr-4 text-right font-mono tabular-nums font-bold text-[#0B6E3D]">
                                  {record.gradeScore.toFixed(1)} ({record.percentage}%)
                                </td>
                                <td className="py-2.5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCorrectionTarget({ student, record });
                                      setNewCorrectCount(record.correctAnswers);
                                      setCorrectionReason('');
                                      setCorrectionError('');
                                    }}
                                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-bold text-amber-900 cursor-pointer"
                                  >
                                    Corregir nota
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <History className="w-4 h-4 text-[#0B6E3D]" />
                      Bitácora de Auditoría de Calificaciones
                    </h3>
                    {auditLogs.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Sin correcciones administrativas registradas.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                              <th className="py-2 pr-3">Fecha</th>
                              <th className="py-2 pr-3">Docente</th>
                              <th className="py-2 pr-3">Estudiante</th>
                              <th className="py-2 pr-3">Evaluación</th>
                              <th className="py-2 pr-3">Cambio</th>
                              <th className="py-2">Motivo</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {auditLogs.map((log) => (
                              <tr key={log.id}>
                                <td className="py-2 pr-3 font-mono whitespace-nowrap">
                                  {formatDateTimeEs(log.createdAt)}
                                </td>
                                <td className="py-2 pr-3 font-semibold">{log.teacherName}</td>
                                <td className="py-2 pr-3 font-semibold">{log.studentName}</td>
                                <td className="py-2 pr-3">{log.evaluationName || log.evaluationId}</td>
                                <td className="py-2 pr-3 font-mono font-bold text-[#0B6E3D]">
                                  {log.previousGrade.toFixed(1)} → {log.newGrade.toFixed(1)}
                                </td>
                                <td className="py-2 text-slate-700">{log.reason}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* =================================================================== */}
      {/* MODALS: CREATE STUDENT, EDIT STUDENT, HISTORY, EVAL DETAIL, DELETE  */}
      {/* =================================================================== */}

      {showCreateModal && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateStudent}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Registrar Nuevo Estudiante</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nombre completo</label>
              <input
                type="text"
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                placeholder="Ej. Andrés Felipe Ruiz"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Grado</label>
                <select
                  value={createGrade}
                  onChange={(e) => setCreateGrade(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Grupo</label>
                <select
                  value={createGroup}
                  onChange={(e) => setCreateGroup(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {GROUPS.map((grp) => (
                    <option key={grp} value={grp}>
                      Grupo {grp}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Código (opcional)
                </label>
                <input
                  type="text"
                  value={createCode}
                  onChange={(e) => setCreateCode(e.target.value.toUpperCase())}
                  placeholder="Automático"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Clave de acceso
                </label>
                <input
                  type="password"
                  value={createPassword}
                  onChange={(e) => setCreatePassword(e.target.value)}
                  placeholder="Mín. 4 caracteres"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            {createError && <p className="text-xs font-semibold text-[#DC2626]">{createError}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingAction}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                {savingAction ? 'Guardando...' : 'Crear estudiante'}
              </button>
            </div>
          </form>
        </div>
      )}

      {editingStudent && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveStudentEdit}
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                Editar Perfil: {editingStudent.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Nombre completo</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Grado</label>
                <select
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Grupo</label>
                <select
                  value={editGroup}
                  onChange={(e) => setEditGroup(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {GROUPS.map((grp) => (
                    <option key={grp} value={grp}>
                      Grupo {grp}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Código</label>
                <input
                  type="text"
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Estado</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AccountStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  <option value="activo">Activo</option>
                  <option value="inactivo">Inactivo</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Restablecer contraseña (opcional)
                </label>
                <input
                  type="password"
                  value={editNewPassword}
                  onChange={(e) => setEditNewPassword(e.target.value)}
                  placeholder="Dejar vacío para mantener la actual"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Observación del docente
                </label>
                <textarea
                  rows={3}
                  value={editObservation}
                  onChange={(e) => setEditObservation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingAction}
                className="px-4 py-2 rounded-xl bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
              >
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}

      {historyStudent && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-4 max-h-[88vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{historyStudent.fullName}</h2>
                <p className="text-xs text-slate-600">
                  {historyStudent.grade} · Grupo {historyStudent.group} · Código{' '}
                  <strong className="font-mono text-[#0B6E3D]">{historyStudent.studentCode}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryStudent(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3">
                <span className="text-slate-500 block">Progreso general</span>
                <strong className="font-mono text-base text-[#0B6E3D]">
                  {calcCompletionPercent(historyStudent)}%
                </strong>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <span className="text-slate-500 block">Módulos</span>
                <strong className="font-mono text-base">
                  {historyStudent.progress.completedModules.length}/8
                </strong>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <span className="text-slate-500 block">Misiones 2D</span>
                <strong className="font-mono text-base">
                  {historyStudent.gameMissionsCompleted.length}/8
                </strong>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <span className="text-slate-500 block">Medallas totales</span>
                <strong className="font-mono text-base text-[#D97706]">
                  {historyStudent.progress.earnedBadges.length + historyStudent.gameBadgesEarned.length}
                </strong>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Evaluaciones registradas</h3>
              {historyStudent.progress.evaluationHistory.length === 0 ? (
                <p className="text-xs text-slate-500">Sin evaluaciones aún.</p>
              ) : (
                <div className="space-y-1.5">
                  {historyStudent.progress.evaluationHistory.map((ev) => (
                    <div
                      key={ev.id}
                      className="border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <strong className="text-slate-900 block">{ev.name}</strong>
                        <span className="text-slate-500 font-mono">{formatDateTimeEs(ev.date)}</span>
                      </div>
                      <div className="text-right font-mono">
                        <strong className="text-[#0B6E3D] block">
                          {ev.gradeScore.toFixed(1)} / 5.0 ({ev.percentage}%)
                        </strong>
                        <span className="text-slate-500">
                          {ev.correctAnswers}/{ev.totalQuestions} correctas
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {evalDetailModal && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-4 max-h-[88vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  {evalDetailModal.record.name} — {evalDetailModal.student.fullName}
                </h2>
                <p className="text-xs text-slate-600 font-mono">
                  Nota: {evalDetailModal.record.gradeScore.toFixed(1)} / 5.0 ·{' '}
                  {evalDetailModal.record.percentage}% · {evalDetailModal.record.correctAnswers}/
                  {evalDetailModal.record.totalQuestions} aciertos
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEvalDetailModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {evalDetailModal.record.questionDetails &&
            evalDetailModal.record.questionDetails.length > 0 ? (
              <div className="space-y-2.5">
                {evalDetailModal.record.questionDetails.map((q, idx) => (
                  <div
                    key={`${q.questionId}-${idx}`}
                    className={`rounded-xl border p-3 text-xs space-y-1 ${
                      q.isCorrect
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-red-50/60 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span className="text-slate-800">
                        {idx + 1}. {q.prompt}
                      </span>
                      <span className={q.isCorrect ? 'text-emerald-700' : 'text-[#DC2626]'}>
                        {q.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          'Incorrecta'
                        )}
                      </span>
                    </div>
                    <p className="text-slate-700">
                      <strong>Respondió:</strong> {q.selectedText}
                    </p>
                    {!q.isCorrect && (
                      <p className="text-emerald-800 font-semibold">
                        <strong>Correcta:</strong> {q.correctText}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600">
                Esta evaluación no registró detalle pregunta por pregunta; consulta el desglose general arriba.
              </p>
            )}
          </div>
        </div>
      )}

      {correctionTarget && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleApplyGradeCorrection}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                Corrección Auditada de Nota
              </h2>
              <button
                type="button"
                onClick={() => setCorrectionTarget(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Estudiante: <strong>{correctionTarget.student.fullName}</strong> ·{' '}
              {correctionTarget.record.name}
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nuevo número de aciertos (0 a {correctionTarget.record.totalQuestions})
              </label>
              <input
                type="number"
                min={0}
                max={correctionTarget.record.totalQuestions}
                value={newCorrectCount}
                onChange={(e) => setNewCorrectCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Motivo obligatorio de la corrección
              </label>
              <textarea
                rows={3}
                value={correctionReason}
                onChange={(e) => setCorrectionReason(e.target.value)}
                placeholder="Ej. Validación presencial en taller de mecanismos..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            {correctionError && (
              <p className="text-xs font-semibold text-[#DC2626]">{correctionError}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCorrectionTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingAction}
                className="px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold cursor-pointer"
              >
                Guardar ajuste auditado
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h2 className="text-base font-extrabold text-slate-900">¿Eliminar estudiante?</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Se eliminará permanentemente a <strong>{deleteTarget.fullName}</strong> (
              {deleteTarget.studentCode}) junto con sus evaluaciones y progreso en Mechanic Valley.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={savingAction}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Eliminar definitivamente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
