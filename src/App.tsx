import { useCallback, useState } from 'react';
import { AppSection, AuthSession, ExplorerProgress, MechanismId } from './types/app';
import { GameSaveState } from './types/game';
import { useExplorerProgress } from './hooks/useExplorerProgress';
import { logoutSession } from './services/platformApi';
import { WelcomeScreen } from './components/views/WelcomeScreen';
import { TopNav } from './components/views/TopNav';
import { DashboardHub } from './components/views/DashboardHub';
import { ModuleView } from './components/views/ModuleView';
import { VirtualLabView } from './components/views/VirtualLabView';
import { ChallengesView } from './components/views/ChallengesView';
import { GamesView } from './components/views/GamesView';
import { FinalEvaluationView } from './components/views/FinalEvaluationView';
import { MyProgressView } from './components/views/MyProgressView';
import { MechanicValleyView } from './components/views/MechanicValleyView';
import { TeacherDashboardView } from './components/views/TeacherDashboardView';

export default function App() {
  const {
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
  } = useExplorerProgress();

  const [session, setSession] = useState<AuthSession | null>(null);
  const [serverGameSave, setServerGameSave] = useState<GameSaveState | null>(null);
  const [section, setSection] = useState<AppSection>('panel');
  const [activeModuleId, setActiveModuleId] = useState<MechanismId>('introduccion');

  const handleStudentAuthenticated = useCallback(
    (payload: {
      session: AuthSession;
      progress: ExplorerProgress;
      gameSave: GameSaveState;
    }) => {
      hydrateFromServer(payload.progress);
      setServerGameSave(payload.gameSave);
      setSession(payload.session);
      setSection('panel');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [hydrateFromServer]
  );

  const handleTeacherAuthenticated = useCallback((payload: { session: AuthSession }) => {
    clearProgress();
    setServerGameSave(null);
    setSession(payload.session);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearProgress]);

  const handleLogout = useCallback(() => {
    void logoutSession();
    clearProgress();
    setServerGameSave(null);
    setSession(null);
    setSection('panel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearProgress]);

  const handleNavigate = (next: AppSection) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModule = (id: MechanismId) => {
    setActiveModuleId(id);
    setSection('modulos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 1. Unauthenticated: Unified CASD Access Portal (Student vs Teacher)
  if (!session) {
    return (
      <WelcomeScreen
        onStudentAuthenticated={handleStudentAuthenticated}
        onTeacherAuthenticated={handleTeacherAuthenticated}
      />
    );
  }

  // 2. Exclusive Teacher Administrative Environment (never accessible by students)
  if (session.role === 'teacher') {
    return <TeacherDashboardView session={session} onLogout={handleLogout} />;
  }

  // 3. Exclusive Student Personal Environment
  if (section === 'videojuego') {
    return (
      <MechanicValleyView
        studentName={progress.profile?.name ?? session.displayName}
        initialGameSave={serverGameSave}
        onGameSaveChanged={setServerGameSave}
        onExitGame={() => handleNavigate('panel')}
        onRecordGameActivity={recordGameActivityResult}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex flex-col">
      <TopNav
        activeSection={section}
        studentName={progress.profile?.name ?? session.displayName}
        studentCode={progress.profile?.studentCode}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {section === 'panel' && (
          <DashboardHub
            progress={progress}
            overallCompletionPercent={overallCompletionPercent}
            onSelectModule={handleSelectModule}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}

        {section === 'modulos' && (
          <ModuleView
            activeModuleId={activeModuleId}
            completedModules={progress.completedModules}
            onSelectModule={setActiveModuleId}
            onCompletePractice={completePractice}
            onCompleteModule={completeModule}
            onRecordQuizResult={recordAssessmentResult}
            onBackHome={() => handleNavigate('panel')}
          />
        )}

        {section === 'laboratorio' && (
          <VirtualLabView
            completedExperiments={progress.completedExperiments}
            onCompleteExperiment={completeExperiment}
          />
        )}

        {section === 'retos' && (
          <ChallengesView
            completedChallenges={progress.completedChallenges}
            onCompleteChallenge={completeChallengeLevel}
            onRecordChallengeResult={recordAssessmentResult}
          />
        )}

        {section === 'juegos' && (
          <GamesView
            playedGames={progress.playedGames}
            onRecordGameWin={recordGameWin}
            onOpenVideojuego={() => handleNavigate('videojuego')}
          />
        )}

        {section === 'evaluacion' && (
          <FinalEvaluationView
            studentName={progress.profile?.name ?? session.displayName}
            lastEvaluation={progress.lastEvaluation}
            onSaveAttempt={recordEvaluation}
            onGoToModule={handleSelectModule}
            onOpenProgress={() => handleNavigate('mi-progreso')}
          />
        )}

        {section === 'mi-progreso' && (
          <MyProgressView
            progress={progress}
            overallCompletionPercent={overallCompletionPercent}
            onUpdateProfile={setProfile}
            readOnlyObservation={true}
            onNavigate={handleNavigate}
            onSelectModule={handleSelectModule}
          />
        )}
      </main>

      <footer className="no-print bg-white border-t border-slate-200 mt-12 py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/NuevoLOGOv2_9a8694b5.png"
              alt="Escudo Colegio CASD"
              className="w-6 h-6 object-contain"
            />
            <div>
              <strong className="text-[#0B6E3D]">Exploradores de los Mecanismos</strong>
              <span className="mx-2">·</span>
              <span>Colegio CASD José Prudencio Padilla</span>
              <span className="mx-2">·</span>
              <span>Tecnología e Informática</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-slate-600 hover:text-[#DC2626] font-semibold transition-colors cursor-pointer"
          >
            Cerrar sesión estudiantil
          </button>
        </div>
      </footer>
    </div>
  );
}
