import { AppearanceId, CharacterConfig, Direction, TileType, WorldNpc, WorldObject } from '../types/game';

export const APPEARANCE_PRESETS: {
  id: AppearanceId;
  label: string;
  desc: string;
  defaultHair: string;
  defaultOutfit: string;
}[] = [
  {
    id: 'aprendiz',
    label: 'Aprendiz CASD',
    desc: 'Gorra técnica y morral explorador',
    defaultHair: '#4A2C1D',
    defaultOutfit: '#0B6E3D',
  },
  {
    id: 'ingeniera',
    label: 'Exploradora Ingeniera',
    desc: 'Gafas protectoras y chaleco de campo',
    defaultHair: '#1E293B',
    defaultOutfit: '#15803D',
  },
  {
    id: 'inventor',
    label: 'Maestro Inventor',
    desc: 'Cabello rebelde y delantal de taller',
    defaultHair: '#92400E',
    defaultOutfit: '#D97706',
  },
  {
    id: 'tecnico',
    label: 'Técnico de Campo',
    desc: 'Casco de seguridad y chaqueta utilitaria',
    defaultHair: '#F59E0B',
    defaultOutfit: '#0369A1',
  },
];

export const HAIR_PALETTE = ['#1E293B', '#4A2C1D', '#92400E', '#D97706', '#B91C1C', '#E2E8F0'];
export const OUTFIT_PALETTE = ['#0B6E3D', '#15803D', '#0369A1', '#D97706', '#B91C1C', '#7C3AED'];

function shadeColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 0xff) + Math.round(2.55 * percent)));
  return `rgb(${r},${g},${b})`;
}

export function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileType,
  px: number,
  py: number,
  tx: number,
  ty: number,
  timeMs: number
) {
  const s = 16;
  const hash = (tx * 73856093) ^ (ty * 19349663);

  switch (tile) {
    case 'grass':
    case 'grass_flower': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#65B54D' : '#5CAE45';
      ctx.fillRect(px, py, s, s);
      // Subtle pixel grass tufts
      ctx.fillStyle = '#4B9637';
      ctx.fillRect(px + (Math.abs(hash) % 10) + 2, py + 4, 2, 1);
      ctx.fillRect(px + (Math.abs(hash >> 3) % 10) + 2, py + 11, 2, 2);
      if (tile === 'grass_flower') {
        const sway = Math.sin(timeMs * 0.003 + tx) > 0.3 ? 1 : 0;
        ctx.fillStyle = '#3B7D2B';
        ctx.fillRect(px + 5, py + 10, 1, 3);
        ctx.fillRect(px + 11, py + 6, 1, 3);
        ctx.fillStyle = hash % 2 === 0 ? '#FDE047' : '#FB7185';
        ctx.fillRect(px + 4 + sway, py + 8, 3, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px + 10 + sway, py + 4, 3, 3);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(px + 11 + sway, py + 5, 1, 1);
      }
      break;
    }

    case 'dirt': {
      ctx.fillStyle = '#D6A665';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#C4914F';
      ctx.fillRect(px + (Math.abs(hash) % 11) + 2, py + 3, 2, 2);
      ctx.fillRect(px + (Math.abs(hash >> 2) % 11) + 2, py + 11, 3, 1);
      ctx.fillStyle = '#E5BA7D';
      ctx.fillRect(px + (Math.abs(hash >> 4) % 10) + 3, py + 7, 2, 1);
      break;
    }

    case 'cobble': {
      ctx.fillStyle = '#B8C0C8';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(px, py + 7, s, 1);
      ctx.fillRect(px + 7, py, 1, 8);
      ctx.fillRect(px + 14, py + 8, 1, 8);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(px + 1, py + 1, 5, 5);
      ctx.fillRect(px + 9, py + 9, 4, 5);
      break;
    }

    case 'water': {
      const wave = Math.floor(timeMs / 420 + tx * 0.5) % 2;
      ctx.fillStyle = '#2B8FD4';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#48A9E6';
      ctx.fillRect(px + 2 + wave * 2, py + 4, 5, 2);
      ctx.fillRect(px + 7 - wave * 2, py + 11, 6, 2);
      ctx.fillStyle = '#BAE6FD';
      ctx.fillRect(px + 4 + wave * 2, py + 4, 2, 1);
      break;
    }

    case 'bridge': {
      ctx.fillStyle = '#8B5A2B';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#A4713B';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(px + i * 4, py + 1, 3, s - 2);
      }
      ctx.fillStyle = '#5C3A1B';
      ctx.fillRect(px, py, s, 2);
      ctx.fillRect(px, py + s - 2, s, 2);
      break;
    }

    case 'wall_wood': {
      ctx.fillStyle = '#8B5E34';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#6F4518';
      ctx.fillRect(px, py + 5, s, 1);
      ctx.fillRect(px, py + 11, s, 1);
      ctx.fillRect(px, py + 15, s, 1);
      // Warm window on some wall tiles
      if (tx % 2 === 1 && ty % 2 === 0) {
        ctx.fillStyle = '#4A2C1D';
        ctx.fillRect(px + 3, py + 3, 10, 9);
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(px + 4, py + 4, 8, 7);
        ctx.fillStyle = '#6F4518';
        ctx.fillRect(px + 7, py + 4, 2, 7);
      }
      break;
    }

    case 'wall_brick': {
      ctx.fillStyle = '#9F3A2F';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(px, py + 4, s, 1);
      ctx.fillRect(px, py + 9, s, 1);
      ctx.fillRect(px, py + 14, s, 1);
      ctx.fillRect(px + 7, py, 1, 4);
      ctx.fillRect(px + 3, py + 5, 1, 4);
      ctx.fillRect(px + 11, py + 10, 1, 4);
      break;
    }

    case 'wall_stone': {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 1, py + 7, 14, 1);
      ctx.fillRect(px + 8, py, 1, 8);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(px + 2, py + 2, 5, 4);
      ctx.fillRect(px + 3, py + 10, 8, 4);
      break;
    }

    case 'wall_lab': {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#0B6E3D';
      ctx.fillRect(px, py + 13, s, 3);
      if (tx % 2 === 0) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(px + 3, py + 3, 10, 7);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(px + 4, py + 4, 3, 5);
      }
      break;
    }

    case 'roof_red':
    case 'roof_green':
    case 'roof_blue':
    case 'roof_slate': {
      const base =
        tile === 'roof_red'
          ? '#C2412D'
          : tile === 'roof_green'
            ? '#0B6E3D'
            : tile === 'roof_blue'
              ? '#0284C7'
              : '#475569';
      ctx.fillStyle = base;
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = shadeColor(base, 14);
      ctx.fillRect(px, py + 2, s, 2);
      ctx.fillRect(px, py + 10, s, 2);
      ctx.fillStyle = shadeColor(base, -18);
      ctx.fillRect(px, py + 6, s, 2);
      ctx.fillRect(px, py + 14, s, 2);
      break;
    }

    case 'floor_wood': {
      ctx.fillStyle = '#C9965B';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#A6733E';
      ctx.fillRect(px, py + 7, s, 1);
      ctx.fillRect(px, py + 15, s, 1);
      ctx.fillRect(px + ((tx % 2) * 8), py, 1, 8);
      break;
    }

    case 'floor_stone': {
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(px, py + 8, s, 1);
      ctx.fillRect(px + 8, py, 1, 8);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(px + 2, py + 2, 4, 4);
      break;
    }

    case 'floor_iron': {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#475569';
      ctx.fillRect(px, py, s, 1);
      ctx.fillRect(px, py, 1, s);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(px + 2, py + 2, 2, 2);
      ctx.fillRect(px + 12, py + 12, 2, 2);
      break;
    }

    case 'floor_lab': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#F8FAFC' : '#E2E8F0';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(px, py + 15, s, 1);
      break;
    }

    case 'fence': {
      ctx.fillStyle = '#65B54D';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#8B5A2B';
      ctx.fillRect(px + 2, py + 2, 3, 13);
      ctx.fillRect(px + 11, py + 2, 3, 13);
      ctx.fillStyle = '#B07B43';
      ctx.fillRect(px, py + 5, s, 3);
      ctx.fillRect(px, py + 10, s, 3);
      break;
    }

    case 'cliff': {
      ctx.fillStyle = '#6B7280';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#4B5563';
      ctx.fillRect(px, py + 10, s, 6);
      ctx.fillStyle = '#9CA3AF';
      ctx.fillRect(px + 1, py + 1, 14, 4);
      break;
    }

    case 'ramp': {
      ctx.fillStyle = '#D6A665';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#94A3B8';
      for (let step = 0; step < 4; step++) {
        ctx.fillRect(px + 1, py + step * 4, 14, 3);
        ctx.fillStyle = '#64748B';
        ctx.fillRect(px + 1, py + step * 4 + 2, 14, 1);
        ctx.fillStyle = '#94A3B8';
      }
      break;
    }

    case 'farmland': {
      ctx.fillStyle = '#7C4A21';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#5B3314';
      ctx.fillRect(px, py + 3, s, 2);
      ctx.fillRect(px, py + 9, s, 2);
      ctx.fillRect(px, py + 14, s, 1);
      // Sprouting green crops
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(px + 3, py + 1, 3, 3);
      ctx.fillRect(px + 10, py + 7, 3, 3);
      break;
    }

    case 'tree': {
      // Base grass under tree
      ctx.fillStyle = '#5CAE45';
      ctx.fillRect(px, py, s, s);
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(px + 3, py + 12, 10, 3);
      // Trunk
      ctx.fillStyle = '#6F4518';
      ctx.fillRect(px + 6, py + 9, 4, 6);
      // Lush canopy
      ctx.fillStyle = '#1E6B31';
      ctx.fillRect(px + 1, py + 2, 14, 9);
      ctx.fillRect(px + 3, py, 10, 11);
      ctx.fillStyle = '#2E8B42';
      ctx.fillRect(px + 3, py + 1, 9, 7);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(px + 4, py + 2, 4, 3);
      break;
    }

    case 'door_mat': {
      ctx.fillStyle = '#6F4518';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#3B2313';
      ctx.fillRect(px + 2, py + 1, 12, 12);
      // Golden doorknob & warm interior glow
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(px + 3, py + 12, 10, 3);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(px + 11, py + 7, 2, 2);
      break;
    }
  }
}

export function drawWorldObject(
  ctx: CanvasRenderingContext2D,
  obj: WorldObject,
  px: number,
  py: number,
  timeMs: number
) {
  // Subtle drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(px + 3, py + 13, 10, 2);

  switch (obj.kind) {
    case 'fountain': {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(px + 1, py + 3, 14, 12);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px + 3, py + 5, 10, 8);
      const splash = Math.floor(timeMs / 250) % 2;
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(px + 7, py + 1 + splash, 2, 6);
      ctx.fillRect(px + 5 - splash, py + 4, 6, 2);
      break;
    }

    case 'sign': {
      ctx.fillStyle = '#6F4518';
      ctx.fillRect(px + 7, py + 8, 2, 7);
      ctx.fillStyle = '#B07B43';
      ctx.fillRect(px + 2, py + 2, 12, 7);
      ctx.fillStyle = '#FDFCE6';
      ctx.fillRect(px + 4, py + 4, 8, 1);
      ctx.fillRect(px + 4, py + 6, 6, 1);
      break;
    }

    case 'anvil': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 2, py + 6, 12, 4);
      ctx.fillRect(px + 5, py + 10, 6, 4);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(px + 3, py + 6, 10, 2);
      break;
    }

    case 'workbench':
    case 'crate': {
      ctx.fillStyle = '#92400E';
      ctx.fillRect(px + 1, py + 4, 14, 10);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(px + 2, py + 5, 12, 4);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(px + 4, py + 6, 5, 2);
      break;
    }

    case 'minecart': {
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 2, py + 5, 12, 7);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px + 4, py + 3, 3, 3);
      ctx.fillRect(px + 8, py + 4, 4, 2);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(px + 3, py + 12, 3, 3);
      ctx.fillRect(px + 10, py + 12, 3, 3);
      break;
    }

    case 'gear_machine': {
      const spin = Math.floor(timeMs / 240) % 2;
      ctx.fillStyle = '#B45309';
      ctx.fillRect(px + 3, py + 3, 10, 10);
      ctx.fillStyle = '#F59E0B';
      if (spin === 0) {
        ctx.fillRect(px + 6, py + 1, 4, 14);
        ctx.fillRect(px + 1, py + 6, 14, 4);
      } else {
        ctx.fillRect(px + 2, py + 2, 12, 12);
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 6, py + 6, 4, 4);
      break;
    }

    case 'lever_seesaw': {
      const tilt = Math.sin(timeMs * 0.004) > 0 ? 1 : -1;
      ctx.fillStyle = '#6F4518';
      ctx.fillRect(px + 6, py + 9, 4, 5);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(px + 1, py + 7 + tilt, 14, 2);
      break;
    }

    case 'solar_panel': {
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 6, py + 9, 4, 5);
      ctx.fillStyle = '#0369A1';
      ctx.fillRect(px + 1, py + 3, 14, 8);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px + 2, py + 4, 5, 6);
      ctx.fillRect(px + 9, py + 4, 5, 6);
      break;
    }

    case 'windmill': {
      ctx.fillStyle = '#B45309';
      ctx.fillRect(px + 5, py + 6, 6, 9);
      const blade = Math.floor(timeMs / 220) % 2;
      ctx.fillStyle = '#FDFCE6';
      if (blade === 0) {
        ctx.fillRect(px + 7, py, 2, 13);
        ctx.fillRect(px + 1, py + 5, 14, 2);
      } else {
        ctx.fillRect(px + 3, py + 2, 2, 2);
        ctx.fillRect(px + 11, py + 2, 2, 2);
        ctx.fillRect(px + 3, py + 9, 2, 2);
        ctx.fillRect(px + 11, py + 9, 2, 2);
        ctx.fillRect(px + 5, py + 4, 6, 5);
      }
      break;
    }

    case 'well': {
      // Stone well + roof beams + pulley rope
      ctx.fillStyle = '#64748B';
      ctx.fillRect(px + 2, py + 7, 12, 8);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px + 4, py + 8, 8, 3);
      ctx.fillStyle = '#6F4518';
      ctx.fillRect(px + 2, py + 2, 2, 6);
      ctx.fillRect(px + 12, py + 2, 2, 6);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(px + 1, py + 1, 14, 2);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(px + 7, py + 3, 2, 5);
      break;
    }

    case 'wheelbarrow': {
      ctx.fillStyle = '#0B6E3D';
      ctx.fillRect(px + 4, py + 5, 8, 5);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(px + 1, py + 7, 4, 2);
      ctx.fillRect(px + 11, py + 10, 2, 4);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(px + 10, py + 10, 4, 4);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(px + 11, py + 11, 2, 2);
      break;
    }

    case 'log': {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(px + 1, py + 6, 14, 7);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(px + 2, py + 7, 10, 4);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(px + 12, py + 7, 3, 5);
      break;
    }

    case 'crane': {
      ctx.fillStyle = '#0B6E3D';
      ctx.fillRect(px + 3, py + 2, 3, 13);
      ctx.fillRect(px + 3, py + 2, 10, 3);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(px + 11, py + 5, 2, 5);
      ctx.fillRect(px + 9, py + 10, 5, 4);
      break;
    }

    case 'collectible': {
      const bob = Math.round(Math.sin(timeMs * 0.006 + obj.tileX) * 1.5);
      const cy = py + bob;
      const icon = obj.item?.iconKey ?? 'gear';

      // Sparkle ring
      ctx.fillStyle = 'rgba(253, 252, 230, 0.85)';
      ctx.fillRect(px + 3, cy + 3, 10, 10);

      if (icon === 'apple') {
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(px + 4, cy + 5, 8, 7);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(px + 7, cy + 2, 3, 3);
      } else if (icon === 'crystal') {
        ctx.fillStyle = '#0284C7';
        ctx.fillRect(px + 6, cy + 2, 4, 11);
        ctx.fillStyle = '#7DD3FC';
        ctx.fillRect(px + 5, cy + 5, 6, 5);
      } else if (icon === 'key') {
        ctx.fillStyle = '#D97706';
        ctx.fillRect(px + 3, cy + 5, 5, 5);
        ctx.fillRect(px + 8, cy + 7, 5, 2);
      } else {
        ctx.fillStyle = '#D97706';
        ctx.fillRect(px + 4, cy + 4, 8, 8);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(px + 6, cy + 2, 4, 12);
        ctx.fillRect(px + 2, cy + 6, 12, 4);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(px + 6, cy + 6, 4, 4);
      }
      break;
    }
  }
}

export function drawCharacterSprite(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  config: Pick<CharacterConfig, 'appearanceId' | 'hairColor' | 'outfitColor'>,
  dir: Direction,
  walkPhase: number,
  isMoving: boolean
) {
  const bob = isMoving ? (walkPhase % 2 === 1 ? -1 : 0) : 0;
  const legOffset = isMoving ? (walkPhase % 2 === 1 ? 1 : -1) : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.fillRect(px + 3, py + 13, 10, 3);

  const skin = '#FDBA8C';
  const y = py + bob;

  // Legs / boots
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 4, y + 11 + (legOffset > 0 ? 1 : 0), 3, 4);
  ctx.fillRect(px + 9, y + 11 + (legOffset < 0 ? 1 : 0), 3, 4);

  // Outfit / Torso
  ctx.fillStyle = config.outfitColor;
  ctx.fillRect(px + 4, y + 7, 8, 5);
  ctx.fillStyle = shadeColor(config.outfitColor, 18);
  ctx.fillRect(px + 5, y + 8, 6, 2);

  // Arms
  ctx.fillStyle = skin;
  ctx.fillRect(px + 2, y + 7 + (isMoving ? legOffset : 0), 2, 4);
  ctx.fillRect(px + 12, y + 7 - (isMoving ? legOffset : 0), 2, 4);

  // Head
  ctx.fillStyle = skin;
  ctx.fillRect(px + 4, y + 2, 8, 6);

  // Hair / Hat by appearance
  ctx.fillStyle = config.hairColor;
  ctx.fillRect(px + 4, y + 1, 8, 3);

  if (config.appearanceId === 'aprendiz') {
    // CASD Cap visor
    ctx.fillStyle = '#0B6E3D';
    ctx.fillRect(px + 3, y + 1, 10, 2);
    if (dir !== 'up') {
      ctx.fillStyle = '#FDFCE6';
      ctx.fillRect(px + 5, y + 1, 6, 1);
    }
  } else if (config.appearanceId === 'tecnico') {
    // Safety hardhat
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(px + 3, y, 10, 3);
  } else if (config.appearanceId === 'ingeniera') {
    // Ponytail & goggles
    ctx.fillStyle = config.hairColor;
    ctx.fillRect(px + 3, y + 2, 2, 5);
    ctx.fillRect(px + 11, y + 2, 2, 5);
    if (dir !== 'up') {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px + 5, y + 2, 2, 2);
      ctx.fillRect(px + 9, y + 2, 2, 2);
    }
  } else if (config.appearanceId === 'inventor') {
    // Spiky hair + glasses
    ctx.fillRect(px + 3, y, 3, 2);
    ctx.fillRect(px + 10, y, 3, 2);
  }

  // Eyes when not facing up
  if (dir === 'down') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px + 5, y + 5, 2, 2);
    ctx.fillRect(px + 9, y + 5, 2, 2);
  } else if (dir === 'left') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px + 4, y + 5, 2, 2);
  } else if (dir === 'right') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px + 10, y + 5, 2, 2);
  }
}

export function drawNpcSprite(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  npc: WorldNpc,
  timeMs: number
) {
  const presetMap: Record<
    WorldNpc['spriteId'],
    Pick<CharacterConfig, 'appearanceId' | 'hairColor' | 'outfitColor'>
  > = {
    'el-inventor': { appearanceId: 'inventor', hairColor: '#E2E8F0', outfitColor: '#B45309' },
    'la-mecanica': { appearanceId: 'ingeniera', hairColor: '#1E293B', outfitColor: '#0369A1' },
    'el-minero': { appearanceId: 'tecnico', hairColor: '#4A2C1D', outfitColor: '#475569' },
    'el-carpintero': { appearanceId: 'aprendiz', hairColor: '#92400E', outfitColor: '#B91C1C' },
    'la-ingeniera': { appearanceId: 'ingeniera', hairColor: '#4A2C1D', outfitColor: '#0B6E3D' },
  };

  const idleShift = Math.sin(timeMs * 0.003 + npc.tileX) > 0.7 ? 1 : 0;
  drawCharacterSprite(ctx, px, py + idleShift, presetMap[npc.spriteId], npc.facing, 0, false);

  // Subtle floating quest/chat indicator above NPC
  const bubbleY = py - 7 + Math.round(Math.sin(timeMs * 0.005) * 1);
  ctx.fillStyle = '#FDFCE6';
  ctx.fillRect(px + 4, bubbleY, 8, 5);
  ctx.fillStyle = '#0B6E3D';
  ctx.fillRect(px + 5, bubbleY + 2, 1, 1);
  ctx.fillRect(px + 7, bubbleY + 2, 1, 1);
  ctx.fillRect(px + 9, bubbleY + 2, 1, 1);
}
