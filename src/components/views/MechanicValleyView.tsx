import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Backpack,
  BatteryCharging,
  CheckCircle2,
  Coins,
  Compass,
  Gamepad2,
  Hammer,
  Lock,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  Music,
  Pause,
  Play,
  RotateCcw,
  Save,
  ScrollText,
  Smartphone,
  UserCog,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CONSTRUCTION_CHALLENGES,
  GAME_BADGES,
  MISSIONS_DATA,
  MissionDefinition,
} from '../../game/missionsData';
import { drawNpcSprite } from '../../game/pixelSprites';
import { soundEngine } from '../../game/soundEngine';
import { GAME_MAPS, WORLD_NPCS, ZONE_REGIONS, getZoneAtOverworldTile } from '../../game/worldData';
import { computeLevelFromXp, useMechanicValleySave } from '../../hooks/useMechanicValleySave';
import {
  CharacterConfig,
  DoorPortal,
  GameSaveState,
  MapId,
  MinigameId,
  MissionId,
  WorldNpc,
  WorldObject,
  ZoneId,
} from '../../types/game';
import { CharacterCreator } from '../game/CharacterCreator';
import {
  MechanicValleyCanvas,
  NearbyPrompt,
  TouchInputState,
} from '../game/MechanicValleyCanvas';
import { MinimapWidget } from '../game/MinimapWidget';
import { MissionModal } from '../game/MissionModal';
import { ValleyMinigamesModal } from '../game/ValleyMinigamesModal';
import { WorkshopBuilderModal } from '../game/WorkshopBuilderModal';

interface MechanicValleyViewProps {
  studentName: string;
  initialGameSave?: GameSaveState | null;
  onGameSaveChanged?: (nextSave: GameSaveState) => void;
  onExitGame: () => void;
  onRecordGameActivity: (entry: {
    activityKey: string;
    name: string;
    kind: 'mision' | 'construccion' | 'minijuego';
    topic: string;
    totalQuestions: number;
    correctAnswers: number;
    incorrectAnswers?: number;
    xpEarned: number;
    badgeIds?: string[];
  }) => void;
}

interface ActiveDialogue {
  npc: WorldNpc;
  step: 0 | 1 | 2;
}

function NpcPortraitCanvas({ npc }: { npc: WorldNpc }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#FDFCE6';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.scale(4, 4);
    drawNpcSprite(ctx, 0, 1, { ...npc, facing: 'down' }, 0);
    ctx.restore();
  }, [npc]);

  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      className="w-16 h-16 rounded-xl border-2 border-[#0B6E3D]/30 shrink-0"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

export function MechanicValleyView({
  studentName,
  initialGameSave,
  onGameSaveChanged,
  onExitGame,
  onRecordGameActivity,
}: MechanicValleyViewProps) {
  const {
    save,
    setCharacter,
    saveLocation,
    discoverZone,
    markDoorOpened,
    collectWorldItem,
    recordNpcTalk,
    restoreEnergy,
    useInventoryItem,
    toggleAudio,
    completeMissionReward,
    completeConstructionReward,
    completeMinigameReward,
    resetGameSave,
  } = useMechanicValleySave(initialGameSave, onGameSaveChanged);

  const [inCharacterCreator, setInCharacterCreator] = useState<boolean>(!save.character);
  const [paused, setPaused] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [showWorldMap, setShowWorldMap] = useState(false);
  const [showMissionLog, setShowMissionLog] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);
  const [activeMission, setActiveMission] = useState<MissionDefinition | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [showMinigames, setShowMinigames] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState(true);
  const [dialogue, setDialogue] = useState<ActiveDialogue | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [nearbyPrompt, setNearbyPrompt] = useState<NearbyPrompt | null>(null);
  const [livePos, setLivePos] = useState<{ mapId: MapId; x: number; y: number }>({
    mapId: save.location.mapId,
    x: save.location.x,
    y: save.location.y,
  });
  const [spawnTarget, setSpawnTarget] = useState<{
    mapId: MapId;
    x: number;
    y: number;
    dir: 'down' | 'up' | 'left' | 'right';
    nonce: number;
  }>({
    mapId: save.location.mapId,
    x: save.location.x,
    y: save.location.y,
    dir: save.location.direction,
    nonce: 0,
  });

  const touchInputRef = useRef<TouchInputState>({
    up: false,
    down: false,
    left: false,
    right: false,
  });
  const interactSignalRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3400);
  }, []);

  // Sync sound engine with saved settings and clean up on unmount
  useEffect(() => {
    if (!inCharacterCreator) {
      soundEngine.setSettings(save.soundEnabled, save.musicEnabled);
    } else {
      soundEngine.stopMusic();
    }
    return () => {
      soundEngine.stopMusic();
    };
  }, [inCharacterCreator, save.soundEnabled, save.musicEnabled]);

  const handleStartFromCreator = (config: CharacterConfig, resumeExisting: boolean) => {
    soundEngine.playUiClick();
    if (!resumeExisting) {
      resetGameSave(false);
    }
    setCharacter(config);
    if (!resumeExisting) {
      setLivePos({ mapId: 'pueblo', x: 24, y: 19 });
      setSpawnTarget((s) => ({
        mapId: 'pueblo',
        x: 24,
        y: 19,
        dir: 'down',
        nonce: s.nonce + 1,
      }));
    } else {
      setLivePos({
        mapId: save.location.mapId,
        x: save.location.x,
        y: save.location.y,
      });
      setSpawnTarget((s) => ({
        mapId: save.location.mapId,
        x: save.location.x,
        y: save.location.y,
        dir: save.location.direction,
        nonce: s.nonce + 1,
      }));
    }
    setInCharacterCreator(false);
    setPaused(false);
    showToast(`¡Bienvenido a Mechanic Valley, ${config.name}!`);
  };

  const handlePlayerMoveSave = useCallback(
    (mapId: MapId, x: number, y: number, dir: 'down' | 'up' | 'left' | 'right') => {
      setLivePos({ mapId, x, y });
      saveLocation(mapId, x, y, dir);
    },
    [saveLocation]
  );

  const handleZoneChange = useCallback(
    (zoneId: ZoneId) => {
      const region = ZONE_REGIONS.find((z) => z.id === zoneId);
      const isNew = discoverZone(zoneId);
      if (isNew && region) {
        soundEngine.playDiscover();
        showToast(`¡Nueva zona descubierta: ${region.name}! (+30 XP, +15 monedas)`);
      }
    },
    [discoverZone, showToast]
  );

  const handleEnterDoor = useCallback(
    (door: DoorPortal) => {
      soundEngine.playDoor();
      markDoorOpened(door.id);
      if (door.zoneId) {
        const isNew = discoverZone(door.zoneId);
        if (isNew) {
          const region = ZONE_REGIONS.find((z) => z.id === door.zoneId);
          if (region) showToast(`¡Zona descubierta: ${region.name}! (+30 XP)`);
        }
      }
      saveLocation(door.targetMap, door.targetX, door.targetY, door.targetDir);
      setLivePos({ mapId: door.targetMap, x: door.targetX, y: door.targetY });
      setSpawnTarget((s) => ({
        mapId: door.targetMap,
        x: door.targetX,
        y: door.targetY,
        dir: door.targetDir,
        nonce: s.nonce + 1,
      }));
      const targetMapObj = GAME_MAPS[door.targetMap];
      showToast(`Entraste a: ${targetMapObj.name}`);
    },
    [discoverZone, markDoorOpened, saveLocation, showToast]
  );

  const handleInteractNpc = useCallback(
    (npc: WorldNpc) => {
      soundEngine.playTalk();
      setDialogue({ npc, step: 0 });
    },
    []
  );

  const handleAdvanceDialogue = useCallback(() => {
    if (!dialogue) return;
    soundEngine.playTalk();
    if (dialogue.step < 2) {
      setDialogue({ npc: dialogue.npc, step: (dialogue.step + 1) as 0 | 1 | 2 });
    } else {
      const npc = dialogue.npc;
      const firstTime = !save.talkedNpcIds.includes(npc.id);
      recordNpcTalk(npc.id, npc.rewardCoins, npc.rewardXp);
      setDialogue(null);
      if (firstTime) {
        soundEngine.playLevelUp();
        showToast(
          `Conversaste con ${npc.name} (+${npc.rewardXp} XP, +${npc.rewardCoins} monedas)`
        );
      }
    }
  }, [dialogue, recordNpcTalk, save.talkedNpcIds, showToast]);

  // Allow E / Space / Enter to advance dialogue cleanly
  useEffect(() => {
    if (!dialogue) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((k === 'e' || k === ' ' || k === 'enter') && !e.repeat) {
        e.preventDefault();
        handleAdvanceDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialogue, handleAdvanceDialogue]);

  const isMissionUnlocked = useCallback(
    (mission: MissionDefinition): boolean => {
      if (!mission.unlockRequirement || mission.unlockRequirement.length === 0) return true;
      return mission.unlockRequirement.every((reqId) => save.completedMissions.includes(reqId));
    },
    [save.completedMissions]
  );

  const openMissionIfUnlocked = useCallback(
    (missionId: MissionId) => {
      const m = MISSIONS_DATA.find((item) => item.id === missionId);
      if (!m) return;
      if (!isMissionUnlocked(m)) {
        soundEngine.playError();
        showToast(`Misión bloqueada. Requisito: ${m.unlockLabel ?? 'Completa misiones previas'}.`);
        return;
      }
      soundEngine.playUiClick();
      setShowMissionLog(false);
      setActiveMission(m);
    },
    [isMissionUnlocked, showToast]
  );

  const handleCompleteMission = useCallback(
    (
      missionId: MissionId,
      xpReward: number,
      coinsReward: number,
      badgeId: string,
      correctCount: number,
      incorrectCount: number,
      totalQuestions: number
    ) => {
      const missionObj = MISSIONS_DATA.find((m) => m.id === missionId);
      const nextCount = save.completedMissions.includes(missionId)
        ? save.completedMissions.length
        : save.completedMissions.length + 1;
      const earnedBadgesForRecord = [badgeId];
      if (nextCount >= 4) earnedBadgesForRecord.push('logro-explorador-activo');
      if (nextCount >= 8) earnedBadgesForRecord.push('logro-heroe-mechanic-valley');

      completeMissionReward(missionId, xpReward, coinsReward, [badgeId]);

      if (missionObj) {
        onRecordGameActivity({
          activityKey: missionId,
          name: missionObj.title,
          kind: 'mision',
          topic: missionObj.topic,
          totalQuestions,
          correctAnswers: correctCount,
          incorrectAnswers: incorrectCount,
          xpEarned: xpReward,
          badgeIds: earnedBadgesForRecord,
        });
      }
      showToast(`¡Completaste ${missionObj?.title ?? 'la misión'}! (+${xpReward} XP, +${coinsReward} monedas)`);
    },
    [completeMissionReward, onRecordGameActivity, save.completedMissions, showToast]
  );

  const handleCompleteConstruction = useCallback(
    (challengeId: string, xpReward: number, coinsReward: number, attempts: number) => {
      const challengeObj = CONSTRUCTION_CHALLENGES.find((c) => c.id === challengeId);
      const nextCount = save.completedConstructions.includes(challengeId)
        ? save.completedConstructions.length
        : save.completedConstructions.length + 1;
      const badges = ['insignia-constructor-taller'];
      if (nextCount >= 3) badges.push('logro-maestro-inventor');

      completeConstructionReward(challengeId, xpReward, coinsReward);

      onRecordGameActivity({
        activityKey: challengeId,
        name: challengeObj?.title ?? 'Construcción en Taller',
        kind: 'construccion',
        topic: 'Máquinas compuestas',
        totalQuestions: 1,
        correctAnswers: 1,
        incorrectAnswers: Math.max(0, attempts - 1),
        xpEarned: xpReward,
        badgeIds: badges,
      });
      showToast(`¡Construcción aprobada! (+${xpReward} XP, +${coinsReward} monedas)`);
    },
    [completeConstructionReward, onRecordGameActivity, save.completedConstructions, showToast]
  );

  const handleCompleteMinigame = useCallback(
    (
      minigameId: MinigameId,
      title: string,
      topic: string,
      xpReward: number,
      coinsReward: number,
      correctCount: number,
      wrongAttempts: number,
      totalQuestions: number
    ) => {
      const nextCount = save.completedMinigames.includes(minigameId)
        ? save.completedMinigames.length
        : save.completedMinigames.length + 1;
      const badges: string[] = [];
      if (nextCount >= 4) badges.push('insignia-mente-agil');
      if (nextCount >= 7) badges.push('logro-campeon-minijuegos');

      completeMinigameReward(minigameId, xpReward, coinsReward);
      onRecordGameActivity({
        activityKey: minigameId,
        name: title,
        kind: 'minijuego',
        topic,
        totalQuestions,
        correctAnswers: correctCount,
        incorrectAnswers: wrongAttempts,
        xpEarned: xpReward,
        badgeIds: badges,
      });
      showToast(`¡Minijuego completado: ${title}! (+${xpReward} XP)`);
    },
    [completeMinigameReward, onRecordGameActivity, save.completedMinigames, showToast]
  );

  const handleInteractObject = useCallback(
    (obj: WorldObject) => {
      if (obj.missionId) {
        openMissionIfUnlocked(obj.missionId);
        return;
      }

      if (obj.opensBuilder) {
        soundEngine.playUiClick();
        setShowBuilder(true);
        return;
      }

      if (obj.kind === 'collectible' && obj.item) {
        soundEngine.playPickup();
        const prevLevel = save.level;
        const nextLevel = computeLevelFromXp(save.xp + (obj.rewardXp ?? 25)).level;
        collectWorldItem(obj.id, obj.item, obj.rewardCoins ?? 10, obj.rewardXp ?? 25);
        if (nextLevel > prevLevel) {
          soundEngine.playLevelUp();
          showToast(
            `¡Recogiste ${obj.label}! ¡Subiste al Nivel ${nextLevel}!`
          );
        } else {
          showToast(
            `Recogiste: ${obj.label} (+${obj.rewardXp ?? 25} XP, +${obj.rewardCoins ?? 10} monedas)`
          );
        }
        return;
      }

      soundEngine.playUiClick();
      if (obj.energyRestore) {
        restoreEnergy(obj.energyRestore);
      }
      if (obj.message) {
        showToast(obj.message);
      }
    },
    [collectWorldItem, openMissionIfUnlocked, restoreEnergy, save.level, save.xp, showToast]
  );

  const handleTogglePause = useCallback(() => {
    if (activeMission) {
      setActiveMission(null);
      return;
    }
    if (showBuilder) {
      setShowBuilder(false);
      return;
    }
    if (showMinigames) {
      setShowMinigames(false);
      return;
    }
    if (showMissionLog) {
      setShowMissionLog(false);
      return;
    }
    if (showBadgesModal) {
      setShowBadgesModal(false);
      return;
    }
    if (dialogue) {
      setDialogue(null);
      return;
    }
    if (showInventory) {
      setShowInventory(false);
      return;
    }
    if (showWorldMap) {
      setShowWorldMap(false);
      return;
    }
    setPaused((p) => !p);
  }, [
    activeMission,
    dialogue,
    showBadgesModal,
    showBuilder,
    showInventory,
    showMinigames,
    showMissionLog,
    showWorldMap,
  ]);

  if (inCharacterCreator || !save.character) {
    return (
      <CharacterCreator
        defaultStudentName={studentName}
        existingSave={save}
        onStartGame={handleStartFromCreator}
        onExitToApp={onExitGame}
      />
    );
  }

  const levelInfo = computeLevelFromXp(save.xp);
  const xpPct = Math.min(100, Math.round((levelInfo.currentLevelXp / levelInfo.nextLevelXp) * 100));
  const currentMap = GAME_MAPS[livePos.mapId];
  const currentZone = currentMap.isInterior
    ? ZONE_REGIONS.find((z) => z.id === currentMap.zoneId) ?? ZONE_REGIONS[0]
    : getZoneAtOverworldTile(Math.floor(livePos.x), Math.floor(livePos.y));

  const setTouchDir = (dir: keyof TouchInputState, active: boolean) => {
    touchInputRef.current[dir] = active;
  };

  const triggerAction = () => {
    if (dialogue) {
      handleAdvanceDialogue();
    } else {
      interactSignalRef.current += 1;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#074D2A] flex flex-col select-none overflow-hidden">
      {/* TOP HUD BAR */}
      <header className="bg-[#FDFCE6] border-b-2 border-[#92400E] px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Left: Player Level, XP, Energy, Coins */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 rounded-lg bg-[#0B6E3D] text-[#FDFCE6] font-mono tabular-nums text-xs font-extrabold">
              Nv. {levelInfo.level}
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 leading-tight">
                {save.character.name}
              </p>
              <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden mt-0.5" title={`XP: ${levelInfo.currentLevelXp}/${levelInfo.nextLevelXp}`}>
                <div
                  className="h-full bg-[#D97706] transition-all"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Energy Meter */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1">
            <BatteryCharging className="w-4 h-4 text-[#15803D]" />
            <div className="w-16 sm:w-20 h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  save.energy > 35 ? 'bg-[#15803D]' : 'bg-[#DC2626]'
                }`}
                style={{ width: `${save.energy}%` }}
              />
            </div>
            <span className="font-mono tabular-nums text-xs font-bold text-slate-800">
              {save.energy}
            </span>
          </div>

          {/* Coins */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1">
            <Coins className="w-4 h-4 text-[#D97706]" />
            <span className="font-mono tabular-nums text-xs font-extrabold text-slate-900">
              {save.coins}
            </span>
          </div>

          {/* Current Zone Name */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-[#074D2A]">
            <Compass className="w-4 h-4" />
            <span>
              {currentMap.isInterior ? currentMap.name : currentZone.name}
            </span>
          </div>
        </div>

        {/* Right: Stage 3 Activity Buttons + Audio, Touch toggle, Inventory, Pause, Exit */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setShowMissionLog(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#0B6E3D] hover:bg-[#074D2A] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <ScrollText className="w-4 h-4" />
            <span>Misiones</span>
            <span className="font-mono tabular-nums">({save.completedMissions.length}/8)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setShowBuilder(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-emerald-50 border border-[#0B6E3D] hover:bg-emerald-100 text-[#074D2A] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Hammer className="w-4 h-4" />
            <span className="hidden md:inline">Construir</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setShowMinigames(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-amber-50 border border-[#D97706] hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="w-4 h-4" />
            <span className="hidden md:inline">Minijuegos</span>
            <span className="font-mono tabular-nums">({save.completedMinigames.length}/7)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setShowBadgesModal(true);
            }}
            title="Medallas, insignias y logros"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Award className="w-4 h-4 text-[#D97706]" />
            <span className="font-mono tabular-nums">{save.earnedGameBadges.length}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleAudio('musicEnabled')}
            title={save.musicEnabled ? 'Silenciar música' : 'Activar música'}
            className={`p-2 rounded-lg border text-xs font-bold cursor-pointer ${
              save.musicEnabled
                ? 'bg-emerald-50 border-[#0B6E3D] text-[#0B6E3D]'
                : 'bg-white border-slate-300 text-slate-500'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => toggleAudio('soundEnabled')}
            title={save.soundEnabled ? 'Silenciar efectos' : 'Activar efectos'}
            className={`p-2 rounded-lg border text-xs font-bold cursor-pointer ${
              save.soundEnabled
                ? 'bg-emerald-50 border-[#0B6E3D] text-[#0B6E3D]'
                : 'bg-white border-slate-300 text-slate-500'
            }`}
          >
            {save.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowTouchPad((t) => !t)}
            title="Mostrar u ocultar controles táctiles"
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border text-xs font-bold cursor-pointer ${
              showTouchPad
                ? 'bg-emerald-50 border-[#0B6E3D] text-[#0B6E3D]'
                : 'bg-white border-slate-300 text-slate-600'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setShowInventory((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Backpack className="w-4 h-4" />
            <span className="hidden lg:inline">Mochila</span>
            <span className="font-mono tabular-nums">({save.inventory.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setPaused((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Pause className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.stopMusic();
              onExitGame();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </header>

      {/* MAIN GAME VIEWPORT */}
      <div className="relative flex-1 overflow-hidden">
        <MechanicValleyCanvas
          character={save.character}
          initialMapId={spawnTarget.mapId}
          initialX={spawnTarget.x}
          initialY={spawnTarget.y}
          initialDir={spawnTarget.dir}
          transitionNonce={spawnTarget.nonce}
          collectedObjectIds={save.collectedObjectIds}
          completedMissions={save.completedMissions}
          paused={
            paused ||
            showInventory ||
            showWorldMap ||
            showMissionLog ||
            showBadgesModal ||
            Boolean(activeMission) ||
            showBuilder ||
            showMinigames
          }
          dialogueOpen={Boolean(dialogue)}
          touchInputRef={touchInputRef}
          interactSignalRef={interactSignalRef}
          onPlayerMoveSave={handlePlayerMoveSave}
          onZoneChange={handleZoneChange}
          onEnterDoor={handleEnterDoor}
          onInteractNpc={handleInteractNpc}
          onInteractObject={handleInteractObject}
          onNearbyPromptChange={setNearbyPrompt}
          onTogglePause={handleTogglePause}
        />

        {/* Top-Left Zone & Controls Hint Pill */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          <div className="bg-[#FDFCE6]/95 border-2 border-[#92400E] rounded-xl px-3 py-1.5 shadow-sm">
            <p className="text-[11px] font-bold text-[#0B6E3D]">
              {currentMap.isInterior ? 'Interior · ' : ''}
              {currentMap.isInterior ? currentMap.name : currentZone.name}
            </p>
            <p className="text-[10px] text-slate-600 hidden sm:block">
              WASD / Flechas: mover · E / Espacio: interactuar
            </p>
          </div>
        </div>

        {/* Top-Right Minimap Widget */}
        <div className="absolute top-3 right-3 z-10">
          <MinimapWidget
            mapId={livePos.mapId}
            playerX={livePos.x}
            playerY={livePos.y}
            discoveredZones={save.discoveredZones}
            onClickMap={() => {
              soundEngine.playUiClick();
              setShowWorldMap(true);
            }}
          />
        </div>

        {/* Toast Notification Banner */}
        {toastMsg && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-20 max-w-md w-[90%] bg-[#074D2A] border-2 border-[#FDE047] text-[#FDFCE6] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-center shadow-lg">
            {toastMsg}
          </div>
        )}

        {/* Active Nearby Interaction Banner (center bottom, when no dialogue) */}
        {nearbyPrompt &&
          !dialogue &&
          !paused &&
          !showInventory &&
          !showWorldMap &&
          !showMissionLog &&
          !showBadgesModal &&
          !activeMission &&
          !showBuilder &&
          !showMinigames && (
          <div className="absolute bottom-28 sm:bottom-6 left-1/2 -translate-x-1/2 z-10">
            <button
              type="button"
              onClick={triggerAction}
              className="px-4 py-2 rounded-xl bg-[#FDFCE6] border-2 border-[#0B6E3D] text-[#074D2A] text-xs font-extrabold shadow-md hover:bg-emerald-50 cursor-pointer whitespace-nowrap"
            >
              [E] {nearbyPrompt.label}
            </button>
          </div>
        )}

        {/* NPC Dialogue Modal (Stardew-style bottom panel) */}
        {dialogue && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-3xl bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl p-4 sm:p-5 shadow-2xl">
            <div className="flex items-start gap-4">
              <NpcPortraitCanvas npc={dialogue.npc} />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-[#074D2A]">
                      {dialogue.npc.name}
                    </h2>
                    <p className="text-xs font-semibold text-[#D97706]">{dialogue.npc.role}</p>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {dialogue.step + 1} / 3
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-white border border-[#D6A665]/50 rounded-xl p-3">
                  {dialogue.step === 0
                    ? dialogue.npc.greeting
                    : dialogue.step === 1
                      ? dialogue.npc.roleExplanation
                      : dialogue.npc.educationalClue}
                </p>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDialogue(null)}
                    className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={handleAdvanceDialogue}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {dialogue.step < 2 ? 'Siguiente [E]' : '¡Entendido!'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TOUCH CONTROLS (D-Pad + Action Button for Mobile/Tablet) */}
        {showTouchPad &&
          !dialogue &&
          !paused &&
          !showInventory &&
          !showWorldMap &&
          !showMissionLog &&
          !showBadgesModal &&
          !activeMission &&
          !showBuilder &&
          !showMinigames && (
          <>
            <div className="absolute bottom-4 left-4 z-20 grid grid-cols-3 gap-1 w-32 h-32 touch-none opacity-90">
              <div />
              <button
                type="button"
                aria-label="Mover arriba"
                onPointerDown={() => setTouchDir('up', true)}
                onPointerUp={() => setTouchDir('up', false)}
                onPointerLeave={() => setTouchDir('up', false)}
                onPointerCancel={() => setTouchDir('up', false)}
                className="bg-[#FDFCE6]/90 border-2 border-[#92400E] rounded-lg flex items-center justify-center text-sm font-extrabold text-[#074D2A] active:bg-emerald-200 cursor-pointer"
              >
                ▲
              </button>
              <div />
              <button
                type="button"
                aria-label="Mover izquierda"
                onPointerDown={() => setTouchDir('left', true)}
                onPointerUp={() => setTouchDir('left', false)}
                onPointerLeave={() => setTouchDir('left', false)}
                onPointerCancel={() => setTouchDir('left', false)}
                className="bg-[#FDFCE6]/90 border-2 border-[#92400E] rounded-lg flex items-center justify-center text-sm font-extrabold text-[#074D2A] active:bg-emerald-200 cursor-pointer"
              >
                ◀
              </button>
              <div className="bg-[#92400E]/20 rounded-lg" />
              <button
                type="button"
                aria-label="Mover derecha"
                onPointerDown={() => setTouchDir('right', true)}
                onPointerUp={() => setTouchDir('right', false)}
                onPointerLeave={() => setTouchDir('right', false)}
                onPointerCancel={() => setTouchDir('right', false)}
                className="bg-[#FDFCE6]/90 border-2 border-[#92400E] rounded-lg flex items-center justify-center text-sm font-extrabold text-[#074D2A] active:bg-emerald-200 cursor-pointer"
              >
                ▶
              </button>
              <div />
              <button
                type="button"
                aria-label="Mover abajo"
                onPointerDown={() => setTouchDir('down', true)}
                onPointerUp={() => setTouchDir('down', false)}
                onPointerLeave={() => setTouchDir('down', false)}
                onPointerCancel={() => setTouchDir('down', false)}
                className="bg-[#FDFCE6]/90 border-2 border-[#92400E] rounded-lg flex items-center justify-center text-sm font-extrabold text-[#074D2A] active:bg-emerald-200 cursor-pointer"
              >
                ▼
              </button>
              <div />
            </div>

            <button
              type="button"
              onClick={triggerAction}
              className="absolute bottom-6 right-5 z-20 w-20 h-20 rounded-2xl bg-[#D97706]/95 border-4 border-[#FDFCE6] text-white font-extrabold text-xs shadow-lg active:scale-95 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <span className="text-base leading-none">E</span>
              <span>Acción</span>
            </button>
          </>
        )}

        {/* INVENTORY MODAL */}
        {showInventory && (
          <div className="absolute inset-0 z-30 bg-slate-900/60 flex items-center justify-center p-4">
            <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#D6A665] pb-3">
                <div className="flex items-center gap-2">
                  <Backpack className="w-5 h-5 text-[#D97706]" />
                  <h2 className="text-lg font-extrabold text-[#074D2A]">
                    Mochila de {save.character.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInventory(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {save.inventory.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-300 rounded-xl p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sm text-slate-900">{item.name}</strong>
                        <span className="font-mono tabular-nums text-xs font-bold text-[#0B6E3D]">
                          x{item.quantity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{item.description}</p>
                    </div>
                    {item.energyRestore && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPickup();
                          useInventoryItem(item.id);
                          showToast(`Usaste ${item.name} (+${item.energyRestore} energía)`);
                        }}
                        className="w-full py-1.5 rounded-lg bg-[#0B6E3D] text-white text-xs font-bold hover:bg-[#074D2A] cursor-pointer"
                      >
                        Usar (+{item.energyRestore} energía)
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* WORLD MAP MODAL */}
        {showWorldMap && (
          <div className="absolute inset-0 z-30 bg-slate-900/60 flex items-center justify-center p-4">
            <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-3xl w-full p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#D6A665] pb-3">
                <div className="flex items-center gap-2">
                  <MapIcon className="w-5 h-5 text-[#0B6E3D]" />
                  <h2 className="text-lg font-extrabold text-[#074D2A]">
                    Mapa de Mechanic Valley ({save.discoveredZones.length}/8 zonas)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWorldMap(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ZONE_REGIONS.map((z) => {
                  const found = save.discoveredZones.includes(z.id);
                  const isHere = currentZone.id === z.id;
                  return (
                    <div
                      key={z.id}
                      className={`rounded-xl border-2 p-3.5 ${
                        isHere
                          ? 'bg-emerald-50 border-[#0B6E3D]'
                          : found
                            ? 'bg-white border-slate-200'
                            : 'bg-slate-100 border-slate-200 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sm text-slate-900">{z.name}</strong>
                        {isHere ? (
                          <span className="text-[11px] font-bold text-[#0B6E3D]">Estás aquí</span>
                        ) : found ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <span className="text-[11px] text-slate-500">Por descubrir</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{z.subtitle}</p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700">
                <strong className="text-[#074D2A]">Habitantes del Valle ({save.talkedNpcIds.length}/5):</strong>{' '}
                {WORLD_NPCS.map((n) => `${n.name} (${n.role})`).join(' · ')}
              </div>
            </div>
          </div>
        )}

        {/* PAUSE MODAL */}
        {paused && (
          <div className="absolute inset-0 z-30 bg-slate-900/70 flex items-center justify-center p-4">
            <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-md w-full p-6 space-y-4 text-center">
              <h2 className="text-2xl font-extrabold text-[#074D2A]">Juego en Pausa</h2>
              <p className="text-xs text-slate-600">
                Tu progreso se guarda automáticamente en tu cuenta CASD ({save.discoveredZones.length}/8
                zonas · Nv. {levelInfo.level} · {save.coins} monedas).
              </p>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="w-full py-3 rounded-xl bg-[#0B6E3D] text-white text-sm font-bold hover:bg-[#074D2A] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Continuar explorando
                </button>

                <button
                  type="button"
                  onClick={() => {
                    saveLocation(livePos.mapId, livePos.x, livePos.y, save.location.direction);
                    showToast('¡Partida guardada en tu perfil estudiantil!');
                    setPaused(false);
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Guardar partida ahora
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaused(false);
                    setInCharacterCreator(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCog className="w-4 h-4" />
                  Cambiar apariencia de personaje
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetGameSave(true);
                    setLivePos({ mapId: 'pueblo', x: 24, y: 19 });
                    setSpawnTarget((s) => ({
                      mapId: 'pueblo',
                      x: 24,
                      y: 19,
                      dir: 'down',
                      nonce: s.nonce + 1,
                    }));
                    setPaused(false);
                    showToast('Partida reiniciada en la Plaza Central.');
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border border-red-200 text-xs font-bold text-[#DC2626] hover:bg-red-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reiniciar aventura del valle
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.stopMusic();
                    onExitGame();
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-900 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Salir del videojuego
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BITÁCORA DE 8 MISIONES EDUCATIVAS */}
        {showMissionLog && (
          <div className="absolute inset-0 z-30 bg-slate-900/65 flex items-center justify-center p-4">
            <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-4xl w-full p-5 sm:p-6 space-y-4 max-h-[88vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#D6A665] pb-3">
                <div className="flex items-center gap-2">
                  <ScrollText className="w-5 h-5 text-[#0B6E3D]" />
                  <div>
                    <h2 className="text-lg font-extrabold text-[#074D2A]">
                      Misiones de Mechanic Valley ({save.completedMissions.length}/8)
                    </h2>
                    <p className="text-xs text-slate-600">
                      Explora las estaciones con signo [!] en el mapa o inicia cualquier misión desbloqueada desde aquí.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMissionLog(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {MISSIONS_DATA.map((m) => {
                  const completed = save.completedMissions.includes(m.id);
                  const unlocked = isMissionUnlocked(m);
                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border-2 p-4 flex flex-col justify-between gap-3 ${
                        completed
                          ? 'bg-emerald-50/80 border-[#0B6E3D]/40'
                          : unlocked
                            ? 'bg-white border-amber-300'
                            : 'bg-slate-100 border-slate-200 opacity-85'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-[#D97706]">
                            Tema: {m.topic}
                          </span>
                          {completed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E3D]">
                              <CheckCircle2 className="w-4 h-4" /> Completada
                            </span>
                          ) : !unlocked ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                              <Lock className="w-3.5 h-3.5" /> Bloqueada
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-[#B45309]">Disponible</span>
                          )}
                        </div>
                        <h3 className="text-sm font-extrabold text-slate-900">{m.title}</h3>
                        <p className="text-xs text-slate-600">
                          Ubicación: <strong>{m.locationLabel}</strong> · Solicita: {m.npcName}
                        </p>
                        {!unlocked && m.unlockLabel && (
                          <p className="text-[11px] font-semibold text-amber-800 pt-0.5">
                            Requisito: {m.unlockLabel}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono text-xs font-bold text-slate-700">
                          +{m.rewardXp} XP · +{m.rewardCoins} monedas
                        </span>
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => openMissionIfUnlocked(m.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                            !unlocked
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              : completed
                                ? 'bg-white border border-[#0B6E3D] text-[#0B6E3D] hover:bg-emerald-50'
                                : 'bg-[#0B6E3D] text-white hover:bg-[#074D2A]'
                          }`}
                        >
                          {completed ? 'Repasar misión' : unlocked ? 'Iniciar misión' : 'Bloqueada'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* REWARDS, MEDALS, BADGES & ACHIEVEMENTS MODAL */}
        {showBadgesModal && (
          <div className="absolute inset-0 z-30 bg-slate-900/65 flex items-center justify-center p-4">
            <div className="bg-[#FDFCE6] border-4 border-[#92400E] rounded-2xl max-w-4xl w-full p-5 sm:p-6 space-y-4 max-h-[88vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#D6A665] pb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#D97706]" />
                  <div>
                    <h2 className="text-lg font-extrabold text-[#074D2A]">
                      Recompensas y Logros del Valle ({save.earnedGameBadges.length}/{GAME_BADGES.length})
                    </h2>
                    <p className="text-xs text-slate-600">
                      Nivel {levelInfo.level} · {save.xp} XP · {save.coins} monedas ·{' '}
                      {save.completedMissions.length}/8 misiones · {save.completedConstructions.length}/3 construcciones · {save.completedMinigames.length}/7 minijuegos
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBadgesModal(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {GAME_BADGES.map((b) => {
                  const earned = save.earnedGameBadges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl border-2 p-3.5 space-y-1 ${
                        earned
                          ? 'bg-white border-[#0B6E3D]/40'
                          : 'bg-slate-100 border-slate-200 opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">
                          {b.kind}
                        </span>
                        {earned ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0B6E3D]" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900">{b.title}</h3>
                      <p className="text-xs text-slate-600">{b.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3 ACTIVE MISSION MODAL */}
        {activeMission && (
          <MissionModal
            mission={activeMission}
            alreadyCompleted={save.completedMissions.includes(activeMission.id)}
            onClose={() => setActiveMission(null)}
            onCompleteMission={handleCompleteMission}
          />
        )}

        {/* STAGE 3 WORKSHOP BUILDER MODAL */}
        {showBuilder && (
          <WorkshopBuilderModal
            completedConstructions={save.completedConstructions}
            onClose={() => setShowBuilder(false)}
            onCompleteConstruction={handleCompleteConstruction}
          />
        )}

        {/* STAGE 3 MINIGAMES ARCADE MODAL */}
        {showMinigames && (
          <ValleyMinigamesModal
            completedMinigames={save.completedMinigames}
            onClose={() => setShowMinigames(false)}
            onCompleteMinigame={handleCompleteMinigame}
          />
        )}
      </div>
    </div>
  );
}
