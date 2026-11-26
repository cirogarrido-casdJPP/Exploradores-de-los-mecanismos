import { useEffect, useRef } from 'react';
import { GAME_MAPS, ZONE_REGIONS } from '../../game/worldData';
import { MapId, TileType, ZoneId } from '../../types/game';

interface MinimapWidgetProps {
  mapId: MapId;
  playerX: number;
  playerY: number;
  discoveredZones: ZoneId[];
  onClickMap: () => void;
}

function getMinimapColor(tile: TileType): string {
  switch (tile) {
    case 'water':
      return '#38BDF8';
    case 'bridge':
      return '#A16207';
    case 'dirt':
    case 'ramp':
      return '#D6A665';
    case 'cobble':
    case 'floor_stone':
    case 'floor_lab':
      return '#CBD5E1';
    case 'roof_red':
      return '#DC2626';
    case 'roof_green':
      return '#0B6E3D';
    case 'roof_blue':
      return '#0284C7';
    case 'roof_slate':
      return '#475569';
    case 'tree':
      return '#15803D';
    case 'cliff':
      return '#6B7280';
    case 'farmland':
      return '#92400E';
    case 'door_mat':
      return '#F59E0B';
    default:
      return '#4ADE80';
  }
}

export function MinimapWidget({
  mapId,
  playerX,
  playerY,
  discoveredZones,
  onClickMap,
}: MinimapWidgetProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const map = GAME_MAPS[mapId];
    const scaleX = canvas.width / map.width;
    const scaleY = canvas.height / map.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        ctx.fillStyle = getMinimapColor(map.tiles[y][x]);
        ctx.fillRect(
          Math.floor(x * scaleX),
          Math.floor(y * scaleY),
          Math.ceil(scaleX),
          Math.ceil(scaleY)
        );
      }
    }

    // Fog overlay for undiscovered overworld zones
    if (mapId === 'pueblo') {
      for (const z of ZONE_REGIONS) {
        if (!discoveredZones.includes(z.id)) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
          ctx.fillRect(
            z.x1 * scaleX,
            z.y1 * scaleY,
            (z.x2 - z.x1 + 1) * scaleX,
            (z.y2 - z.y1 + 1) * scaleY
          );
        }
      }
    }

    // Player pulse-free crisp marker
    const px = playerX * scaleX;
    const py = playerY * scaleY;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px - 3, py - 3, 6, 6);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(px - 2, py - 2, 4, 4);
  }, [mapId, playerX, playerY, discoveredZones]);

  return (
    <button
      type="button"
      onClick={onClickMap}
      title="Abrir mapa completo del valle"
      className="group relative rounded-xl border-2 border-[#D6A665] bg-[#074D2A] p-1 shadow-md cursor-pointer hover:border-[#FDE047] transition-colors"
    >
      <canvas
        ref={canvasRef}
        width={144}
        height={108}
        className="w-[120px] h-[90px] sm:w-[144px] sm:h-[108px] rounded-lg block"
        style={{ imageRendering: 'pixelated' }}
      />
      <span className="block text-[10px] font-bold text-[#FDFCE6] text-center mt-0.5">
        Mapa ({discoveredZones.length}/8)
      </span>
    </button>
  );
}
