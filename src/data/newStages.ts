import type { MapEntity } from '../types/MapEntity.type';
import type { StageDef } from './maps';

function polyline(points: [number, number][], color: string, bloomColor: string, restitution = 0.2): MapEntity {
  return {
    type: 'static',
    position: { x: 0, y: 0 },
    props: { density: 1, angularVelocity: 0, restitution },
    shape: { type: 'polyline', rotation: 0, points, color, bloomColor },
  };
}

function bumper(
  x: number,
  y: number,
  radius: number,
  restitution: number,
  color: string,
  bloomColor = color,
  life?: number
): MapEntity {
  return {
    type: 'static',
    position: { x, y },
    props: {
      density: 1,
      angularVelocity: 0,
      restitution,
      ...(life !== undefined ? { life } : {}),
    },
    shape: { type: 'circle', radius, color, bloomColor },
  };
}

function box(
  x: number,
  y: number,
  width: number,
  height: number,
  opts: {
    type?: 'static' | 'kinematic';
    rotation?: number;
    angularVelocity?: number;
    restitution?: number;
    life?: number;
    color: string;
    bloomColor?: string;
  }
): MapEntity {
  return {
    type: opts.type ?? 'static',
    position: { x, y },
    props: {
      density: 1,
      angularVelocity: opts.angularVelocity ?? 0,
      restitution: opts.restitution ?? 0.3,
      ...(opts.life !== undefined ? { life: opts.life } : {}),
    },
    shape: {
      type: 'box',
      width,
      height,
      rotation: opts.rotation ?? 0,
      color: opts.color,
      bloomColor: opts.bloomColor ?? opts.color,
    },
  };
}

/** 4날(십자) 회전 기어 생성 */
function gearCross(
  x: number,
  y: number,
  radius: number,
  angularVelocity: number,
  color: string,
  bloomColor = color,
  thickness = 0.2
): MapEntity[] {
  return [
    box(x, y, radius, thickness, {
      type: 'kinematic',
      rotation: 0,
      angularVelocity,
      restitution: 0.25,
      color,
      bloomColor,
    }),
    box(x, y, radius, thickness, {
      type: 'kinematic',
      rotation: 90,
      angularVelocity,
      restitution: 0.25,
      color,
      bloomColor,
    }),
  ];
}

/** 6날 회전 터빈 생성 */
function turbineSix(
  x: number,
  y: number,
  radius: number,
  angularVelocity: number,
  color: string,
  bloomColor = color,
  thickness = 0.17
): MapEntity[] {
  return [0, 60, 120].map((rotation) =>
    box(x, y, radius, thickness, {
      type: 'kinematic',
      rotation,
      angularVelocity,
      restitution: 0.3,
      color,
      bloomColor,
    })
  );
}

/** 원호 폴리라인 포인트 생성 (캔버스 각도: 0=우, 90=하, 180=좌, 270=상) */
function arcPoints(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
  steps: number
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / steps;
    const rad = (deg * Math.PI) / 180;
    pts.push([Number((cx + r * Math.cos(rad)).toFixed(3)), Number((cy + r * Math.sin(rad)).toFixed(3))]);
  }
  return pts;
}

/** x=13 기준 좌우 대칭 좌표 변환 */
function mirrorPoints(points: [number, number][]): [number, number][] {
  return points.map(([x, y]) => [Number((26 - x).toFixed(3)), y]);
}

/**
 * Map 5: Chaos Pinball (카오스 핀볼)
 * - 고반발 네온 범퍼 다이아몬드 + 파괴 크리스탈 브레이크 + 트윈 핀볼 플리퍼 + 3갈래 급행로 + 클라이맥스 핀볼 역전 포켓
 */
function buildChaosPinball(): StageDef {
  const WALL = '#7ce8ff';
  const WALL_BLOOM = '#00c8ff';
  const BUMPER = '#ff2e93';
  const CRYSTAL = '#ffe047';
  const CRYSTAL_BLOOM = '#ffae00';
  const FLIPPER = '#00ffa6';
  const GUIDE = '#b388ff';
  const GUIDE_BLOOM = '#7c4dff';

  const entities: MapEntity[] = [
    polyline(
      [
        [16.75, -300],
        [9.25, -300],
        [9.25, 8],
        [2.5, 16],
        [2.2, 31.2],
        [4.5, 33.8],
        [2.2, 36.4],
        [2.2, 48],
        [7.4, 58],
        [7.4, 65],
        [2.4, 74],
        [2.4, 99],
        [5.2, 108],
        [5.2, 121],
        [11.3, 128],
        [11.3, 132],
      ],
      WALL,
      WALL_BLOOM
    ),
    polyline(
      [
        [16.75, -300],
        [16.75, 8],
        [23.5, 16],
        [23.8, 31.2],
        [21.5, 33.8],
        [23.8, 36.4],
        [23.8, 48],
        [18.6, 58],
        [18.6, 65],
        [23.6, 74],
        [23.6, 99],
        [20.8, 108],
        [20.8, 121],
        [14.7, 128],
        [14.7, 132],
      ],
      WALL,
      WALL_BLOOM
    ),

    // === Zone 1: 입구 분배기 & 가속 램프 (y: 11 ~ 22) ===
    box(13.0, 13.5, 2.3, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.4,
      restitution: 0.4,
      color: FLIPPER,
    }),
    box(7.5, 19.2, 2.0, 0.18, { rotation: 22, restitution: 0.7, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    box(18.5, 19.2, 2.0, 0.18, { rotation: -22, restitution: 0.7, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    box(11.5, 21.2, 0.62, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(13.0, 21.2, 0.62, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(14.5, 21.2, 0.62, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),

    // === Zone 2: 네온 범퍼 다이아몬드 아레나 (y: 25 ~ 49) ===
    bumper(7.8, 26.8, 0.95, 2.2, BUMPER),
    bumper(13.0, 26.2, 0.75, 2.2, BUMPER),
    bumper(18.2, 26.8, 0.95, 2.2, BUMPER),
    bumper(13.0, 33.8, 1.2, 2.2, BUMPER),
    bumper(7.4, 40.0, 1.0, 2.2, BUMPER),
    bumper(18.6, 40.0, 1.0, 2.2, BUMPER),
    bumper(10.4, 46.2, 0.85, 2.2, BUMPER),
    bumper(15.6, 46.2, 0.85, 2.2, BUMPER),

    box(8.0, 33.8, 1.45, 0.16, {
      type: 'kinematic',
      angularVelocity: 2.5,
      restitution: 0.45,
      color: FLIPPER,
    }),
    box(18.0, 33.8, 1.45, 0.16, {
      type: 'kinematic',
      angularVelocity: -2.5,
      restitution: 0.45,
      color: FLIPPER,
    }),

    box(10.5, 30.2, 0.72, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(15.5, 30.2, 0.72, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(13.0, 38.8, 0.95, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(13.0, 42.8, 0.95, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),

    bumper(5.0, 45.8, 0.5, 0.8, GUIDE, GUIDE_BLOOM),
    bumper(21.0, 45.8, 0.5, 0.8, GUIDE, GUIDE_BLOOM),

    // === Zone 3: 트윈 핀볼 플리퍼 압축 챔버 (y: 52 ~ 67) ===
    ...[8.2, 9.8, 11.4, 13.0, 14.6, 16.2, 17.8].map((tx) =>
      box(tx, 54.0, 0.68, 0.22, { life: 1, restitution: 0.35, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    box(10.1, 61.5, 1.6, 0.22, {
      type: 'kinematic',
      angularVelocity: -2.6,
      restitution: 0.45,
      color: FLIPPER,
    }),
    box(15.9, 61.5, 1.6, 0.22, {
      type: 'kinematic',
      angularVelocity: 2.6,
      restitution: 0.45,
      color: FLIPPER,
    }),

    // === Zone 4: 3갈래 하이리스크·하이리턴 아레나 + 크로스 합류 믹서 (y: 72 ~ 101) ===
    polyline(
      [
        [8.6, 74.2],
        [9.0, 73.2],
        [9.4, 74.2],
      ],
      WALL,
      WALL_BLOOM
    ),
    polyline(
      [
        [9.0, 73.5],
        [9.0, 89.5],
      ],
      WALL,
      WALL_BLOOM
    ),
    polyline(
      [
        [16.6, 74.2],
        [17.0, 73.2],
        [17.4, 74.2],
      ],
      WALL,
      WALL_BLOOM
    ),
    polyline(
      [
        [17.0, 73.5],
        [17.0, 89.5],
      ],
      WALL,
      WALL_BLOOM
    ),

    box(4.8, 78.0, 1.5, 0.16, { rotation: 24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    box(6.6, 83.2, 1.5, 0.16, { rotation: -24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    bumper(5.2, 88.2, 0.48, 0.7, GUIDE, GUIDE_BLOOM),

    box(21.2, 78.0, 1.5, 0.16, { rotation: -24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    box(19.4, 83.2, 1.5, 0.16, { rotation: 24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    bumper(20.8, 88.2, 0.48, 0.7, GUIDE, GUIDE_BLOOM),

    ...[10.2, 12.0, 14.0, 15.8].map((tileX) =>
      box(tileX, 78.0, 0.72, 0.22, { life: 1, restitution: 0.4, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    ...[10.2, 12.0, 14.0, 15.8].map((tileX) =>
      box(tileX, 84.0, 0.72, 0.22, { life: 1, restitution: 0.4, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    ...gearCross(8.2, 94.8, 2.0, 2.5, FLIPPER, FLIPPER, 0.18),
    ...gearCross(17.8, 94.8, 2.0, -2.5, FLIPPER, FLIPPER, 0.18),
    bumper(13.0, 93.2, 0.95, 2.2, BUMPER),
    bumper(13.0, 99.5, 0.75, 2.2, BUMPER),

    // === Zone 5: 클라이맥스 역전 핀볼 포켓 (y: 103 ~ 130, zoomY=125) ===
    ...[6.4, 8.0, 9.6, 11.3, 13.0, 14.7, 16.4, 18.0, 19.6].map((tx) =>
      box(tx, 106.0, 0.68, 0.24, { life: 1, restitution: 0.35, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    bumper(9.2, 110.8, 0.85, 2.2, BUMPER),
    bumper(16.8, 110.8, 0.85, 2.2, BUMPER),
    bumper(13.0, 114.6, 0.95, 2.2, BUMPER),
    ...[7.6, 9.4, 11.2, 14.8, 16.6, 18.4].map((tx) =>
      box(tx, 117.6, 0.68, 0.2, { life: 1, restitution: 0.4, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    box(9.2, 120.2, 1.45, 0.2, {
      type: 'kinematic',
      angularVelocity: -2.8,
      restitution: 0.5,
      color: FLIPPER,
    }),
    box(16.8, 120.2, 1.45, 0.2, {
      type: 'kinematic',
      angularVelocity: 2.8,
      restitution: 0.5,
      color: FLIPPER,
    }),
    box(13.0, 123.6, 2.1, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.3,
      restitution: 0.5,
      color: FLIPPER,
    }),
    box(11.9, 126.4, 0.48, 0.16, { life: 1, restitution: 0.3, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(14.1, 126.4, 0.48, 0.16, { life: 1, restitution: 0.3, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
  ];

  return {
    title: 'Chaos Pinball',
    goalY: 130,
    zoomY: 125,
    adBoards: [{ x: 13.0, y: 127.0, w: 6, h: 1.4 }],
    entities,
  };
}

/**
 * Map 6: Cyber Vortex (사이버 볼텍스)
 * - 3단 네온 방화벽 돌파 + 4중 6날 사이버 소용돌이 + 벌집 파칭코 파괴 매트릭스 + 이중 나선 슬라롬 + 5단 사이버 룰렛 피니시
 */
function buildCyberVortex(): StageDef {
  const WALL = '#00f5d4';
  const WALL_BLOOM = '#00bbf9';
  const VORTEX_A = '#9b5de5';
  const VORTEX_B = '#00bbf9';
  const FW_PINK = '#f15bb5';
  const FW_YELLOW = '#fee440';
  const HYPER = '#00ff87';
  const PIN = '#38bdf8';

  const firewallRow = (baseY: number, color: string): MapEntity[] =>
    [5.8, 7.6, 9.4, 11.2, 13.0, 14.8, 16.6, 18.4, 20.2].map((tx) => {
      const dist = Math.abs(tx - 13.0);
      const y = baseY + (7.2 - dist) * 0.2;
      const rot = tx < 13.0 ? 11 : tx > 13.0 ? -11 : 0;
      return box(tx, y, 0.72, 0.22, { life: 1, rotation: rot, restitution: 0.35, color });
    });

  const honeycombEntities: MapEntity[] = [];
  const oddYs = [71.0, 84.0, 97.0];
  const evenYs = [77.5, 90.5];
  for (const ry of oddYs) {
    [6.2, 9.6, 13.0, 16.4, 19.8].forEach((px, idx) => {
      const isHyper = idx === 2 || (ry === 84.0 && (idx === 1 || idx === 3));
      honeycombEntities.push(bumper(px, ry, 0.52, isHyper ? 2.2 : 0.85, isHyper ? HYPER : PIN));
    });
    for (const bx of [7.9, 11.3, 14.7, 18.1]) {
      honeycombEntities.push(box(bx, ry, 0.72, 0.2, { life: 1, restitution: 0.35, color: FW_PINK }));
    }
  }
  for (const ry of evenYs) {
    [7.9, 11.3, 14.7, 18.1].forEach((px, idx) => {
      const isHyper = idx === 1 || idx === 2;
      honeycombEntities.push(bumper(px, ry, 0.52, isHyper ? 2.2 : 0.85, isHyper ? HYPER : PIN));
    });
    for (const bx of [5.8, 9.6, 13.0, 16.4, 20.2]) {
      honeycombEntities.push(box(bx, ry, 0.72, 0.2, { life: 1, restitution: 0.35, color: FW_YELLOW }));
    }
  }

  const entities: MapEntity[] = [
    polyline(
      [
        [16.75, -300],
        [9.25, -300],
        [9.25, 8],
        [2.4, 16],
        [2.0, 62],
        [3.6, 68],
        [3.6, 102],
        [6.2, 109],
        [6.2, 132],
        [4.8, 138],
        [4.8, 150],
        [11.3, 157],
        [11.3, 162],
      ],
      WALL,
      WALL_BLOOM
    ),
    polyline(
      [
        [16.75, -300],
        [16.75, 8],
        [23.6, 16],
        [24.0, 62],
        [22.4, 68],
        [22.4, 102],
        [19.8, 109],
        [19.8, 132],
        [21.2, 138],
        [21.2, 150],
        [14.7, 157],
        [14.7, 162],
      ],
      WALL,
      WALL_BLOOM
    ),

    ...firewallRow(13.2, FW_PINK),
    ...firewallRow(17.4, FW_YELLOW),
    ...firewallRow(21.6, FW_PINK),

    ...turbineSix(13.0, 31.2, 2.9, 2.5, VORTEX_A),
    ...turbineSix(7.2, 43.2, 3.35, -2.1, VORTEX_B),
    ...turbineSix(18.8, 43.2, 3.35, 2.1, VORTEX_B),
    bumper(13.0, 43.2, 0.85, 2.2, HYPER),
    ...turbineSix(13.0, 55.6, 3.1, -2.6, VORTEX_A),
    ...gearCross(5.6, 56.8, 1.85, 2.5, VORTEX_B, VORTEX_B, 0.18),
    ...gearCross(20.4, 56.8, 1.85, -2.5, VORTEX_B, VORTEX_B, 0.18),

    ...honeycombEntities,

    box(13.0, 111.5, 2.8, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.6,
      restitution: 0.45,
      color: VORTEX_A,
    }),
    bumper(8.6, 115.5, 0.65, 2.2, HYPER),
    bumper(17.4, 115.5, 0.65, 2.2, HYPER),
    box(13.0, 119.5, 2.8, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.8,
      restitution: 0.45,
      color: VORTEX_B,
    }),
    bumper(8.6, 123.5, 0.65, 2.2, HYPER),
    bumper(17.4, 123.5, 0.65, 2.2, HYPER),
    box(13.0, 127.5, 2.8, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.6,
      restitution: 0.45,
      color: VORTEX_A,
    }),

    ...[6.4, 8.0, 9.6, 11.3, 13.0, 14.7, 16.4, 18.0, 19.6].map((tx, idx) =>
      box(tx, 137.2, 0.68, 0.22, {
        life: 1,
        restitution: 0.35,
        color: idx % 2 === 0 ? FW_PINK : FW_YELLOW,
      })
    ),
    bumper(8.8, 142.2, 0.85, 2.2, HYPER),
    bumper(17.2, 142.2, 0.85, 2.2, HYPER),
    bumper(13.0, 146.0, 0.95, 2.2, HYPER),
    box(9.0, 150.2, 1.5, 0.2, {
      type: 'kinematic',
      angularVelocity: -2.9,
      restitution: 0.5,
      color: VORTEX_B,
    }),
    box(17.0, 150.2, 1.5, 0.2, {
      type: 'kinematic',
      angularVelocity: 2.9,
      restitution: 0.5,
      color: VORTEX_B,
    }),
    box(13.0, 153.8, 2.1, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.4,
      restitution: 0.5,
      color: VORTEX_A,
    }),
    box(11.9, 156.6, 0.48, 0.16, { life: 1, restitution: 0.3, color: FW_PINK }),
    box(14.1, 156.6, 0.48, 0.16, { life: 1, restitution: 0.3, color: FW_YELLOW }),
  ];

  return {
    title: 'Cyber Vortex',
    goalY: 160,
    zoomY: 155,
    adBoards: [{ x: 13.0, y: 157.0, w: 6, h: 1.4 }],
    entities,
  };
}

/**
 * Map 7: Serpent Slide (대협곡 슬라이드)
 * - 좌우로 크게 요동치는 초대형 S자 봅슬레이 활강 코스!
 * - 슬라이드 바닥 중간에 숨겨진 '지름길 워프 구멍(Shortcut Drop)'으로 후발 주자가 한 번에 반 바퀴 추월!
 * - 헤어핀 급커브 추월전 & 마지막 쌍방향 점프대 공중 충돌 피니시!
 */
function buildSerpentSlide(): StageDef {
  const RAIL = '#22d3ee';
  const RAIL_BLOOM = '#06b6d4';
  const CORAL = '#ff6b6b';
  const CORAL_BLOOM = '#ff4757';
  const HATCH = '#facc15';
  const HATCH_BLOOM = '#eab308';
  const APEX = '#a3e635';
  const APEX_BLOOM = '#84cc16';

  /** 경사진 슬라이드 중간에 지름길 드롭 구멍 + 파괴 해치 + 점프 범프를 생성하는 헬퍼 */
  const slideWithShortcut = (dir: 'R' | 'L', topY: number, gapCenterX: number, gapWidth: number): MapEntity[] => {
    const slope = 0.4; // 약 21.8도 고속 활강 경사
    const xStart = dir === 'R' ? 1.6 : 24.4;
    const xEnd = dir === 'R' ? 20.0 : 6.0;
    const yAt = (x: number) => Number((topY + Math.abs(x - xStart) * slope).toFixed(2));
    const sign = dir === 'R' ? 1 : -1;
    const gapStart = gapCenterX - (sign * gapWidth) / 2;
    const gapEnd = gapCenterX + (sign * gapWidth) / 2;
    const rot = dir === 'R' ? 21.8 : -21.8;

    return [
      // 전반부 활강 레일
      polyline(
        [
          [xStart, yAt(xStart)],
          [gapStart, yAt(gapStart)],
        ],
        RAIL,
        RAIL_BLOOM,
        0.18
      ),
      // 구멍 상공 공중 튕김 핀 (레일과 1.9 단위 이상 이격 -> 절대 끼이지 않고 고속 구슬만 교란!)
      bumper(gapCenterX, yAt(gapCenterX) - 2.1, 0.36, 0.9, CORAL, CORAL_BLOOM),
      // 지름길 파괴 해치 (한 번 열리면 뒤따르는 구슬들이 직하 추월!)
      box(gapCenterX, yAt(gapCenterX), gapWidth * 0.42, 0.16, {
        life: 1,
        rotation: rot,
        restitution: 0.3,
        color: HATCH,
        bloomColor: HATCH_BLOOM,
      }),
      // 후반부 활강 레일
      polyline(
        [
          [gapEnd, yAt(gapEnd)],
          [xEnd, yAt(xEnd)],
        ],
        RAIL,
        RAIL_BLOOM,
        0.18
      ),
    ];
  };

  const entities: MapEntity[] = [
    // 밀폐 외벽 캐니언 (x: 1.6 ~ 24.4)
    polyline(
      [
        [16.75, -300],
        [9.25, -300],
        [9.25, 8],
        [1.6, 14.5],
        [1.6, 127],
        [11.3, 142],
        [11.3, 148],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),
    polyline(
      [
        [16.75, -300],
        [16.75, 8],
        [24.4, 14.5],
        [24.4, 127],
        [14.7, 142],
        [14.7, 148],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),

    // === Slide 1 (좌 -> 우 활강, y: 15.5 ~ 23) ===
    ...slideWithShortcut('R', 15.5, 13.0, 2.2),
    // 우측 헤어핀 턴 1 (과속 선두는 튕겨 나가고 인코스 추월!)
    bumper(22.1, 25.4, 0.72, 2.2, CORAL, CORAL_BLOOM),
    box(20.6, 28.4, 1.45, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.5,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),

    // === Slide 2 (우 -> 좌 활강, y: 29.8 ~ 37.2) ===
    ...slideWithShortcut('L', 29.8, 12.6, 2.3),
    // 슬라이드 위 시케인 교란 바 (지름길로 밀어넣거나 추월 유발)
    box(16.8, 30.8, 1.15, 0.16, {
      type: 'kinematic',
      angularVelocity: -2.2,
      restitution: 0.4,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    // 좌측 헤어핀 턴 2
    bumper(3.9, 39.8, 0.72, 2.2, CORAL, CORAL_BLOOM),
    box(5.4, 42.8, 1.45, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.5,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),

    // === Slide 3 (좌 -> 우 고속 더블 숏컷 활강, y: 44.2 ~ 51.6) ===
    polyline(
      [
        [1.6, 44.2],
        [8.4, 46.92],
      ],
      RAIL,
      RAIL_BLOOM,
      0.18
    ),
    box(9.5, 47.36, 0.9, 0.16, { life: 1, rotation: 21.8, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    polyline(
      [
        [10.6, 47.8],
        [14.8, 49.48],
      ],
      RAIL,
      RAIL_BLOOM,
      0.18
    ),
    box(15.9, 49.92, 0.9, 0.16, { life: 1, rotation: 21.8, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    polyline(
      [
        [17.0, 50.36],
        [20.0, 51.56],
      ],
      RAIL,
      RAIL_BLOOM,
      0.18
    ),
    bumper(12.8, 47.2, 0.52, 2.2, CORAL, CORAL_BLOOM),
    // 우측 헤어핀 턴 3
    bumper(22.1, 54.4, 0.72, 2.2, CORAL, CORAL_BLOOM),
    box(20.6, 57.4, 1.45, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.6,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),

    // === Slide 4 (우 -> 좌 활강, y: 58.8 ~ 66.2) ===
    ...slideWithShortcut('L', 58.8, 13.4, 2.3),
    bumper(18.2, 59.6, 0.45, 0.85, CORAL, CORAL_BLOOM),
    // 좌측 헤어핀 턴 4
    bumper(3.9, 68.8, 0.72, 2.2, CORAL, CORAL_BLOOM),
    box(5.4, 71.8, 1.45, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.6,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),

    // === Slide 5 (좌 -> 우 활강, y: 73.2 ~ 80.6) ===
    ...slideWithShortcut('R', 73.2, 12.8, 2.3),
    box(8.8, 74.2, 1.15, 0.16, {
      type: 'kinematic',
      angularVelocity: 2.3,
      restitution: 0.4,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    // 우측 헤어핀 턴 5
    bumper(22.1, 83.2, 0.72, 2.2, CORAL, CORAL_BLOOM),
    box(20.6, 86.2, 1.45, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.7,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),

    // === Slide 6 (우 -> 좌 마지막 협곡 활강, y: 87.6 ~ 95.0) ===
    ...slideWithShortcut('L', 87.6, 13.2, 2.4),
    // 좌측 헤어핀 턴 6
    bumper(3.9, 97.6, 0.72, 2.2, CORAL, CORAL_BLOOM),
    box(5.4, 100.6, 1.45, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.7,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),

    // === Finale: 쌍방향 협곡 점프대 & 공중 정면충돌 피니시 (y: 105 ~ 146, zoomY=141) ===
    // 좌->중앙 고속 점프대 (본선 코스) vs 우->중앙 고속 점프대 (지름길 직하 코스)
    polyline(
      [
        [1.6, 106.5],
        [10.2, 112.0],
      ],
      RAIL,
      RAIL_BLOOM,
      0.22
    ),
    polyline(
      [
        [24.4, 106.5],
        [15.8, 112.0],
      ],
      RAIL,
      RAIL_BLOOM,
      0.22
    ),
    // 점프대 중앙 파괴 리본 (첫 점프 주자 감속 -> 뒤이어 날아오는 구슬과 공중 충돌!)
    box(11.6, 113.0, 0.65, 0.18, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(13.0, 113.0, 0.65, 0.18, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(14.4, 113.0, 0.65, 0.18, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),

    // 협곡 급류 바운스 바위 + 막판 대역전 급류 플리퍼 & 스피너
    bumper(8.6, 119.5, 0.9, 2.2, CORAL, CORAL_BLOOM),
    bumper(17.4, 119.5, 0.9, 2.2, CORAL, CORAL_BLOOM),
    bumper(13.0, 123.5, 0.95, 2.2, CORAL, CORAL_BLOOM),
    // 전폭 급류 브레이크 해치 (선두 감속 -> 후발 합류)
    ...[6.8, 8.6, 10.4, 12.2, 13.8, 15.6, 17.4, 19.2].map((tx) =>
      box(tx, 127.0, 0.72, 0.2, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM })
    ),
    box(9.0, 131.5, 1.55, 0.2, {
      type: 'kinematic',
      angularVelocity: -2.8,
      restitution: 0.5,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    box(17.0, 131.5, 1.55, 0.2, {
      type: 'kinematic',
      angularVelocity: 2.8,
      restitution: 0.5,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    // 슬로우모션 직전 최종 라스트 턴 바
    box(13.0, 136.8, 2.1, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.3,
      restitution: 0.48,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    box(11.9, 140.2, 0.48, 0.15, { life: 1, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(14.1, 140.2, 0.48, 0.15, { life: 1, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
  ];

  return {
    title: 'Serpent Slide',
    goalY: 146,
    zoomY: 141,
    adBoards: [{ x: 13.0, y: 142.5, w: 6, h: 1.4 }],
    entities,
  };
}

/**
 * Map 8: Lotto Tumbler (로또 추첨기)
 * - 거대한 원형 유리 로또 드럼 3단 구성! (상단 로또통 -> 쌍둥이 세탁기 미니 드럼 -> 최종 대박 로또통)
 * - 구슬들이 둥근 드럼 벽을 타고 위로 퍼 올려지며 공중에서 섞이다가 좁은 추첨 노즐로 하나씩 튕겨 나오는 독보적 구조!
 */
function buildLottoTumbler(): StageDef {
  const GLASS = '#e0f2fe';
  const GLASS_BLOOM = '#38bdf8';
  const GOLD = '#fbbf24';
  const GOLD_BLOOM = '#f59e0b';
  const LOTTO_RED = '#f43f5e';
  const LOTTO_RED_BLOOM = '#fb7185';
  const TICKET = '#34d399';
  const TICKET_BLOOM = '#10b981';

  // 좌측 연속 외벽 (원형 유리 드럼 1 -> 좌측 미니 드럼 -> 최종 대형 로또 드럼(85% 구간 직격!) -> 추첨 노즐)
  const leftOuter: [number, number][] = [
    [16.75, -300],
    [9.25, -300],
    [9.25, 8],
    [9.25, 17.0],
    ...arcPoints(13.0, 26.5, 10.2, 248, 101, 18),
    ...arcPoints(7.2, 62.0, 5.6, 230, 82, 14),
    [8.95, 82.0],
    [8.95, 102.0],
    ...arcPoints(13.0, 112.0, 10.8, 248, 97, 18),
    [8.0, 128.0],
    [11.3, 136.5],
    [11.3, 142.0],
  ];
  const rightOuter = mirrorPoints(leftOuter.slice(1)); // top cap([16.75,-300]) 중복 제외

  // 쌍둥이 미니 드럼 사이를 가르는 중앙 유리 아일랜드 (좌/우 미니 드럼 내벽 일체형)
  const centerIsland: [number, number][] = [
    [13.0, 43.0],
    ...arcPoints(7.2, 62.0, 5.6, -48, 44, 10),
    [13.0, 70.5],
    ...arcPoints(18.8, 62.0, 5.6, 136, 228, 10),
    [13.0, 43.0],
  ];

  const entities: MapEntity[] = [
    polyline(leftOuter, GLASS, GLASS_BLOOM, 0.28),
    polyline(rightOuter, GLASS, GLASS_BLOOM, 0.28),
    polyline(centerIsland, GLASS, GLASS_BLOOM, 0.28),

    // === Drum 1: 상단 로또 추첨통 (center: 13, 26.5, r: 10.2) ===
    box(13.0, 26.5, 8.9, 0.24, {
      type: 'kinematic',
      rotation: 0,
      angularVelocity: 1.45,
      restitution: 0.35,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    box(13.0, 26.5, 5.2, 0.22, {
      type: 'kinematic',
      rotation: 90,
      angularVelocity: 1.45,
      restitution: 0.35,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    // 드럼 1 내부 4점 교반 범퍼
    bumper(8.0, 21.5, 0.58, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(18.0, 21.5, 0.58, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(8.8, 31.8, 0.48, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(17.2, 31.8, 0.48, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    // 드럼 1 출구 노즐 봉인 티켓
    box(13.0, 36.8, 1.2, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),

    // === Drum 2: 쌍둥이 세탁기 미니 드럼 (좌: 7.2,62 / 우: 18.8,62, r: 5.6) ===
    ...gearCross(7.2, 62.0, 4.35, -2.15, GOLD, GOLD_BLOOM, 0.2),
    ...gearCross(18.8, 62.0, 4.35, 2.15, GOLD, GOLD_BLOOM, 0.2),
    // 미니 드럼 배출구 정면 충돌 주얼 + 중간 믹서 바
    bumper(13.0, 77.2, 0.85, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(10.5, 84.0, 0.45, 0.9, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(15.5, 84.0, 0.45, 0.9, LOTTO_RED, LOTTO_RED_BLOOM),
    box(13.0, 90.0, 2.4, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.3,
      restitution: 0.4,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    // 최종 드럼 진입구 봉인 티켓
    box(11.0, 97.5, 0.72, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(13.0, 97.5, 0.72, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(15.0, 97.5, 0.72, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),

    // === Drum 3: 최종 대박 로또 추첨통 (center: 13, 112.0, r: 10.8 — 좁은 로또 노즐 & 6날 스쿠프!) ===
    ...turbineSix(13.0, 112.0, 9.3, -2.1, GOLD, GOLD_BLOOM, 0.22),
    // 드럼 3 내부 5점 잭팟 바운스 볼 (노즐 직상단 중앙 + 좌우 교반!)
    bumper(7.4, 107.0, 0.7, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(18.6, 107.0, 0.7, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(8.6, 117.2, 0.55, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(17.4, 117.2, 0.55, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(13.0, 119.8, 0.72, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    // 추첨 노즐 입구 파괴 티켓 봉인 (선두가 뚫는 동안 드럼 속 다른 구슬이 쏟아져 합류!)
    box(11.9, 122.9, 0.52, 0.18, { life: 1, restitution: 0.35, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(13.0, 122.9, 0.52, 0.18, { life: 1, restitution: 0.35, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(14.1, 122.9, 0.52, 0.18, { life: 1, restitution: 0.35, color: TICKET, bloomColor: TICKET_BLOOM }),

    // === Finale: 추첨 노즐 & 마지막 잭팟 역전 포켓 (y: 124 ~ 140, zoomY=135) ===
    bumper(10.3, 126.8, 0.65, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(15.7, 126.8, 0.65, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    box(13.0, 130.8, 2.15, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.5,
      restitution: 0.5,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    box(11.9, 134.8, 0.48, 0.16, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(14.1, 134.8, 0.48, 0.16, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
  ];

  return {
    title: 'Lotto Tumbler',
    goalY: 140,
    zoomY: 135,
    adBoards: [{ x: 13.0, y: 136.8, w: 6, h: 1.4 }],
    entities,
  };
}

export const newStages: StageDef[] = [
  buildChaosPinball(),
  buildCyberVortex(),
  buildSerpentSlide(),
  buildLottoTumbler(),
];
