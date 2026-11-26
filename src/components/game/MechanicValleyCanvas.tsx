import { useEffect, useRef } from 'react';
import {
  drawCharacterSprite,
  drawNpcSprite,
  drawTile,
  drawWorldObject,
} from '../../game/pixelSprites';
import { soundEngine } from '../../game/soundEngine';
import {
  GAME_MAPS,
  SOLID_TILES,
  TILE_SIZE,
  WORLD_NPCS,
  WORLD_OBJECTS,
  getZoneAtOverworldTile,
} from '../../game/worldData';
import {
  CharacterConfig,
  Direction,
  DoorPortal,
  MapId,
  MissionId,
  WorldNpc,
  WorldObject,
  ZoneId,
} from '../../types/game';

export interface TouchInputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export interface NearbyPrompt {
  label: string;
  actionType: 'npc' | 'door' | 'object';
}

interface MechanicValleyCanvasProps {
  character: CharacterConfig;
  initialMapId: MapId;
  initialX: number;
  initialY: number;
  initialDir: Direction;
  transitionNonce: number;
  collectedObjectIds: string[];
  completedMissions?: MissionId[];
  paused: boolean;
  dialogueOpen: boolean;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  interactSignalRef: React.MutableRefObject<number>;
  onPlayerMoveSave: (mapId: MapId, x: number, y: number, dir: Direction) => void;
  onZoneChange: (zoneId: ZoneId) => void;
  onEnterDoor: (door: DoorPortal) => void;
  onInteractNpc: (npc: WorldNpc) => void;
  onInteractObject: (obj: WorldObject) => void;
  onNearbyPromptChange: (prompt: NearbyPrompt | null) => void;
  onTogglePause: () => void;
}

const OVERWORLD_LABELS: { x: number; y: number; text: string }[] = [
  { x: 8, y: 12.6, text: 'Taller de Inventores' },
  { x: 23.5, y: 14.5, text: 'Plaza Central' },
  { x: 39.5, y: 12.6, text: 'Fábrica de Engranajes' },
  { x: 8, y: 1.6, text: 'Mina de las Poleas' },
  { x: 23.5, y: 1.6, text: 'Laboratorio CASD' },
  { x: 40.5, y: 2.3, text: 'Montaña Plano Inclinado' },
  { x: 8.5, y: 24.6, text: 'Bosque de las Palancas' },
  { x: 39.5, y: 24.6, text: 'Granja Mecánica' },
];

export function MechanicValleyCanvas({
  character,
  initialMapId,
  initialX,
  initialY,
  initialDir,
  transitionNonce,
  collectedObjectIds,
  completedMissions = [],
  paused,
  dialogueOpen,
  touchInputRef,
  interactSignalRef,
  onPlayerMoveSave,
  onZoneChange,
  onEnterDoor,
  onInteractNpc,
  onInteractObject,
  onNearbyPromptChange,
  onTogglePause,
}: MechanicValleyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());

  const playerRef = useRef({
    mapId: initialMapId,
    x: initialX,
    y: initialY,
    dir: initialDir,
    walkTimer: 0,
    walkPhase: 0,
    isMoving: false,
    stepSoundTimer: 0,
    portalCooldownMs: 0,
    saveTimerMs: 0,
  });

  // Only sync player position on explicit transitions (door enter/exit or reset)
  useEffect(() => {
    playerRef.current.mapId = initialMapId;
    playerRef.current.x = initialX;
    playerRef.current.y = initialY;
    playerRef.current.dir = initialDir;
    playerRef.current.portalCooldownMs = 650;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transitionNonce]);

  // Keep latest callbacks in refs to avoid restarting the RAF loop
  const callbacksRef = useRef({
    onPlayerMoveSave,
    onZoneChange,
    onEnterDoor,
    onInteractNpc,
    onInteractObject,
    onNearbyPromptChange,
    onTogglePause,
  });
  callbacksRef.current = {
    onPlayerMoveSave,
    onZoneChange,
    onEnterDoor,
    onInteractNpc,
    onInteractObject,
    onNearbyPromptChange,
    onTogglePause,
  };

  const stateFlagsRef = useRef({
    paused,
    dialogueOpen,
    collectedObjectIds,
    completedMissions,
    character,
  });
  stateFlagsRef.current = {
    paused,
    dialogueOpen,
    collectedObjectIds,
    completedMissions,
    character,
  };

  const lastInteractSignalRef = useRef<number>(interactSignalRef.current);
  const lastPromptKeyRef = useRef<string>('');
  const lastZoneRef = useRef<ZoneId>('plaza');

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === 'escape' || k === 'p') {
        callbacksRef.current.onTogglePause();
        return;
      }
      if (k === 'e' || k === ' ' || k === 'enter') {
        if (!e.repeat) {
          interactSignalRef.current += 1;
        }
        return;
      }
      keysRef.current.add(k);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const onBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [interactSignalRef]);

  // Main 60fps Game Loop
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const isWalkableRect = (cx: number, cy: number, mapId: MapId): boolean => {
      const map = GAME_MAPS[mapId];
      const hw = 0.28; // half width in tiles
      const hh = 0.22; // half height around feet
      const fy = cy + 0.14; // feet center slightly below sprite center
      const corners = [
        [cx - hw, fy - hh],
        [cx + hw, fy - hh],
        [cx - hw, fy + hh],
        [cx + hw, fy + hh],
      ];

      for (const [px, py] of corners) {
        const tx = Math.floor(px);
        const ty = Math.floor(py);
        if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
        const tile = map.tiles[ty][tx];
        if (SOLID_TILES.has(tile)) return false;

        // Solid world objects on this map
        const hitObj = WORLD_OBJECTS.some(
          (o) =>
            o.mapId === mapId &&
            o.solid &&
            !stateFlagsRef.current.collectedObjectIds.includes(o.id) &&
            o.tileX === tx &&
            o.tileY === ty
        );
        if (hitObj) return false;

        // NPC collision box
        const hitNpc = WORLD_NPCS.some(
          (n) => n.mapId === mapId && n.tileX === tx && n.tileY === ty
        );
        if (hitNpc) return false;
      }
      return true;
    };

    const findNearestInteraction = (
      px: number,
      py: number,
      mapId: MapId
    ):
      | { kind: 'npc'; npc: WorldNpc; label: string }
      | { kind: 'door'; door: DoorPortal; label: string }
      | { kind: 'object'; obj: WorldObject; label: string }
      | null => {
      const map = GAME_MAPS[mapId];

      // 1. Check NPCs within 1.5 tiles
      let bestNpc: { npc: WorldNpc; dist: number } | null = null;
      for (const npc of WORLD_NPCS) {
        if (npc.mapId !== mapId) continue;
        const d = Math.hypot(npc.tileX + 0.5 - px, npc.tileY + 0.5 - py);
        if (d < 1.55 && (!bestNpc || d < bestNpc.dist)) {
          bestNpc = { npc, dist: d };
        }
      }
      if (bestNpc) {
        return { kind: 'npc', npc: bestNpc.npc, label: `Hablar con ${bestNpc.npc.name}` };
      }

      // 2. Check Doors within 1.35 tiles
      let bestDoor: { door: DoorPortal; dist: number } | null = null;
      for (const door of map.doors) {
        const d = Math.hypot(door.tileX + 0.5 - px, door.tileY + 0.5 - py);
        if (d < 1.35 && (!bestDoor || d < bestDoor.dist)) {
          bestDoor = { door, dist: d };
        }
      }
      if (bestDoor) {
        return { kind: 'door', door: bestDoor.door, label: bestDoor.door.label };
      }

      // 3. Check Collectible or Interactive Objects within 1.45 tiles
      let bestObj: { obj: WorldObject; dist: number } | null = null;
      for (const obj of WORLD_OBJECTS) {
        if (obj.mapId !== mapId) continue;
        if (
          obj.kind === 'collectible' &&
          stateFlagsRef.current.collectedObjectIds.includes(obj.id)
        ) {
          continue;
        }
        const d = Math.hypot(obj.tileX + 0.5 - px, obj.tileY + 0.5 - py);
        if (d < 1.45 && (!bestObj || d < bestObj.dist)) {
          bestObj = { obj, dist: d };
        }
      }
      if (bestObj) {
        const prefix = bestObj.obj.missionId
          ? 'Misión'
          : bestObj.obj.opensBuilder
            ? 'Abrir Constructor'
            : bestObj.obj.kind === 'collectible'
              ? 'Recoger'
              : bestObj.obj.kind === 'sign'
                ? 'Leer'
                : 'Examinar';
        return {
          kind: 'object',
          obj: bestObj.obj,
          label: `${prefix}: ${bestObj.obj.label}`,
        };
      }

      return null;
    };

    const tick = (now: number) => {
      const dtMs = Math.min(40, now - lastTime);
      const dt = dtMs / 1000;
      lastTime = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const parent = canvas.parentElement;
        if (parent) {
          const targetW = parent.clientWidth;
          const targetH = parent.clientHeight;
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
        }

        const p = playerRef.current;
        const map = GAME_MAPS[p.mapId];
        const flags = stateFlagsRef.current;

        if (p.portalCooldownMs > 0) {
          p.portalCooldownMs = Math.max(0, p.portalCooldownMs - dtMs);
        }

        // Update player movement when active
        if (!flags.paused && !flags.dialogueOpen) {
          let dx = 0;
          let dy = 0;
          const keys = keysRef.current;
          const touch = touchInputRef.current;

          if (keys.has('w') || keys.has('arrowup') || touch.up) dy -= 1;
          if (keys.has('s') || keys.has('arrowdown') || touch.down) dy += 1;
          if (keys.has('a') || keys.has('arrowleft') || touch.left) dx -= 1;
          if (keys.has('d') || keys.has('arrowright') || touch.right) dx += 1;

          if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy);
            dx /= len;
            dy /= len;

            if (Math.abs(dx) > Math.abs(dy)) {
              p.dir = dx > 0 ? 'right' : 'left';
            } else {
              p.dir = dy > 0 ? 'down' : 'up';
            }

            const speedTilesPerSec = 5.2;
            const nextX = p.x + dx * speedTilesPerSec * dt;
            const nextY = p.y + dy * speedTilesPerSec * dt;

            // Smooth corner-sliding collision (resolve X and Y separately)
            if (isWalkableRect(nextX, p.y, p.mapId)) {
              p.x = nextX;
            }
            if (isWalkableRect(p.x, nextY, p.mapId)) {
              p.y = nextY;
            }

            p.isMoving = true;
            p.walkTimer += dtMs;
            if (p.walkTimer > 130) {
              p.walkTimer = 0;
              p.walkPhase = (p.walkPhase + 1) % 4;
            }
            p.stepSoundTimer += dtMs;
            if (p.stepSoundTimer > 290) {
              p.stepSoundTimer = 0;
              soundEngine.playStep();
            }

            p.saveTimerMs += dtMs;
            if (p.saveTimerMs > 900) {
              p.saveTimerMs = 0;
              callbacksRef.current.onPlayerMoveSave(p.mapId, p.x, p.y, p.dir);
            }
          } else {
            if (p.isMoving) {
              callbacksRef.current.onPlayerMoveSave(p.mapId, p.x, p.y, p.dir);
            }
            p.isMoving = false;
            p.walkPhase = 0;
          }

          // Zone discovery detection
          const currentZone = map.isInterior
            ? map.zoneId
            : getZoneAtOverworldTile(Math.floor(p.x), Math.floor(p.y)).id;
          if (currentZone !== lastZoneRef.current) {
            lastZoneRef.current = currentZone;
            callbacksRef.current.onZoneChange(currentZone);
          }

          // Auto-enter door if standing directly on door_mat tile
          if (p.portalCooldownMs <= 0) {
            const tx = Math.floor(p.x);
            const ty = Math.floor(p.y);
            const steppedDoor = map.doors.find((d) => d.tileX === tx && d.tileY === ty);
            if (steppedDoor) {
              p.portalCooldownMs = 700;
              callbacksRef.current.onEnterDoor(steppedDoor);
            }
          }

          // Interaction prompt calculation
          const nearest = findNearestInteraction(p.x, p.y, p.mapId);
          const promptKey = nearest ? `${nearest.kind}:${nearest.label}` : '';
          if (promptKey !== lastPromptKeyRef.current) {
            lastPromptKeyRef.current = promptKey;
            callbacksRef.current.onNearbyPromptChange(
              nearest ? { label: nearest.label, actionType: nearest.kind } : null
            );
          }

          // Handle explicit Interact trigger (E / Space / Touch Button)
          if (interactSignalRef.current !== lastInteractSignalRef.current) {
            lastInteractSignalRef.current = interactSignalRef.current;
            if (nearest) {
              if (nearest.kind === 'npc') {
                callbacksRef.current.onInteractNpc(nearest.npc);
              } else if (nearest.kind === 'door' && p.portalCooldownMs <= 0) {
                p.portalCooldownMs = 700;
                callbacksRef.current.onEnterDoor(nearest.door);
              } else if (nearest.kind === 'object') {
                callbacksRef.current.onInteractObject(nearest.obj);
              }
            }
          }
        } else {
          // Consume interact signals cleanly during pause/dialogue
          lastInteractSignalRef.current = interactSignalRef.current;
        }

        // === RENDER SCENE ===
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const viewW = canvas.width;
          const viewH = canvas.height;
          const zoom = viewW < 640 ? 2.5 : 3;

          ctx.fillStyle = map.isInterior ? '#1E293B' : '#14532D';
          ctx.fillRect(0, 0, viewW, viewH);

          const mapPixelW = map.width * TILE_SIZE;
          const mapPixelH = map.height * TILE_SIZE;
          const playerPx = p.x * TILE_SIZE;
          const playerPy = p.y * TILE_SIZE;

          const visibleTilesW = viewW / zoom;
          const visibleTilesH = viewH / zoom;

          let camX = playerPx - visibleTilesW / 2;
          let camY = playerPy - visibleTilesH / 2;

          if (mapPixelW <= visibleTilesW) {
            camX = -(visibleTilesW - mapPixelW) / 2;
          } else {
            camX = Math.max(0, Math.min(mapPixelW - visibleTilesW, camX));
          }

          if (mapPixelH <= visibleTilesH) {
            camY = -(visibleTilesH - mapPixelH) / 2;
          } else {
            camY = Math.max(0, Math.min(mapPixelH - visibleTilesH, camY));
          }

          ctx.save();
          ctx.scale(zoom, zoom);
          ctx.translate(-Math.round(camX), -Math.round(camY));

          // Visible tile culling
          const startCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
          const endCol = Math.min(map.width - 1, Math.ceil((camX + visibleTilesW) / TILE_SIZE) + 1);
          const startRow = Math.max(0, Math.floor(camY / TILE_SIZE) - 1);
          const endRow = Math.min(map.height - 1, Math.ceil((camY + visibleTilesH) / TILE_SIZE) + 1);

          for (let ty = startRow; ty <= endRow; ty++) {
            for (let tx = startCol; tx <= endCol; tx++) {
              drawTile(ctx, map.tiles[ty][tx], tx * TILE_SIZE, ty * TILE_SIZE, tx, ty, now);
            }
          }

          // Collect Y-sorted dynamic entities (objects, NPCs, player)
          type RenderEntity = { sortY: number; draw: () => void };
          const entities: RenderEntity[] = [];

          for (const obj of WORLD_OBJECTS) {
            if (obj.mapId !== p.mapId) continue;
            if (obj.kind === 'collectible' && flags.collectedObjectIds.includes(obj.id)) {
              continue;
            }
            entities.push({
              sortY: (obj.tileY + 1) * TILE_SIZE,
              draw: () => {
                drawWorldObject(ctx, obj, obj.tileX * TILE_SIZE, obj.tileY * TILE_SIZE, now);
                if (obj.missionId) {
                  const done = flags.completedMissions.includes(obj.missionId);
                  const bob = Math.sin(now / 260) * 1.2;
                  const bx = obj.tileX * TILE_SIZE + 8;
                  const by = obj.tileY * TILE_SIZE - 4 + bob;
                  ctx.fillStyle = done ? '#15803D' : '#D97706';
                  ctx.fillRect(bx - 4, by - 6, 8, 8);
                  ctx.strokeStyle = '#FDFCE6';
                  ctx.lineWidth = 0.7;
                  ctx.strokeRect(bx - 4, by - 6, 8, 8);
                  ctx.fillStyle = '#FDFCE6';
                  ctx.font = 'bold 6px monospace';
                  ctx.textAlign = 'center';
                  ctx.fillText(done ? '✓' : '!', bx, by + 0.5);
                } else if (obj.opensBuilder) {
                  const bx = obj.tileX * TILE_SIZE + 8;
                  const by = obj.tileY * TILE_SIZE - 4;
                  ctx.fillStyle = '#0B6E3D';
                  ctx.fillRect(bx - 5, by - 6, 10, 7);
                  ctx.fillStyle = '#FDE047';
                  ctx.font = 'bold 5px monospace';
                  ctx.textAlign = 'center';
                  ctx.fillText('+', bx, by - 0.5);
                }
              },
            });
          }

          for (const npc of WORLD_NPCS) {
            if (npc.mapId !== p.mapId) continue;
            entities.push({
              sortY: (npc.tileY + 1) * TILE_SIZE,
              draw: () => drawNpcSprite(ctx, npc.tileX * TILE_SIZE, npc.tileY * TILE_SIZE, npc, now),
            });
          }

          entities.push({
            sortY: playerPy + 8,
            draw: () =>
              drawCharacterSprite(
                ctx,
                Math.round(playerPx - 8),
                Math.round(playerPy - 8),
                flags.character,
                p.dir,
                p.walkPhase,
                p.isMoving
              ),
          });

          entities.sort((a, b) => a.sortY - b.sortY);
          for (const ent of entities) {
            ent.draw();
          }

          // Overworld pixel landmark signs above buildings/zones
          if (!map.isInterior) {
            ctx.font = 'bold 5.5px sans-serif';
            ctx.textAlign = 'center';
            for (const lbl of OVERWORLD_LABELS) {
              const lx = lbl.x * TILE_SIZE;
              const ly = lbl.y * TILE_SIZE;
              const metrics = ctx.measureText(lbl.text);
              const boxW = metrics.width + 8;
              ctx.fillStyle = 'rgba(7, 77, 42, 0.85)';
              ctx.fillRect(lx - boxW / 2, ly - 6, boxW, 9);
              ctx.fillStyle = '#FDFCE6';
              ctx.fillText(lbl.text, lx, ly + 0.5);
            }
          }

          // Floating [E] indicator on nearest interactable
          const nearest = findNearestInteraction(p.x, p.y, p.mapId);
          if (nearest) {
            const targetX =
              nearest.kind === 'npc'
                ? nearest.npc.tileX * TILE_SIZE + 8
                : nearest.kind === 'door'
                  ? nearest.door.tileX * TILE_SIZE + 8
                  : nearest.obj.tileX * TILE_SIZE + 8;
            const targetY =
              nearest.kind === 'npc'
                ? nearest.npc.tileY * TILE_SIZE - 12
                : nearest.kind === 'door'
                  ? nearest.door.tileY * TILE_SIZE - 6
                  : nearest.obj.tileY * TILE_SIZE - 6;

            ctx.fillStyle = '#0B6E3D';
            ctx.fillRect(targetX - 7, targetY - 6, 14, 9);
            ctx.strokeStyle = '#FDFCE6';
            ctx.lineWidth = 0.8;
            ctx.strokeRect(targetX - 7, targetY - 6, 14, 9);
            ctx.fillStyle = '#FDFCE6';
            ctx.font = 'bold 6px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('E', targetX, targetY + 0.5);
          }

          ctx.restore();
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [touchInputRef, interactSignalRef]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
