import { useCallback, useEffect, useRef, useState } from 'react';
import { getInMemoryAuthToken, syncStudentGameSave } from '../services/platformApi';
import {
  CharacterConfig,
  Direction,
  GameSaveState,
  InventoryItem,
  MapId,
  MinigameId,
  MissionId,
  ZoneId,
} from '../types/game';

export function xpForNextLevel(level: number): number {
  return level * 120;
}

export function computeLevelFromXp(xp: number): { level: number; currentLevelXp: number; nextLevelXp: number } {
  let lvl = 1;
  let remaining = xp;
  while (remaining >= xpForNextLevel(lvl)) {
    remaining -= xpForNextLevel(lvl);
    lvl += 1;
  }
  return {
    level: lvl,
    currentLevelXp: remaining,
    nextLevelXp: xpForNextLevel(lvl),
  };
}

const DEFAULT_SAVE: GameSaveState = {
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

function mergeSaveWithDefaults(parsed?: Partial<GameSaveState> | null): GameSaveState {
  if (!parsed) return DEFAULT_SAVE;
  return {
    ...DEFAULT_SAVE,
    ...parsed,
    location: parsed.location ?? DEFAULT_SAVE.location,
    inventory: Array.isArray(parsed.inventory) ? parsed.inventory : DEFAULT_SAVE.inventory,
    collectedObjectIds: Array.isArray(parsed.collectedObjectIds)
      ? parsed.collectedObjectIds
      : [],
    discoveredZones: Array.isArray(parsed.discoveredZones) ? parsed.discoveredZones : ['plaza'],
    talkedNpcIds: Array.isArray(parsed.talkedNpcIds) ? parsed.talkedNpcIds : [],
    openedDoorIds: Array.isArray(parsed.openedDoorIds) ? parsed.openedDoorIds : [],
    completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
    completedConstructions: Array.isArray(parsed.completedConstructions)
      ? parsed.completedConstructions
      : [],
    completedMinigames: Array.isArray(parsed.completedMinigames) ? parsed.completedMinigames : [],
    earnedGameBadges: Array.isArray(parsed.earnedGameBadges) ? parsed.earnedGameBadges : [],
  };
}

export function useMechanicValleySave(
  initialServerSave?: GameSaveState | null,
  onSaveChanged?: (nextSave: GameSaveState) => void
) {
  const [save, setSave] = useState<GameSaveState>(() => mergeSaveWithDefaults(initialServerSave));
  const syncTimerRef = useRef<number | null>(null);
  const firstMountRef = useRef(true);

  useEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }
    onSaveChanged?.(save);
    if (!getInMemoryAuthToken()) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      void syncStudentGameSave(save).catch(() => {});
    }, 650);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [save, onSaveChanged]);

  const setCharacter = useCallback((character: CharacterConfig) => {
    setSave((prev) => ({
      ...prev,
      character,
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const saveLocation = useCallback((mapId: MapId, x: number, y: number, direction: Direction) => {
    setSave((prev) => ({
      ...prev,
      location: { mapId, x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), direction },
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const discoverZone = useCallback(
    (zoneId: ZoneId): boolean => {
      if (save.discoveredZones.includes(zoneId)) return false;
      setSave((prev) => {
        if (prev.discoveredZones.includes(zoneId)) return prev;
        const nextXp = prev.xp + 30;
        const { level } = computeLevelFromXp(nextXp);
        return {
          ...prev,
          xp: nextXp,
          level,
          coins: prev.coins + 15,
          discoveredZones: [...prev.discoveredZones, zoneId],
          lastSavedAt: new Date().toISOString(),
        };
      });
      return true;
    },
    [save.discoveredZones]
  );

  const markDoorOpened = useCallback((doorId: string) => {
    setSave((prev) => {
      if (prev.openedDoorIds.includes(doorId)) return prev;
      return {
        ...prev,
        openedDoorIds: [...prev.openedDoorIds, doorId],
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const collectWorldItem = useCallback(
    (
      objectId: string,
      item: Omit<InventoryItem, 'quantity'>,
      rewardCoins = 10,
      rewardXp = 25
    ) => {
      setSave((prev) => {
        if (prev.collectedObjectIds.includes(objectId)) return prev;
        const existingIdx = prev.inventory.findIndex((i) => i.id === item.id);
        const nextInv = [...prev.inventory];
        if (existingIdx >= 0) {
          nextInv[existingIdx] = {
            ...nextInv[existingIdx],
            quantity: nextInv[existingIdx].quantity + 1,
          };
        } else {
          nextInv.push({ ...item, quantity: 1 });
        }

        const nextXp = prev.xp + rewardXp;
        const { level } = computeLevelFromXp(nextXp);
        return {
          ...prev,
          xp: nextXp,
          level,
          coins: prev.coins + rewardCoins,
          energy: Math.max(10, prev.energy - 2),
          inventory: nextInv,
          collectedObjectIds: [...prev.collectedObjectIds, objectId],
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const recordNpcTalk = useCallback((npcId: string, rewardCoins: number, rewardXp: number) => {
    setSave((prev) => {
      if (prev.talkedNpcIds.includes(npcId)) return prev;
      const nextXp = prev.xp + rewardXp;
      const { level } = computeLevelFromXp(nextXp);
      return {
        ...prev,
        xp: nextXp,
        level,
        coins: prev.coins + rewardCoins,
        talkedNpcIds: [...prev.talkedNpcIds, npcId],
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const restoreEnergy = useCallback((amount: number) => {
    setSave((prev) => ({
      ...prev,
      energy: Math.min(100, Math.max(0, prev.energy + amount)),
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const spendEnergy = useCallback((amount: number) => {
    setSave((prev) => ({
      ...prev,
      energy: Math.max(15, prev.energy - amount),
    }));
  }, []);

  const useInventoryItem = useCallback((itemId: string) => {
    setSave((prev) => {
      const target = prev.inventory.find((i) => i.id === itemId);
      if (!target || !target.energyRestore || target.quantity <= 0) return prev;
      const nextInv = prev.inventory
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      return {
        ...prev,
        energy: Math.min(100, prev.energy + target.energyRestore),
        inventory: nextInv,
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const toggleAudio = useCallback((key: 'soundEnabled' | 'musicEnabled') => {
    setSave((prev) => ({
      ...prev,
      [key]: !prev[key],
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const completeMissionReward = useCallback(
    (missionId: MissionId, xpReward: number, coinsReward: number, badgeIds: string[]) => {
      setSave((prev) => {
        const firstTime = !prev.completedMissions.includes(missionId);
        const nextMissions = firstTime
          ? [...prev.completedMissions, missionId]
          : prev.completedMissions;
        const nextBadges = [...prev.earnedGameBadges];
        badgeIds.forEach((b) => {
          if (!nextBadges.includes(b)) nextBadges.push(b);
        });
        if (nextMissions.length >= 4 && !nextBadges.includes('logro-explorador-activo')) {
          nextBadges.push('logro-explorador-activo');
        }
        if (nextMissions.length === 8 && !nextBadges.includes('logro-heroe-mechanic-valley')) {
          nextBadges.push('logro-heroe-mechanic-valley');
        }

        const gainedXp = firstTime ? xpReward : Math.round(xpReward * 0.25);
        const gainedCoins = firstTime ? coinsReward : Math.round(coinsReward * 0.25);
        const nextXp = prev.xp + gainedXp;
        const { level } = computeLevelFromXp(nextXp);

        return {
          ...prev,
          xp: nextXp,
          level,
          coins: prev.coins + gainedCoins,
          completedMissions: nextMissions,
          earnedGameBadges: nextBadges,
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const completeConstructionReward = useCallback(
    (challengeId: string, xpReward: number, coinsReward: number) => {
      setSave((prev) => {
        const firstTime = !prev.completedConstructions.includes(challengeId);
        const nextConstructions = firstTime
          ? [...prev.completedConstructions, challengeId]
          : prev.completedConstructions;
        const nextBadges = [...prev.earnedGameBadges];
        if (!nextBadges.includes('insignia-constructor-taller')) {
          nextBadges.push('insignia-constructor-taller');
        }
        if (nextConstructions.length >= 3 && !nextBadges.includes('logro-maestro-inventor')) {
          nextBadges.push('logro-maestro-inventor');
        }

        const gainedXp = firstTime ? xpReward : 20;
        const gainedCoins = firstTime ? coinsReward : 10;
        const nextXp = prev.xp + gainedXp;
        const { level } = computeLevelFromXp(nextXp);

        return {
          ...prev,
          xp: nextXp,
          level,
          coins: prev.coins + gainedCoins,
          completedConstructions: nextConstructions,
          earnedGameBadges: nextBadges,
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const completeMinigameReward = useCallback(
    (minigameId: MinigameId, xpReward: number, coinsReward: number) => {
      setSave((prev) => {
        const firstTime = !prev.completedMinigames.includes(minigameId);
        const nextMinigames = firstTime
          ? [...prev.completedMinigames, minigameId]
          : prev.completedMinigames;
        const nextBadges = [...prev.earnedGameBadges];
        if (nextMinigames.length >= 4 && !nextBadges.includes('insignia-mente-agil')) {
          nextBadges.push('insignia-mente-agil');
        }
        if (nextMinigames.length >= 7 && !nextBadges.includes('logro-campeon-minijuegos')) {
          nextBadges.push('logro-campeon-minijuegos');
        }

        const gainedXp = firstTime ? xpReward : 15;
        const gainedCoins = firstTime ? coinsReward : 10;
        const nextXp = prev.xp + gainedXp;
        const { level } = computeLevelFromXp(nextXp);

        return {
          ...prev,
          xp: nextXp,
          level,
          coins: prev.coins + gainedCoins,
          completedMinigames: nextMinigames,
          earnedGameBadges: nextBadges,
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const resetGameSave = useCallback((keepCharacter = false) => {
    setSave((prev) => ({
      ...DEFAULT_SAVE,
      character: keepCharacter ? prev.character : null,
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  return {
    save,
    setCharacter,
    saveLocation,
    discoverZone,
    markDoorOpened,
    collectWorldItem,
    recordNpcTalk,
    restoreEnergy,
    spendEnergy,
    useInventoryItem,
    toggleAudio,
    completeMissionReward,
    completeConstructionReward,
    completeMinigameReward,
    resetGameSave,
  };
}
