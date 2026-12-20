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
 * - 구간마다 기믹이 확 바뀌는 어드벤처 협곡 슬라이드!
 *   1) 물결 봅슬레이 & 킥 휠 턴
 *   2) 부서지는 현수교 & 트윈 교란 패들
 *   3) 급류 폭포 파칭코 + 6날 수차 + 바위 분기점
 *   4) 더블 숏컷 고속 슬라이드 & 슬라롬 게이트
 *   5) 브레이크 댐 & 역주행 스쿠프 턴
 *   6) 쌍방향 스키점프 공중 충돌 + 소용돌이 터빈 + 트윈 플리퍼 피니시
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
  const AMETHYST = '#c084fc';
  const AMETHYST_BLOOM = '#a855f7';
  const RAPID = '#fb923c';
  const RAPID_BLOOM = '#f97316';

  const entities: MapEntity[] = [
    // 밀폐 외벽 캐니언 (x: 1.6 ~ 24.4, y: -300 ~ 150)
    polyline(
      [
        [16.75, -300],
        [9.25, -300],
        [9.25, 8],
        [1.6, 14.2],
        [1.6, 48.0],
        [2.6, 54.0],
        [1.6, 62.0],
        [1.6, 128.0],
        [11.3, 143.5],
        [11.3, 150.0],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),
    polyline(
      [
        [16.75, -300],
        [16.75, 8],
        [24.4, 14.2],
        [24.4, 48.0],
        [23.4, 54.0],
        [24.4, 62.0],
        [24.4, 128.0],
        [14.7, 143.5],
        [14.7, 150.0],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),

    // === Zone 1: 물결 봅슬레이 & 4날 킥 휠 헤어핀 (좌 -> 우, y: 14.5 ~ 29) ===
    // 입구 고속 분배 스피너 (초반부터 좌우·중앙 산개)
    box(13.0, 11.8, 2.0, 0.17, {
      type: 'kinematic',
      angularVelocity: 2.6,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    // 물결형 전반부 슬라이드 레일
    polyline(
      [
        [1.6, 15.2],
        [5.2, 16.5],
        [7.4, 18.2],
        [10.8, 18.9],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),
    // 1번 숏컷 파괴 해치 + 상공 바운스 크리스탈
    box(12.2, 19.6, 1.0, 0.18, { life: 1, rotation: 22, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    bumper(12.2, 16.9, 0.46, 2.2, AMETHYST, AMETHYST_BLOOM),
    // 후반부 가속 램프 (완만 -> 급경사 2단 다운힐 -> 끼임 0!)
    polyline(
      [
        [13.6, 20.3],
        [16.8, 21.2],
        [20.0, 23.0],
      ],
      RAIL,
      RAIL_BLOOM,
      0.24
    ),
    // 우측 헤어핀 턴: 고반발 코너 바위 + 4날 회전 킥 휠 + 사이드 범퍼
    bumper(22.4, 21.6, 0.72, 2.2, CORAL, CORAL_BLOOM),
    bumper(22.5, 25.4, 0.56, 2.2, AMETHYST, AMETHYST_BLOOM),
    ...gearCross(19.6, 27.6, 1.95, 2.7, RAPID, RAPID_BLOOM, 0.17),

    // === Zone 2: 부서지는 현수교 & 트윈 교란 패들 (우 -> 좌, y: 30 ~ 45) ===
    polyline(
      [
        [24.4, 30.8],
        [18.6, 33.1],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),
    // 현수교 구간: 부서지는 널빤지 5칸 (앞선 주자가 무너뜨리면 뒷주자는 직하 추월!)
    box(16.9, 33.8, 0.72, 0.18, { life: 1, rotation: 21, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(14.9, 34.6, 0.72, 0.18, { life: 1, rotation: 21, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(12.9, 35.4, 0.72, 0.18, { life: 1, rotation: 21, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(10.9, 36.2, 0.72, 0.18, { life: 1, rotation: 21, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(8.9, 37.0, 0.72, 0.18, { life: 1, rotation: 21, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    // 현수교 위 교란 트윈 패들 (역회전으로 다리 위 구슬을 공중으로 튕김)
    box(16.4, 31.2, 1.15, 0.16, {
      type: 'kinematic',
      angularVelocity: -2.8,
      restitution: 0.48,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    box(10.6, 33.5, 1.15, 0.16, {
      type: 'kinematic',
      angularVelocity: 2.8,
      restitution: 0.48,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    // 현수교 하단 고반발 바위 (무너진 구슬들이 옆으로 튀며 난투)
    bumper(13.0, 39.2, 0.68, 2.2, CORAL, CORAL_BLOOM),
    // 좌측 교각 레일 + 헤어핀 범퍼 포켓
    polyline(
      [
        [7.4, 37.6],
        [4.8, 38.7],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),
    bumper(3.4, 41.2, 0.75, 2.2, CORAL, CORAL_BLOOM),
    ...gearCross(6.2, 43.4, 1.95, -2.7, RAPID, RAPID_BLOOM, 0.17),

    // === Zone 3: 급류 폭포 파칭코 & 6날 협곡 수차 (중앙 아레나, y: 47 ~ 69) ===
    // 양측 급경사 유입 가이드 (협곡 폭포로 일제히 쏟아짐)
    polyline(
      [
        [1.6, 47.6],
        [7.8, 50.8],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),
    polyline(
      [
        [24.4, 47.6],
        [18.2, 50.8],
      ],
      RAIL,
      RAIL_BLOOM,
      0.2
    ),
    // 파칭코 급류 핀 (상단 5핀 + 좌우 바운스 크리스탈)
    bumper(6.4, 54.4, 0.5, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(9.8, 54.8, 0.44, 0.9, HATCH, HATCH_BLOOM),
    bumper(13.0, 53.8, 0.62, 2.2, CORAL, CORAL_BLOOM),
    bumper(16.2, 54.8, 0.44, 0.9, HATCH, HATCH_BLOOM),
    bumper(19.6, 54.4, 0.5, 2.2, AMETHYST, AMETHYST_BLOOM),
    // 폭포 한가운데 6날 협곡 수차 (물보라처럼 사방으로 튕겨 올려 혼전 유발!)
    ...turbineSix(13.0, 61.2, 3.05, 2.35, RAPID, RAPID_BLOOM, 0.17),
    // 좌우 보조 회전 패들 (수차에서 튕겨 나온 구슬을 재투입)
    box(5.6, 61.2, 1.55, 0.17, {
      type: 'kinematic',
      angularVelocity: -2.9,
      restitution: 0.48,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    box(20.4, 61.2, 1.55, 0.17, {
      type: 'kinematic',
      angularVelocity: 2.9,
      restitution: 0.48,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    // 폭포 바닥 분기 바위 + 파괴 봉인층
    bumper(8.6, 67.2, 0.62, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(17.4, 67.2, 0.62, 2.2, AMETHYST, AMETHYST_BLOOM),
    box(11.4, 67.4, 0.72, 0.19, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(13.0, 67.4, 0.72, 0.19, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(14.6, 67.4, 0.72, 0.19, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),

    // === Zone 4: 더블 숏컷 고속 슬라이드 & 슬라롬 게이트 (좌 -> 우, y: 71 ~ 86) ===
    polyline(
      [
        [1.6, 71.2],
        [7.4, 73.6],
      ],
      RAIL,
      RAIL_BLOOM,
      0.18
    ),
    box(8.8, 74.18, 0.9, 0.17, { life: 1, rotation: 22.5, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    polyline(
      [
        [10.2, 74.76],
        [14.8, 76.66],
      ],
      RAIL,
      RAIL_BLOOM,
      0.18
    ),
    box(16.2, 77.24, 0.9, 0.17, { life: 1, rotation: 22.5, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    polyline(
      [
        [17.6, 77.82],
        [20.2, 78.9],
      ],
      RAIL,
      RAIL_BLOOM,
      0.18
    ),
    // 슬라이드 위 슬라롬 장애물 (크리스탈 범퍼 + 회전 바)
    bumper(12.2, 73.2, 0.56, 2.2, AMETHYST, AMETHYST_BLOOM),
    box(15.6, 74.4, 1.1, 0.16, {
      type: 'kinematic',
      angularVelocity: 2.8,
      restitution: 0.45,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    // 우측 미니 핀볼 헤어핀 턴
    bumper(22.4, 80.6, 0.72, 2.2, CORAL, CORAL_BLOOM),
    bumper(19.0, 82.8, 0.52, 2.2, AMETHYST, AMETHYST_BLOOM),
    ...gearCross(21.2, 84.8, 1.75, -2.9, RAPID, RAPID_BLOOM, 0.17),

    // === Zone 5: 톱니 봅슬레이 & 브레이크 댐 + 역류 스쿠프 (우 -> 좌, y: 87 ~ 105) ===
    // 2단 변속 물결 레일 (전 구간 하향 경사로 정체 없이 통통 튀며 가속!)
    polyline(
      [
        [24.4, 87.2],
        [20.8, 88.9],
        [18.8, 89.4],
        [15.6, 91.0],
      ],
      RAIL,
      RAIL_BLOOM,
      0.24
    ),
    // 중앙 브레이크 댐 (선두가 먼저 막혀 깨는 사이 뒷주자 대거 추월!)
    box(13.8, 91.5, 0.82, 0.2, { life: 1, rotation: -20, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(12.0, 92.2, 0.82, 0.2, { life: 1, rotation: -20, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    bumper(13.0, 89.0, 0.52, 2.2, CORAL, CORAL_BLOOM),
    polyline(
      [
        [10.2, 92.9],
        [6.4, 94.6],
      ],
      RAIL,
      RAIL_BLOOM,
      0.22
    ),
    // 우->좌 슬라이드 위 가속 바운스 바위
    bumper(17.8, 95.8, 0.6, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(13.0, 97.6, 0.65, 2.2, CORAL, CORAL_BLOOM),
    // 좌측 역류 스쿠프 4날 휠 (앞선 구슬을 다시 위로 퍼 올려 마지막 점프대 대혼전!)
    ...gearCross(5.2, 99.6, 2.25, -2.5, RAPID, RAPID_BLOOM, 0.18),
    bumper(3.2, 95.6, 0.55, 2.2, CORAL, CORAL_BLOOM),
    // 중앙 하단 가로지르는 2차 브레이크 바
    ...[8.6, 10.6, 15.4, 17.4].map((tx) =>
      box(tx, 102.6, 0.72, 0.2, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM })
    ),

    // === Zone 6: 쌍방향 고속 점프대 공중 충돌 & 협곡 소용돌이 피니시 (y: 106 ~ 148, zoomY=143) ===
    // 좌->중앙 & 우->중앙 2단 급경사 램프 (전 구간 하향 경사로 정체 0!)
    polyline(
      [
        [1.6, 106.2],
        [6.8, 109.6],
        [10.0, 110.6],
      ],
      RAIL,
      RAIL_BLOOM,
      0.28
    ),
    polyline(
      [
        [24.4, 106.2],
        [19.2, 109.6],
        [16.0, 110.6],
      ],
      RAIL,
      RAIL_BLOOM,
      0.28
    ),
    // 공중 정면충돌 크리스탈 리본 + 중앙 메가 범퍼
    box(11.6, 110.8, 0.6, 0.18, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(13.0, 110.8, 0.6, 0.18, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(14.4, 110.8, 0.6, 0.18, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM }),
    bumper(13.0, 114.8, 0.95, 2.2, CORAL, CORAL_BLOOM),
    // 협곡 소용돌이 6날 터빈 + 양옆 급류 바위
    bumper(6.8, 118.4, 0.8, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(19.2, 118.4, 0.8, 2.2, AMETHYST, AMETHYST_BLOOM),
    ...turbineSix(13.0, 122.4, 2.75, -2.6, RAPID, RAPID_BLOOM, 0.17),
    // 전폭 급류 브레이크 해치 (선두 압축 -> 막판 대역전 기회!)
    ...[6.4, 8.2, 10.0, 11.6, 13.0, 14.4, 16.0, 17.8, 19.6].map((tx) =>
      box(tx, 128.4, 0.72, 0.22, { life: 1, restitution: 0.35, color: HATCH, bloomColor: HATCH_BLOOM })
    ),
    // 막판 역전 상향 스윕 트윈 플리퍼 + 잭팟 리바운드 범퍼 트라이앵글
    box(8.8, 133.2, 1.75, 0.2, {
      type: 'kinematic',
      angularVelocity: -3.0,
      restitution: 0.52,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    box(17.2, 133.2, 1.75, 0.2, {
      type: 'kinematic',
      angularVelocity: 3.0,
      restitution: 0.52,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    bumper(13.0, 135.2, 0.85, 2.2, CORAL, CORAL_BLOOM),
    bumper(9.6, 138.0, 0.52, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(16.4, 138.0, 0.52, 2.2, AMETHYST, AMETHYST_BLOOM),
    // 슬로우모션(zoomY=143) 직전 라스트 턴 게이트 & 피니시 리본
    box(13.0, 139.6, 2.25, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.5,
      restitution: 0.5,
      color: APEX,
      bloomColor: APEX_BLOOM,
    }),
    box(11.9, 142.2, 0.48, 0.15, { life: 1, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
    box(14.1, 142.2, 0.48, 0.15, { life: 1, restitution: 0.3, color: HATCH, bloomColor: HATCH_BLOOM }),
  ];

  return {
    title: 'Serpent Slide',
    goalY: 148,
    zoomY: 143,
    adBoards: [{ x: 13.0, y: 144.8, w: 6, h: 1.4 }],
    entities,
  };
}

/**
 * Map 8: Lotto Tumbler (로또 추첨기)
 * - 거대한 원형 유리 로또 드럼 3단 + 네온 티켓 캐스케이드 + 잭팟 슬롯 릴 + VIP 트윈 플리퍼 피니시!
 * - 드럼 벽을 타고 천장까지 퍼 올려지는 역주행 로또 스쿠프와 좁은 추첨 노즐로 끝까지 결과를 알 수 없는 대역전 머신!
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
  const AMETHYST = '#c084fc';
  const AMETHYST_BLOOM = '#a855f7';
  const MAGENTA = '#f472b6';
  const MAGENTA_BLOOM = '#ec4899';

  // 좌측 연속 외벽 (Drum 1 -> 티켓 캐스케이드 -> 좌측 미니 드럼 -> 잭팟 슬롯 챔버 -> Grand Drum 3 -> VIP 피니시)
  const leftOuter: [number, number][] = [
    [16.75, -300],
    [9.25, -300],
    [9.25, 8],
    [9.25, 17.0],
    ...arcPoints(13.0, 26.5, 10.2, 248, 102, 18),
    [8.2, 43.0],
    [3.8, 52.0],
    ...arcPoints(7.2, 63.0, 5.6, 232, 84, 14),
    [8.2, 74.0],
    [3.6, 82.0],
    [3.6, 98.0],
    [8.8, 105.5],
    [8.8, 109.5],
    ...arcPoints(13.0, 118.5, 10.8, 248, 97, 18),
    [7.2, 134.5],
    [7.2, 149.0],
    [11.3, 156.5],
    [11.3, 162.5],
  ];
  const rightOuter = mirrorPoints(leftOuter.slice(1));

  // 쌍둥이 미니 드럼 사이를 가르는 중앙 유리 아일랜드
  const centerIsland: [number, number][] = [
    [13.0, 49.0],
    ...arcPoints(7.2, 63.0, 5.6, -48, 44, 10),
    [13.0, 72.0],
    ...arcPoints(18.8, 63.0, 5.6, 136, 228, 10),
    [13.0, 49.0],
  ];

  const entities: MapEntity[] = [
    polyline(leftOuter, GLASS, GLASS_BLOOM, 0.28),
    polyline(rightOuter, GLASS, GLASS_BLOOM, 0.28),
    polyline(centerIsland, GLASS, GLASS_BLOOM, 0.28),

    // === Drum 1: 1차 골든 추첨통 (center: 13, 26.5, r: 10.2) ===
    // 6날 골든 로또 스쿠프로 업그레이드!
    ...turbineSix(13.0, 26.5, 8.85, 1.85, GOLD, GOLD_BLOOM, 0.22),
    // 드럼 1 내부 6점 주얼 범퍼 링
    bumper(7.6, 21.8, 0.58, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(18.4, 21.8, 0.58, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(6.2, 27.0, 0.48, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(19.8, 27.0, 0.48, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(8.8, 32.0, 0.52, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(17.2, 32.0, 0.52, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    // 드럼 1 출구 노즐 봉인 티켓
    box(11.9, 36.8, 0.55, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(14.1, 36.8, 0.55, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),

    // === Zone 2: 네온 티켓 캐스케이드 (y: 39 ~ 54) ===
    // 폭발하는 보너스 티켓 아치 + 분배 스피너
    box(10.0, 41.2, 0.72, 0.18, { life: 1, restitution: 0.35, color: MAGENTA, bloomColor: MAGENTA_BLOOM }),
    box(13.0, 41.2, 0.72, 0.18, { life: 1, restitution: 0.35, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(16.0, 41.2, 0.72, 0.18, { life: 1, restitution: 0.35, color: MAGENTA, bloomColor: MAGENTA_BLOOM }),
    box(13.0, 45.2, 2.35, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.6,
      restitution: 0.48,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    bumper(7.6, 48.0, 0.55, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(18.4, 48.0, 0.55, 2.2, AMETHYST, AMETHYST_BLOOM),

    // === Drum 2: 쌍둥이 세탁기 미니 드럼 (좌: 7.2,63 / 우: 18.8,63, r: 5.6) ===
    ...gearCross(7.2, 63.0, 4.35, -2.45, GOLD, GOLD_BLOOM, 0.2),
    ...gearCross(18.8, 63.0, 4.35, 2.45, GOLD, GOLD_BLOOM, 0.2),
    // 미니 드럼 배출구 티켓 씰
    box(7.8, 70.0, 0.65, 0.17, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(18.2, 70.0, 0.65, 0.17, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),

    // === Zone 3: 잭팟 슬롯 릴 챔버 (y: 75 ~ 106) ===
    // 상단 코인 리바운드 트라이앵글
    bumper(13.0, 77.2, 0.88, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(8.2, 81.8, 0.65, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(17.8, 81.8, 0.65, 2.2, AMETHYST, AMETHYST_BLOOM),
    // 슬롯 릴 1층 파괴 씰 (골드/마젠타/에메랄드)
    ...[6.0, 8.0, 10.0, 12.0, 14.0, 16.0, 18.0, 20.0].map((tx, idx) =>
      box(tx, 85.8, 0.72, 0.2, {
        life: 1,
        restitution: 0.35,
        color: idx % 3 === 0 ? MAGENTA : idx % 3 === 1 ? GOLD : TICKET,
        bloomColor: idx % 3 === 0 ? MAGENTA_BLOOM : idx % 3 === 1 ? GOLD_BLOOM : TICKET_BLOOM,
      })
    ),
    // 트윈 카지노 코인 스피너
    box(8.4, 90.8, 1.95, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.7,
      restitution: 0.45,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    box(17.6, 90.8, 1.95, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.7,
      restitution: 0.45,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    bumper(13.0, 91.2, 0.78, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    // 슬롯 릴 2층 파괴 씰
    ...[6.8, 8.8, 10.8, 13.0, 15.2, 17.2, 19.2].map((tx, idx) =>
      box(tx, 96.4, 0.72, 0.2, {
        life: 1,
        restitution: 0.35,
        color: idx % 2 === 0 ? TICKET : MAGENTA,
        bloomColor: idx % 2 === 0 ? TICKET_BLOOM : MAGENTA_BLOOM,
      })
    ),
    // Grand Drum 진입 스피너
    box(13.0, 102.0, 2.25, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.5,
      restitution: 0.45,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    // 최종 드럼 진입구 봉인 티켓
    box(11.1, 106.8, 0.7, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(13.0, 106.8, 0.7, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(14.9, 106.8, 0.7, 0.18, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),

    // === Drum 3: 파이널 대박 로또 추첨통 (center: 13, 118.5, r: 10.8) ===
    ...turbineSix(13.0, 118.5, 9.3, -2.15, GOLD, GOLD_BLOOM, 0.22),
    // 드럼 3 내부 7점 잭팟 주얼 링 (노즐 직상단 중앙 범퍼 포함 -> 끝까지 대역전!)
    bumper(7.4, 113.5, 0.7, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(18.6, 113.5, 0.7, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(5.8, 119.0, 0.52, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(20.2, 119.0, 0.52, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(8.6, 123.8, 0.55, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(17.4, 123.8, 0.55, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(13.0, 126.2, 0.74, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    // 추첨 노즐 입구 파괴 티켓 봉인
    box(11.9, 129.4, 0.52, 0.18, { life: 1, restitution: 0.35, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(13.0, 129.4, 0.52, 0.18, { life: 1, restitution: 0.35, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(14.1, 129.4, 0.52, 0.18, { life: 1, restitution: 0.35, color: TICKET, bloomColor: TICKET_BLOOM }),

    // === Zone 4: VIP 잭팟 피니시 볼 & 트윈 플리퍼 (y: 132 ~ 160, zoomY=155) ===
    bumper(9.6, 134.8, 0.72, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(16.4, 134.8, 0.72, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    // 전폭 5칸 JACKPOT 봉인벽 (선두 압축 -> 후발주자 대역전 찬스!)
    ...[9.0, 11.0, 13.0, 15.0, 17.0].map((tx, idx) =>
      box(tx, 138.8, 0.76, 0.2, {
        life: 1,
        restitution: 0.35,
        color: idx % 2 === 0 ? MAGENTA : GOLD,
        bloomColor: idx % 2 === 0 ? MAGENTA_BLOOM : GOLD_BLOOM,
      })
    ),
    // 상향 스윕 VIP 골든 트윈 플리퍼 (결승 직전 마지막 역전 드라마!)
    box(9.6, 143.6, 1.95, 0.2, {
      type: 'kinematic',
      angularVelocity: -3.1,
      restitution: 0.54,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    box(16.4, 143.6, 1.95, 0.2, {
      type: 'kinematic',
      angularVelocity: 3.1,
      restitution: 0.54,
      color: GOLD,
      bloomColor: GOLD_BLOOM,
    }),
    // 잭팟 리바운드 트라이앵글 + 최종 6날 골든 로또 턴스타일
    bumper(13.0, 146.2, 0.85, 2.2, LOTTO_RED, LOTTO_RED_BLOOM),
    bumper(9.2, 148.6, 0.52, 2.2, AMETHYST, AMETHYST_BLOOM),
    bumper(16.8, 148.6, 0.52, 2.2, AMETHYST, AMETHYST_BLOOM),
    ...turbineSix(13.0, 152.2, 2.15, 2.6, GOLD, GOLD_BLOOM, 0.17),
    box(11.9, 156.0, 0.48, 0.16, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
    box(14.1, 156.0, 0.48, 0.16, { life: 1, restitution: 0.3, color: TICKET, bloomColor: TICKET_BLOOM }),
  ];

  return {
    title: 'Lotto Tumbler',
    goalY: 160,
    zoomY: 155,
    adBoards: [{ x: 13.0, y: 157.2, w: 6, h: 1.4 }],
    entities,
  };
}

export const newStages: StageDef[] = [
  buildChaosPinball(),
  buildCyberVortex(),
  buildSerpentSlide(),
  buildLottoTumbler(),
];
