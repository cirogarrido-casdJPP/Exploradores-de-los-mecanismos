import { useState } from 'react';
import { AppSection, MechanismId } from './types/app';
import { useExplorerProgress } from './hooks/useExplorerProgress';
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

export default function App() {
  const {
    progress,
    overallCompletionPercent,
    setProfile,
    setTeacherObservation,
    completePractice,
    completeModule,
    recordAssessmentResult,
    recordGameActivityResult,
    completeExperiment,
    completeChallengeLevel,
    recordGameWin,
    recordEvaluation,
    resetAllProgress,
  } = useExplorerProgress();

  const [section, setSection] = useState<AppSection>(() =>
    progress.profile ? 'panel' : 'inicio'
  );
  const [activeModuleId, setActiveModuleId] = useState<MechanismId>('introduccion');

  const handleStartFromWelcome = (name: string, grade: string, enrolledDate: string) => {
    setProfile(name, grade, enrolledDate);
    setSection('panel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (next: AppSection) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModule = (id: MechanismId) => {
    setActiveModuleId(id);
    setSection('modulos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (section === 'inicio') {
    return (
      <WelcomeScreen
        existingProfile={progress.profile}
        completedCount={progress.completedModules.length}
        xp={progress.xp}
        onStart={handleStartFromWelcome}
      />
    );
  }

  if (section === 'videojuego') {
    return (
      <MechanicValleyView
        studentName={progress.profile?.name ?? 'Explorador CASD'}
        onExitGame={() => handleNavigate('panel')}
        onRecordGameActivity={recordGameActivityResult}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex flex-col">
      <TopNav activeSection={section} onNavigate={handleNavigate} />

      <main className="flex-1">
        {section === 'panel' && (
          <DashboardHub
            progress={progress}
            overallCompletionPercent={overallCompletionPercent}
            onSelectModule={handleSelectModule}
            onNavigate={handleNavigate}
            onEditProfile={() => handleNavigate('inicio')}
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
            studentName={progress.profile?.name ?? 'Explorador CASD'}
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
            onSaveObservation={setTeacherObservation}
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
            onClick={() => {
              resetAllProgress();
              setSection('inicio');
            }}
            className="text-slate-500 hover:text-[#DC2626] font-semibold transition-colors cursor-pointer"
          >
            Reiniciar progreso guardado
          </button>
        </div>
      </footer>
    </div>
  );
}
