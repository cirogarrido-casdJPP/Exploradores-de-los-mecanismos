export type Direction = 'down' | 'up' | 'left' | 'right';

export type AppearanceId = 'aprendiz' | 'ingeniera' | 'inventor' | 'tecnico';

export type ZoneId =
  | 'plaza'
  | 'granja'
  | 'taller'
  | 'bosque'
  | 'mina'
  | 'montana'
  | 'fabrica'
  | 'laboratorio';

export type MapId =
  | 'pueblo'
  | 'taller'
  | 'granja'
  | 'mina'
  | 'fabrica'
  | 'laboratorio'
  | 'bosque_cabana';

export type TileType =
  | 'grass'
  | 'grass_flower'
  | 'dirt'
  | 'cobble'
  | 'water'
  | 'bridge'
  | 'wall_wood'
  | 'wall_brick'
  | 'wall_stone'
  | 'wall_lab'
  | 'roof_red'
  | 'roof_green'
  | 'roof_blue'
  | 'roof_slate'
  | 'floor_wood'
  | 'floor_stone'
  | 'floor_iron'
  | 'floor_lab'
  | 'fence'
  | 'cliff'
  | 'ramp'
  | 'farmland'
  | 'tree'
  | 'door_mat';

export interface CharacterConfig {
  appearanceId: AppearanceId;
  name: string;
  hairColor: string;
  outfitColor: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'mecanismo' | 'energia' | 'herramienta';
  description: string;
  iconKey:
    | 'gear'
    | 'pulley'
    | 'wedge'
    | 'screw'
    | 'lever'
    | 'wheel'
    | 'blueprint'
    | 'apple'
    | 'bolt'
    | 'belt'
    | 'crystal'
    | 'key';
  quantity: number;
  energyRestore?: number;
}

export interface DoorPortal {
  id: string;
  label: string;
  tileX: number;
  tileY: number;
  targetMap: MapId;
  targetX: number;
  targetY: number;
  targetDir: Direction;
  zoneId?: ZoneId;
}

export interface WorldNpc {
  id: string;
  name: string;
  role: string;
  spriteId: 'el-inventor' | 'la-mecanica' | 'el-minero' | 'el-carpintero' | 'la-ingeniera';
  mapId: MapId;
  tileX: number;
  tileY: number;
  facing: Direction;
  zoneId: ZoneId;
  greeting: string;
  roleExplanation: string;
  educationalClue: string;
  rewardCoins: number;
  rewardXp: number;
}

export interface WorldObject {
  id: string;
  mapId: MapId;
  tileX: number;
  tileY: number;
  kind:
    | 'collectible'
    | 'sign'
    | 'fountain'
    | 'anvil'
    | 'workbench'
    | 'minecart'
    | 'gear_machine'
    | 'lever_seesaw'
    | 'solar_panel'
    | 'windmill'
    | 'crate'
    | 'well'
    | 'wheelbarrow'
    | 'log'
    | 'crane';
  solid: boolean;
  label: string;
  message?: string;
  energyRestore?: number;
  missionId?: MissionId;
  opensBuilder?: boolean;
  item?: Omit<InventoryItem, 'quantity'>;
  rewardCoins?: number;
  rewardXp?: number;
}

export type MissionId =
  | 'mision-1-pozo'
  | 'mision-2-carretilla'
  | 'mision-3-montana'
  | 'mision-4-cuna'
  | 'mision-5-tornillo'
  | 'mision-6-engranajes'
  | 'mision-7-ruedas'
  | 'mision-8-invento';

export type WorkshopPartId =
  | 'palanca'
  | 'polea'
  | 'engranaje'
  | 'rueda_eje'
  | 'tornillo'
  | 'cuna'
  | 'plano_inclinado';

export type MinigameId =
  | 'identifica-mecanismo'
  | 'une-conceptos'
  | 'completa-mecanismo'
  | 'encuentra-error'
  | 'desafio-poleas'
  | 'transmision-correcta'
  | 'clasifica-maquinas';

export interface GameBadgeDefinition {
  id: string;
  title: string;
  description: string;
  kind: 'medalla' | 'insignia' | 'logro';
}

export interface ZoneRegion {
  id: ZoneId;
  name: string;
  subtitle: string;
  color: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface GameMap {
  id: MapId;
  name: string;
  zoneId: ZoneId;
  width: number;
  height: number;
  isInterior: boolean;
  tiles: TileType[][];
  doors: DoorPortal[];
}

export interface GameSaveState {
  character: CharacterConfig | null;
  location: {
    mapId: MapId;
    x: number;
    y: number;
    direction: Direction;
  };
  energy: number;
  coins: number;
  xp: number;
  level: number;
  inventory: InventoryItem[];
  collectedObjectIds: string[];
  discoveredZones: ZoneId[];
  talkedNpcIds: string[];
  openedDoorIds: string[];
  completedMissions: MissionId[];
  completedConstructions: string[];
  completedMinigames: MinigameId[];
  earnedGameBadges: string[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  lastSavedAt: string;
}
