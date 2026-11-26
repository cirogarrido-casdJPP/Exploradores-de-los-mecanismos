import {
  GameMap,
  MapId,
  TileType,
  WorldNpc,
  WorldObject,
  ZoneRegion,
} from '../types/game';

export const TILE_SIZE = 16;

export const SOLID_TILES = new Set<TileType>([
  'water',
  'wall_wood',
  'wall_brick',
  'wall_stone',
  'wall_lab',
  'roof_red',
  'roof_green',
  'roof_blue',
  'roof_slate',
  'fence',
  'cliff',
  'tree',
]);

export const ZONE_REGIONS: ZoneRegion[] = [
  {
    id: 'plaza',
    name: 'Plaza central',
    subtitle: 'Corazón de Mechanic Valley y fuente de energía',
    color: '#0B6E3D',
    x1: 17,
    y1: 12,
    x2: 30,
    y2: 23,
  },
  {
    id: 'taller',
    name: 'Taller de inventores',
    subtitle: 'Herramientas, planos y palancas simples',
    color: '#D97706',
    x1: 1,
    y1: 12,
    x2: 16,
    y2: 23,
  },
  {
    id: 'fabrica',
    name: 'Fábrica de engranajes',
    subtitle: 'Transmisión de movimiento por ruedas dentadas',
    color: '#B45309',
    x1: 31,
    y1: 12,
    x2: 46,
    y2: 23,
  },
  {
    id: 'mina',
    name: 'Mina de las poleas',
    subtitle: 'Polipastos y cargas pesadas bajo la roca',
    color: '#475569',
    x1: 1,
    y1: 1,
    x2: 16,
    y2: 9,
  },
  {
    id: 'laboratorio',
    name: 'Laboratorio tecnológico',
    subtitle: 'Innovación y prototipos del Colegio CASD',
    color: '#0284C7',
    x1: 17,
    y1: 1,
    x2: 31,
    y2: 9,
  },
  {
    id: 'montana',
    name: 'Montaña del plano inclinado',
    subtitle: 'Rampas escalonadas hacia el mirador',
    color: '#65A30D',
    x1: 32,
    y1: 1,
    x2: 46,
    y2: 9,
  },
  {
    id: 'bosque',
    name: 'Bosque de las palancas',
    subtitle: 'Cuñas, árboles y carpintería mecánica',
    color: '#15803D',
    x1: 1,
    y1: 24,
    x2: 22,
    y2: 34,
  },
  {
    id: 'granja',
    name: 'Granja mecánica',
    subtitle: 'Molinos de viento, riego y ruedas hidráulicas',
    color: '#CA8A04',
    x1: 23,
    y1: 24,
    x2: 46,
    y2: 34,
  },
];

function createGrid(width: number, height: number, fill: TileType): TileType[][] {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => fill));
}

function paintRect(
  grid: TileType[][],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tile: TileType
) {
  for (let y = y1; y <= y2; y++) {
    if (!grid[y]) continue;
    for (let x = x1; x <= x2; x++) {
      if (x >= 0 && x < grid[y].length) {
        grid[y][x] = tile;
      }
    }
  }
}

function paintBuilding(
  grid: TileType[][],
  x: number,
  y: number,
  w: number,
  h: number,
  roof: TileType,
  wall: TileType,
  doorX: number
) {
  const roofRows = Math.max(2, Math.floor(h / 2));
  paintRect(grid, x, y, x + w - 1, y + roofRows - 1, roof);
  paintRect(grid, x, y + roofRows, x + w - 1, y + h - 1, wall);
  // Door entrance mat just below wall
  grid[y + h - 1][doorX] = 'door_mat';
  if (grid[y + h]) {
    grid[y + h][doorX] = 'cobble';
  }
}

function buildPuebloMap(): GameMap {
  const w = 48;
  const h = 36;
  const g = createGrid(w, h, 'grass');

  // Border trees / cliffs
  for (let x = 0; x < w; x++) {
    g[0][x] = x > 31 ? 'cliff' : 'tree';
    g[h - 1][x] = 'tree';
  }
  for (let y = 0; y < h; y++) {
    g[y][0] = y < 10 ? 'cliff' : 'tree';
    g[y][w - 1] = y < 10 ? 'cliff' : 'tree';
  }

  // Scattered wildflower grass patches for Stardew charm
  const flowerSpots: [number, number][] = [
    [4, 14], [5, 15], [16, 15], [17, 22], [29, 14], [30, 22],
    [4, 27], [6, 32], [18, 28], [26, 26], [43, 21], [20, 7],
    [28, 7], [35, 22], [11, 21], [19, 32], [44, 30], [3, 21],
  ];
  flowerSpots.forEach(([fx, fy]) => {
    if (g[fy]?.[fx] === 'grass') g[fy][fx] = 'grass_flower';
  });

  // River across y = 10..11
  paintRect(g, 1, 10, 46, 11, 'water');

  // 3 Bridges across the river
  paintRect(g, 13, 10, 14, 11, 'bridge'); // West bridge (Mina / Taller)
  paintRect(g, 23, 10, 24, 11, 'bridge'); // Center bridge (Lab / Plaza)
  paintRect(g, 33, 10, 34, 11, 'bridge'); // East bridge (Montana / Fabrica)

  // Roads (dirt & cobble) connecting all 8 zones
  // Main horizontal town road y=19..20
  paintRect(g, 6, 19, 41, 20, 'dirt');
  // North-South West avenue x=13..14
  paintRect(g, 13, 6, 14, 9, 'dirt');
  paintRect(g, 13, 12, 14, 31, 'dirt');
  // North-South Center avenue x=23..24
  paintRect(g, 23, 6, 24, 9, 'cobble');
  paintRect(g, 23, 12, 24, 14, 'cobble');
  // North-South East avenue x=33..34
  paintRect(g, 33, 6, 34, 9, 'dirt');
  paintRect(g, 33, 12, 34, 21, 'dirt');
  // South cross-road connecting Bosque and Granja
  paintRect(g, 8, 29, 40, 30, 'dirt');
  paintRect(g, 23, 22, 24, 29, 'dirt');

  // 1. PLAZA CENTRAL (x=19..28, y=15..21)
  paintRect(g, 19, 15, 28, 21, 'cobble');

  // 2. TALLER DE INVENTORES (West-Center)
  paintBuilding(g, 5, 13, 6, 4, 'roof_red', 'wall_wood', 8);
  paintRect(g, 7, 17, 9, 18, 'cobble');

  // 3. FÁBRICA DE ENGRANAJES (East)
  paintBuilding(g, 36, 13, 7, 4, 'roof_slate', 'wall_brick', 39);
  paintRect(g, 38, 17, 40, 18, 'cobble');

  // 4. MINA DE LAS POLEAS (Northwest)
  paintRect(g, 2, 1, 12, 3, 'cliff');
  paintBuilding(g, 5, 2, 6, 4, 'roof_slate', 'wall_stone', 8);
  paintRect(g, 8, 6, 12, 7, 'dirt');

  // 5. LABORATORIO TECNOLÓGICO (North-Center)
  paintRect(g, 19, 6, 28, 8, 'cobble');
  paintBuilding(g, 20, 2, 7, 4, 'roof_blue', 'wall_lab', 23);

  // 6. MONTAÑA DEL PLANO INCLINADO (Northeast)
  paintRect(g, 35, 1, 46, 3, 'cliff');
  paintRect(g, 36, 4, 46, 5, 'cliff');
  paintRect(g, 43, 6, 46, 8, 'cliff');
  // Walkable summit terrace + inclined ramp stairs
  paintRect(g, 34, 6, 38, 8, 'dirt');
  paintRect(g, 38, 5, 39, 6, 'ramp'); // Ramp 1
  paintRect(g, 38, 3, 43, 4, 'floor_stone'); // Lookout terrace
  paintRect(g, 37, 4, 37, 5, 'ramp'); // Ramp 2

  // 7. BOSQUE DE LAS PALANCAS (Southwest)
  const forestTrees: [number, number][] = [
    [2, 24], [3, 25], [2, 28], [3, 32], [5, 33], [16, 25],
    [18, 26], [19, 32], [15, 33], [12, 25], [4, 24], [20, 25],
  ];
  forestTrees.forEach(([tx, ty]) => {
    g[ty][tx] = 'tree';
  });
  paintBuilding(g, 6, 25, 5, 4, 'roof_green', 'wall_wood', 8);

  // 8. GRANJA MECÁNICA (Southeast)
  paintBuilding(g, 37, 25, 6, 4, 'roof_red', 'wall_wood', 39);
  // Tilled mechanical crop beds + wooden fence border
  paintRect(g, 26, 25, 34, 25, 'fence');
  paintRect(g, 26, 26, 26, 28, 'fence');
  paintRect(g, 28, 26, 33, 28, 'farmland');
  paintRect(g, 28, 32, 34, 33, 'farmland');

  return {
    id: 'pueblo',
    name: 'Mechanic Valley · Pueblo',
    zoneId: 'plaza',
    width: w,
    height: h,
    isInterior: false,
    tiles: g,
    doors: [
      {
        id: 'door-taller-in',
        label: 'Entrar al Taller de Inventores',
        tileX: 8,
        tileY: 16,
        targetMap: 'taller',
        targetX: 7.5,
        targetY: 10.5,
        targetDir: 'up',
        zoneId: 'taller',
      },
      {
        id: 'door-mina-in',
        label: 'Entrar a la Mina de las Poleas',
        tileX: 8,
        tileY: 5,
        targetMap: 'mina',
        targetX: 7.5,
        targetY: 10.5,
        targetDir: 'up',
        zoneId: 'mina',
      },
      {
        id: 'door-lab-in',
        label: 'Entrar al Laboratorio Tecnológico',
        tileX: 23,
        tileY: 5,
        targetMap: 'laboratorio',
        targetX: 7.5,
        targetY: 10.5,
        targetDir: 'up',
        zoneId: 'laboratorio',
      },
      {
        id: 'door-fabrica-in',
        label: 'Entrar a la Fábrica de Engranajes',
        tileX: 39,
        tileY: 16,
        targetMap: 'fabrica',
        targetX: 7.5,
        targetY: 10.5,
        targetDir: 'up',
        zoneId: 'fabrica',
      },
      {
        id: 'door-bosque-in',
        label: 'Entrar a la Cabaña del Bosque',
        tileX: 8,
        tileY: 28,
        targetMap: 'bosque_cabana',
        targetX: 7.5,
        targetY: 10.5,
        targetDir: 'up',
        zoneId: 'bosque',
      },
      {
        id: 'door-granja-in',
        label: 'Entrar al Granero Mecánico',
        tileX: 39,
        tileY: 28,
        targetMap: 'granja',
        targetX: 7.5,
        targetY: 10.5,
        targetDir: 'up',
        zoneId: 'granja',
      },
    ],
  };
}

function buildInteriorMap(
  id: MapId,
  name: string,
  zoneId: GameMap['zoneId'],
  wallTile: TileType,
  floorTile: TileType,
  exitX: number,
  exitY: number,
  doorId: string
): GameMap {
  const w = 16;
  const h = 13;
  const g = createGrid(w, h, floorTile);

  // Outer perimeter walls
  paintRect(g, 0, 0, w - 1, 1, wallTile);
  paintRect(g, 0, h - 1, w - 1, h - 1, wallTile);
  paintRect(g, 0, 0, 0, h - 1, wallTile);
  paintRect(g, w - 1, 0, w - 1, h - 1, wallTile);

  // Exit door mat at bottom center (7..8, 12)
  g[h - 1][7] = 'door_mat';
  g[h - 1][8] = 'door_mat';
  g[h - 2][7] = 'cobble';

  return {
    id,
    name,
    zoneId,
    width: w,
    height: h,
    isInterior: true,
    tiles: g,
    doors: [
      {
        id: doorId,
        label: 'Salir al Pueblo',
        tileX: 7,
        tileY: h - 1,
        targetMap: 'pueblo',
        targetX: exitX,
        targetY: exitY,
        targetDir: 'down',
      },
      {
        id: `${doorId}-b`,
        label: 'Salir al Pueblo',
        tileX: 8,
        tileY: h - 1,
        targetMap: 'pueblo',
        targetX: exitX,
        targetY: exitY,
        targetDir: 'down',
      },
    ],
  };
}

export const GAME_MAPS: Record<MapId, GameMap> = {
  pueblo: buildPuebloMap(),
  taller: buildInteriorMap(
    'taller',
    'Taller de Inventores',
    'taller',
    'wall_wood',
    'floor_wood',
    8.5,
    17.4,
    'door-taller-out'
  ),
  mina: buildInteriorMap(
    'mina',
    'Mina de las Poleas',
    'mina',
    'cliff',
    'floor_stone',
    8.5,
    6.4,
    'door-mina-out'
  ),
  laboratorio: buildInteriorMap(
    'laboratorio',
    'Laboratorio Tecnológico CASD',
    'laboratorio',
    'wall_lab',
    'floor_lab',
    23.5,
    6.4,
    'door-lab-out'
  ),
  fabrica: buildInteriorMap(
    'fabrica',
    'Fábrica de Engranajes',
    'fabrica',
    'wall_brick',
    'floor_iron',
    39.5,
    17.4,
    'door-fabrica-out'
  ),
  bosque_cabana: buildInteriorMap(
    'bosque_cabana',
    'Cabaña del Carpintero',
    'bosque',
    'wall_wood',
    'floor_wood',
    8.5,
    29.4,
    'door-bosque-out'
  ),
  granja: buildInteriorMap(
    'granja',
    'Granero de la Granja Mecánica',
    'granja',
    'wall_wood',
    'floor_wood',
    39.5,
    29.4,
    'door-granja-out'
  ),
};

export const WORLD_NPCS: WorldNpc[] = [
  {
    id: 'npc-inventor',
    name: 'Don Aurelio',
    role: 'El inventor del pueblo',
    spriteId: 'el-inventor',
    mapId: 'taller',
    tileX: 8,
    tileY: 4,
    facing: 'down',
    zoneId: 'taller',
    greeting:
      '¡Bienvenido a mi taller, joven explorador del CASD! Aquí diseñamos inventos combinando máquinas simples.',
    roleExplanation:
      'Soy el inventor de Mechanic Valley. Mi trabajo consiste en unir palancas, ruedas y ejes para crear máquinas compuestas útiles.',
    educationalClue:
      'Pista educativa: Una máquina compuesta funciona encadenando mecanismos simples. Por ejemplo, unas tijeras combinan dos palancas de primer género con dos cuñas en sus filos.',
    rewardCoins: 25,
    rewardXp: 40,
  },
  {
    id: 'npc-mecanica',
    name: 'Valeria',
    role: 'La mecánica',
    spriteId: 'la-mecanica',
    mapId: 'pueblo',
    tileX: 36,
    tileY: 18,
    facing: 'left',
    zoneId: 'fabrica',
    greeting:
      '¡Hola! Justo estaba ajustando las ruedas dentadas de la Fábrica de Engranajes.',
    roleExplanation:
      'Como mecánica, mantengo las transmisiones por correa, cadena y engranajes para que ninguna máquina del pueblo se detenga.',
    educationalClue:
      'Pista educativa: Si un engranaje pequeño mueve a uno grande, la velocidad disminuye pero la fuerza (torque) aumenta. ¡Y siempre giran en sentidos opuestos!',
    rewardCoins: 25,
    rewardXp: 40,
  },
  {
    id: 'npc-minero',
    name: 'Mateo',
    role: 'El minero',
    spriteId: 'el-minero',
    mapId: 'mina',
    tileX: 6,
    tileY: 4,
    facing: 'down',
    zoneId: 'mina',
    greeting:
      '¡Cuidado con los rieles, colega! En la Mina de las Poleas levantamos rocas muy pesadas cada día.',
    roleExplanation:
      'Soy el minero encargado de operar los polipastos para subir las vagonetas de cuarzo y mineral desde lo profundo.',
    educationalClue:
      'Pista educativa: Una polea fija solo cambia la dirección de la fuerza, pero al agregar poleas móviles formas un polipasto que divide el esfuerzo necesario entre el número de tramos de cuerda.',
    rewardCoins: 25,
    rewardXp: 40,
  },
  {
    id: 'npc-carpintero',
    name: 'Don Tomás',
    role: 'El carpintero',
    spriteId: 'el-carpintero',
    mapId: 'pueblo',
    tileX: 13,
    tileY: 28,
    facing: 'right',
    zoneId: 'bosque',
    greeting:
      '¡Saludos bajo la sombra del Bosque de las Palancas! Nada supera una buena herramienta bien calibrada.',
    roleExplanation:
      'Soy el carpintero del valle. Construyo vigas, puentes, cabañas y balancines de madera usando principios mecánicos clásicos.',
    educationalClue:
      'Pista educativa: Un hacha y un formón son cuñas (dos planos inclinados unidos), mientras que el tornillo de madera es un plano inclinado enrollado alrededor de un cilindro.',
    rewardCoins: 25,
    rewardXp: 40,
  },
  {
    id: 'npc-ingeniera',
    name: 'Ing. Sofía',
    role: 'La ingeniera',
    spriteId: 'la-ingeniera',
    mapId: 'laboratorio',
    tileX: 8,
    tileY: 4,
    facing: 'down',
    zoneId: 'laboratorio',
    greeting:
      '¡Excelente visita al Laboratorio Tecnológico CASD! Aquí probamos prototipos con energía limpia y precisión.',
    roleExplanation:
      'Dirijo las investigaciones de Tecnología e Informática en Mechanic Valley, verificando la ventaja mecánica de cada diseño.',
    educationalClue:
      'Pista educativa: En un plano inclinado, entre más larga y suave sea la rampa respecto a su altura, menor será la fuerza necesaria para subir una carga.',
    rewardCoins: 25,
    rewardXp: 40,
  },
];

export const WORLD_OBJECTS: WorldObject[] = [
  // === OVERWORLD PROPS & LANDMARKS ===
  {
    id: 'prop-plaza-fountain',
    mapId: 'pueblo',
    tileX: 23,
    tileY: 18,
    kind: 'fountain',
    solid: true,
    label: 'Fuente de la Plaza Central',
    message:
      'Bebiste agua fresca de la Fuente de Mechanic Valley. ¡Tu energía se ha restaurado!',
    energyRestore: 40,
  },
  {
    id: 'sign-plaza',
    mapId: 'pueblo',
    tileX: 21,
    tileY: 16,
    kind: 'sign',
    solid: true,
    label: 'Cartel de Bienvenida CASD',
    message:
      'Plaza Central de Mechanic Valley · Norte: Lab, Mina y Montaña | Oeste: Taller | Este: Fábrica | Sur: Bosque y Granja.',
  },
  {
    id: 'sign-taller',
    mapId: 'pueblo',
    tileX: 10,
    tileY: 18,
    kind: 'sign',
    solid: true,
    label: 'Taller de Inventores',
    message: 'Taller de Inventores · Entra por la puerta para conversar con Don Aurelio.',
  },
  {
    id: 'prop-anvil-taller',
    mapId: 'pueblo',
    tileX: 6,
    tileY: 18,
    kind: 'anvil',
    solid: true,
    label: 'Yunque de forja',
    message: 'Un yunque resistente donde se moldean piezas de hierro y cuñas de acero.',
  },
  {
    id: 'sign-mina',
    mapId: 'pueblo',
    tileX: 10,
    tileY: 7,
    kind: 'sign',
    solid: true,
    label: 'Mina de las Poleas',
    message: 'Mina de las Poleas · Mateo opera los polipastos dentro de la galería.',
  },
  {
    id: 'sign-lab',
    mapId: 'pueblo',
    tileX: 26,
    tileY: 7,
    kind: 'sign',
    solid: true,
    label: 'Laboratorio Tecnológico CASD',
    message: 'Laboratorio Tecnológico · La Ing. Sofía analiza prototipos en el interior.',
  },
  {
    id: 'prop-solar-1',
    mapId: 'pueblo',
    tileX: 20,
    tileY: 7,
    kind: 'solar_panel',
    solid: true,
    label: 'Panel Solar CASD',
    message: 'Panel fotovoltaico que alimenta las mesas de prueba del laboratorio.',
  },
  {
    id: 'prop-fabrica-gear',
    mapId: 'pueblo',
    tileX: 35,
    tileY: 17,
    kind: 'gear_machine',
    solid: true,
    label: 'Reloj de Engranajes',
    message: 'Ruedas dentadas acopladas engranando suavemente sin deslizarse.',
  },
  {
    id: 'prop-bosque-seesaw',
    mapId: 'pueblo',
    tileX: 16,
    tileY: 29,
    kind: 'lever_seesaw',
    solid: true,
    label: 'Balancín de Palanca',
    message: 'Palanca de primer género: el punto de apoyo está justo en el centro.',
  },
  {
    id: 'prop-granja-windmill',
    mapId: 'pueblo',
    tileX: 35,
    tileY: 27,
    kind: 'windmill',
    solid: true,
    label: 'Molino de Viento Mecánico',
    message: 'Las aspas giran con la brisa y transmiten rotación mediante un eje central.',
  },
  {
    id: 'sign-montana',
    mapId: 'pueblo',
    tileX: 39,
    tileY: 3,
    kind: 'sign',
    solid: true,
    label: 'Misión 3: Camino de la Montaña',
    missionId: 'mision-3-montana',
    message:
      '¡Llegaste a la cima! Las rampas inclinadas permitieron subir hasta aquí con mucho menor esfuerzo.',
  },
  {
    id: 'mission-well-plaza',
    mapId: 'pueblo',
    tileX: 26,
    tileY: 18,
    kind: 'well',
    solid: true,
    label: 'Misión 1: El Pozo del Pueblo',
    missionId: 'mision-1-pozo',
  },
  {
    id: 'mission-wheelbarrow-granja',
    mapId: 'pueblo',
    tileX: 31,
    tileY: 31,
    kind: 'wheelbarrow',
    solid: true,
    label: 'Misión 2: Carretilla del Granjero',
    missionId: 'mision-2-carretilla',
  },
  {
    id: 'mission-log-bosque',
    mapId: 'pueblo',
    tileX: 15,
    tileY: 27,
    kind: 'log',
    solid: true,
    label: 'Misión 4: Tronco del Bosque',
    missionId: 'mision-4-cuna',
  },

  // === OVERWORLD COLLECTIBLES (disappear & save) ===
  {
    id: 'col-plaza-apple',
    mapId: 'pueblo',
    tileX: 27,
    tileY: 16,
    kind: 'collectible',
    solid: false,
    label: 'Manzana del Valle',
    item: {
      id: 'item-manzana-inicial',
      name: 'Manzana del Valle',
      category: 'energia',
      description: 'Fruta fresca que restaura +30 de energía al instante.',
      iconKey: 'apple',
      energyRestore: 30,
    },
    rewardCoins: 5,
    rewardXp: 15,
  },
  {
    id: 'col-taller-lever',
    mapId: 'pueblo',
    tileX: 4,
    tileY: 18,
    kind: 'collectible',
    solid: false,
    label: 'Palanca de Roble',
    item: {
      id: 'item-palanca-roble',
      name: 'Palanca de Roble',
      category: 'mecanismo',
      description: 'Barra rígida ideal para multiplicar la fuerza con un punto de apoyo.',
      iconKey: 'lever',
    },
    rewardCoins: 15,
    rewardXp: 25,
  },
  {
    id: 'col-bosque-wedge',
    mapId: 'pueblo',
    tileX: 11,
    tileY: 31,
    kind: 'collectible',
    solid: false,
    label: 'Cuña de Acero',
    item: {
      id: 'item-cuna-acero',
      name: 'Cuña de Acero',
      category: 'mecanismo',
      description: 'Doble plano inclinado capaz de separar madera o bloquear puertas.',
      iconKey: 'wedge',
    },
    rewardCoins: 15,
    rewardXp: 25,
  },
  {
    id: 'col-granja-wheel',
    mapId: 'pueblo',
    tileX: 30,
    tileY: 27,
    kind: 'collectible',
    solid: false,
    label: 'Rueda con Eje',
    item: {
      id: 'item-rueda-eje',
      name: 'Rueda con Eje',
      category: 'mecanismo',
      description: 'Reduce la fricción al rodar y transmite movimiento rotacional.',
      iconKey: 'wheel',
    },
    rewardCoins: 15,
    rewardXp: 25,
  },
  {
    id: 'col-montana-screw',
    mapId: 'pueblo',
    tileX: 41,
    tileY: 3,
    kind: 'collectible',
    solid: false,
    label: 'Tornillo Sinfín Dorado',
    item: {
      id: 'item-tornillo-sinfin',
      name: 'Tornillo Sinfín Dorado',
      category: 'mecanismo',
      description: 'Plano inclinado helicoidal usado para sujetar o elevar cargas.',
      iconKey: 'screw',
    },
    rewardCoins: 25,
    rewardXp: 35,
  },
  {
    id: 'col-fabrica-belt',
    mapId: 'pueblo',
    tileX: 42,
    tileY: 20,
    kind: 'collectible',
    solid: false,
    label: 'Correa de Transmisión',
    item: {
      id: 'item-correa',
      name: 'Correa de Transmisión',
      category: 'mecanismo',
      description: 'Conecta poleas a distancia para transmitir giro continuo.',
      iconKey: 'belt',
    },
    rewardCoins: 15,
    rewardXp: 25,
  },

  // === INTERIOR OBJECTS & COLLECTIBLES ===
  // 1. TALLER
  {
    id: 'int-taller-bench',
    mapId: 'taller',
    tileX: 4,
    tileY: 4,
    kind: 'workbench',
    solid: true,
    label: 'Taller de Construcción de Máquinas',
    opensBuilder: true,
    energyRestore: 20,
  },
  {
    id: 'int-taller-screw',
    mapId: 'taller',
    tileX: 10,
    tileY: 4,
    kind: 'anvil',
    solid: true,
    label: 'Misión 5: Prensa de Tornillo',
    missionId: 'mision-5-tornillo',
  },
  {
    id: 'col-taller-bolt',
    mapId: 'taller',
    tileX: 12,
    tileY: 5,
    kind: 'collectible',
    solid: false,
    label: 'Perno Hexagonal',
    item: {
      id: 'item-perno-hex',
      name: 'Perno Hexagonal',
      category: 'mecanismo',
      description: 'Pieza roscada de alta resistencia basada en el tornillo.',
      iconKey: 'bolt',
    },
    rewardCoins: 15,
    rewardXp: 25,
  },
  // 2. MINA
  {
    id: 'int-mina-cart',
    mapId: 'mina',
    tileX: 11,
    tileY: 5,
    kind: 'minecart',
    solid: true,
    label: 'Vagoneta sobre rieles',
    message: 'Las ruedas de hierro sobre rieles reducen enormemente la fricción.',
  },
  {
    id: 'col-mina-pulley',
    mapId: 'mina',
    tileX: 12,
    tileY: 8,
    kind: 'collectible',
    solid: false,
    label: 'Polea de Bronce',
    item: {
      id: 'item-polea-bronce',
      name: 'Polea de Bronce',
      category: 'mecanismo',
      description: 'Rueda acanalada esencial para armar polipastos de elevación.',
      iconKey: 'pulley',
    },
    rewardCoins: 20,
    rewardXp: 30,
  },
  {
    id: 'col-mina-crystal',
    mapId: 'mina',
    tileX: 3,
    tileY: 8,
    kind: 'collectible',
    solid: false,
    label: 'Cristal de Cuarzo',
    item: {
      id: 'item-cuarzo',
      name: 'Cristal de Cuarzo',
      category: 'herramienta',
      description: 'Mineral brillante usado en relojes de precisión y sensores.',
      iconKey: 'crystal',
    },
    rewardCoins: 25,
    rewardXp: 30,
  },
  // 3. FÁBRICA
  {
    id: 'int-fabrica-gear1',
    mapId: 'fabrica',
    tileX: 5,
    tileY: 4,
    kind: 'gear_machine',
    solid: true,
    label: 'Misión 6: La Fábrica Detenida',
    missionId: 'mision-6-engranajes',
    message: 'Un tren de tres engranajes multiplicando el par motor de la fábrica.',
  },
  {
    id: 'col-fabrica-gear',
    mapId: 'fabrica',
    tileX: 12,
    tileY: 7,
    kind: 'collectible',
    solid: false,
    label: 'Engranaje de Cobre',
    item: {
      id: 'item-engranaje-cobre',
      name: 'Engranaje de Cobre',
      category: 'mecanismo',
      description: 'Rueda dentada de 16 dientes que transmite giro exacto sin patinar.',
      iconKey: 'gear',
    },
    rewardCoins: 20,
    rewardXp: 30,
  },
  // 4. LABORATORIO
  {
    id: 'int-lab-bench',
    mapId: 'laboratorio',
    tileX: 12,
    tileY: 4,
    kind: 'workbench',
    solid: true,
    label: 'Taller de Construcción CASD',
    opensBuilder: true,
    message: 'Instrumentos calibrados para medir ventaja mecánica y eficiencia.',
  },
  {
    id: 'int-lab-crane',
    mapId: 'laboratorio',
    tileX: 5,
    tileY: 5,
    kind: 'crane',
    solid: true,
    label: 'Misión 8: El Gran Invento',
    missionId: 'mision-8-invento',
  },
  {
    id: 'col-lab-key',
    mapId: 'laboratorio',
    tileX: 3,
    tileY: 7,
    kind: 'collectible',
    solid: false,
    label: 'Llave Maestra CASD',
    item: {
      id: 'item-llave-casd',
      name: 'Llave Maestra CASD',
      category: 'herramienta',
      description: 'Insignia mecánica entregada a los exploradores del Laboratorio CASD.',
      iconKey: 'key',
    },
    rewardCoins: 30,
    rewardXp: 40,
  },
  // 5. BOSQUE CABAÑA
  {
    id: 'int-bosque-bench',
    mapId: 'bosque_cabana',
    tileX: 4,
    tileY: 5,
    kind: 'workbench',
    solid: true,
    label: 'Banco de Carpintería',
    message: 'Formones, serruchos y prensas de tornillo cuidadosamente ordenados.',
  },
  {
    id: 'col-bosque-apple',
    mapId: 'bosque_cabana',
    tileX: 12,
    tileY: 7,
    kind: 'collectible',
    solid: false,
    label: 'Manzana del Valle',
    item: {
      id: 'item-manzana-inicial',
      name: 'Manzana del Valle',
      category: 'energia',
      description: 'Fruta fresca que restaura +30 de energía al instante.',
      iconKey: 'apple',
      energyRestore: 30,
    },
    rewardCoins: 5,
    rewardXp: 15,
  },
  // 6. GRANERO
  {
    id: 'int-granja-crate',
    mapId: 'granja',
    tileX: 11,
    tileY: 5,
    kind: 'crate',
    solid: true,
    label: 'Molino de Grano',
    message: 'Convierte el giro del viento en fuerza para triturar semillas.',
  },
  {
    id: 'int-granja-cart',
    mapId: 'granja',
    tileX: 7,
    tileY: 5,
    kind: 'minecart',
    solid: true,
    label: 'Misión 7: Transporte de la Granja',
    missionId: 'mision-7-ruedas',
  },
  {
    id: 'col-granja-pulley',
    mapId: 'granja',
    tileX: 4,
    tileY: 7,
    kind: 'collectible',
    solid: false,
    label: 'Polea de Granero',
    item: {
      id: 'item-polea-bronce',
      name: 'Polea de Bronce',
      category: 'mecanismo',
      description: 'Rueda acanalada esencial para armar polipastos de elevación.',
      iconKey: 'pulley',
    },
    rewardCoins: 15,
    rewardXp: 25,
  },
];

export function getZoneAtOverworldTile(tx: number, ty: number): ZoneRegion {
  const found = ZONE_REGIONS.find(
    (z) => tx >= z.x1 && tx <= z.x2 && ty >= z.y1 && ty <= z.y2
  );
  return found ?? ZONE_REGIONS[0];
}
