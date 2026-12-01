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
    // 좌측 외벽 (스폰 슈트 y=-300..8 ~ 결승 슈트 y=132, y=33.8에 일체형 핀볼 킥커 범프 포함)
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
    // 우측 외벽 (완전 대칭)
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
    // 중앙 돌파 크리스탈 게이트
    box(11.5, 21.2, 0.62, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(13.0, 21.2, 0.62, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(14.5, 21.2, 0.62, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),

    // === Zone 2: 네온 범퍼 다이아몬드 아레나 (y: 25 ~ 49) ===
    // 고반발 핀볼 범퍼 9개 (외벽과 충분한 이격 유지)
    bumper(7.8, 26.8, 0.95, 2.2, BUMPER),
    bumper(13.0, 26.2, 0.75, 2.2, BUMPER),
    bumper(18.2, 26.8, 0.95, 2.2, BUMPER),
    bumper(13.0, 33.8, 1.2, 2.2, BUMPER),
    bumper(7.4, 40.0, 1.0, 2.2, BUMPER),
    bumper(18.6, 40.0, 1.0, 2.2, BUMPER),
    bumper(10.4, 46.2, 0.85, 2.2, BUMPER),
    bumper(15.6, 46.2, 0.85, 2.2, BUMPER),

    // 중앙/측면 회전 교반 바 (선두 교체 극대화)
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

    // 중앙 급행로 파괴 쉴드
    box(10.5, 30.2, 0.72, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(15.5, 30.2, 0.72, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(13.0, 38.8, 0.95, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),
    box(13.0, 42.8, 0.95, 0.22, { life: 1, restitution: 0.5, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM }),

    bumper(5.0, 45.8, 0.5, 0.8, GUIDE, GUIDE_BLOOM),
    bumper(21.0, 45.8, 0.5, 0.8, GUIDE, GUIDE_BLOOM),

    // === Zone 3: 트윈 핀볼 플리퍼 압축 챔버 (y: 52 ~ 67) ===
    // 1단 전폭 파괴 크리스탈 댐 (선두 그룹이 모여서 동시에 플리퍼로 진입)
    ...[8.2, 9.8, 11.4, 13.0, 14.6, 16.2, 17.8].map((tx) =>
      box(tx, 54.0, 0.68, 0.22, { life: 1, restitution: 0.35, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    // 상향 스윕 트윈 플리퍼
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

    // 좌측 안정 슬라롬 레인 (x: 2.4 ~ 9.0)
    box(4.8, 78.0, 1.5, 0.16, { rotation: 24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    box(6.6, 83.2, 1.5, 0.16, { rotation: -24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    bumper(5.2, 88.2, 0.48, 0.7, GUIDE, GUIDE_BLOOM),

    // 우측 안정 슬라롬 레인 (x: 17.0 ~ 23.6)
    box(21.2, 78.0, 1.5, 0.16, { rotation: -24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    box(19.4, 83.2, 1.5, 0.16, { rotation: 24, restitution: 0.35, color: GUIDE, bloomColor: GUIDE_BLOOM }),
    bumper(20.8, 88.2, 0.48, 0.7, GUIDE, GUIDE_BLOOM),

    // 중앙 급행 리스크 레인: 2단 파괴 크리스탈 + 출구 크로스 믹서
    ...[10.2, 12.0, 14.0, 15.8].map((tileX) =>
      box(tileX, 78.0, 0.72, 0.22, { life: 1, restitution: 0.4, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    ...[10.2, 12.0, 14.0, 15.8].map((tileX) =>
      box(tileX, 84.0, 0.72, 0.22, { life: 1, restitution: 0.4, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    // 3레인 합류 크로스 믹서 (세 갈래가 정면 충돌하며 선두 대거 교체!)
    ...gearCross(8.2, 94.8, 2.0, 2.5, FLIPPER, FLIPPER, 0.18),
    ...gearCross(17.8, 94.8, 2.0, -2.5, FLIPPER, FLIPPER, 0.18),
    bumper(13.0, 93.2, 0.95, 2.2, BUMPER),
    bumper(13.0, 99.5, 0.75, 2.2, BUMPER),

    // === Zone 5: 클라이맥스 역전 핀볼 포켓 (y: 103 ~ 130, zoomY=125) ===
    // 1단계: 전폭 파괴 크리스탈 브레이크 월 (선두 감속 -> 후발주자 대거 합류!)
    ...[6.4, 8.0, 9.6, 11.3, 13.0, 14.7, 16.4, 18.0, 19.6].map((tx) =>
      box(tx, 106.0, 0.68, 0.24, { life: 1, restitution: 0.35, color: CRYSTAL, bloomColor: CRYSTAL_BLOOM })
    ),
    // 2단계: 트리플 핀볼 범퍼 믹서 (막판 대역전 유도)
    bumper(9.2, 110.8, 0.85, 2.2, BUMPER),
    bumper(16.8, 110.8, 0.85, 2.2, BUMPER),
    bumper(13.0, 114.6, 0.95, 2.2, BUMPER),
    // 3단계: 2차 파괴 크리스탈 쉴드 + 트윈 미니 플리퍼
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
    // 4단계: 슬로우모션(zoomY=125) 진입 직전 라스트 찬스 회전 게이트 + 피니시 리본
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
 * Map 6: Clockwork Gauntlet (역전의 시계탑)
 * - 맞물리는 3단 대형 시계 기어 + 4층 파괴 유리 바닥(선두의 희생) + 지름길 스위치백 + 자정의 종 이스케이프먼트 피니시
 */
function buildClockworkGauntlet(): StageDef {
  const BRASS = '#e2c275';
  const BRASS_BLOOM = '#f59e0b';
  const GEAR_CW = '#38bdf8';
  const GEAR_CCW = '#fb923c';
  const GLASS = '#fde047';
  const GLASS_BLOOM = '#facc15';
  const HAND = '#f43f5e';
  const HAND_BLOOM = '#fb7185';
  const CHIME = '#c084fc';
  const CHIME_BLOOM = '#a855f7';

  const glassFloorX = [5.3, 7.0, 8.7, 10.4, 12.1, 13.9, 15.6, 17.3, 19.0, 20.7];

  const entities: MapEntity[] = [
    // 좌측 외벽 (스폰 슈트 y=-300..8 ~ 결승 슈트 y=154)
    polyline(
      [
        [16.75, -300],
        [9.25, -300],
        [9.25, 8],
        [2.5, 16],
        [2.0, 56],
        [4.0, 62],
        [4.0, 92],
        [2.2, 98],
        [2.2, 126],
        [5.6, 134],
        [5.6, 143],
        [11.3, 149],
        [11.3, 154],
      ],
      BRASS,
      BRASS_BLOOM
    ),
    // 우측 외벽 (완전 대칭)
    polyline(
      [
        [16.75, -300],
        [16.75, 8],
        [23.5, 16],
        [24.0, 56],
        [22.0, 62],
        [22.0, 92],
        [23.8, 98],
        [23.8, 126],
        [20.4, 134],
        [20.4, 143],
        [14.7, 149],
        [14.7, 154],
      ],
      BRASS,
      BRASS_BLOOM
    ),

    // === Zone 1: 시계탑 입구 볼트 게이트 (y: 11 ~ 23) ===
    box(13.0, 14.5, 3.2, 0.2, {
      type: 'kinematic',
      angularVelocity: 1.5,
      restitution: 0.3,
      color: HAND,
      bloomColor: HAND_BLOOM,
    }),
    box(8.3, 20.0, 2.2, 0.2, { rotation: 22, restitution: 0.35, color: BRASS, bloomColor: BRASS_BLOOM }),
    box(17.7, 20.0, 2.2, 0.2, { rotation: -22, restitution: 0.35, color: BRASS, bloomColor: BRASS_BLOOM }),
    // 중앙 3칸 유리 봉인
    box(11.4, 20.4, 0.68, 0.22, { life: 1, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM }),
    box(13.0, 20.4, 0.68, 0.22, { life: 1, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM }),
    box(14.6, 20.4, 0.68, 0.22, { life: 1, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM }),

    // === Zone 2: 맞물리는 3단 대형 기어워크 (y: 25 ~ 56) ===
    ...gearCross(6.2, 29.5, 2.55, 1.9, GEAR_CW),
    ...gearCross(13.0, 29.5, 2.55, -2.2, GEAR_CCW),
    ...gearCross(19.8, 29.5, 2.55, 1.9, GEAR_CW),
    ...gearCross(9.0, 39.5, 3.05, -1.7, GEAR_CCW),
    ...gearCross(17.0, 39.5, 3.05, 1.7, GEAR_CW),
    box(3.3, 39.5, 1.35, 0.2, { rotation: 36, restitution: 0.45, color: BRASS, bloomColor: BRASS_BLOOM }),
    box(22.7, 39.5, 1.35, 0.2, { rotation: -36, restitution: 0.45, color: BRASS, bloomColor: BRASS_BLOOM }),
    ...gearCross(6.2, 49.5, 2.45, -2.4, GEAR_CCW),
    ...gearCross(13.0, 49.5, 2.65, 2.6, GEAR_CW),
    ...gearCross(19.8, 49.5, 2.45, -2.4, GEAR_CCW),

    // === Zone 3: 선두의 희생 — 4층 파괴 유리 바닥 건틀렛 (y: 60 ~ 92) ===
    ...glassFloorX.map((tx) =>
      box(tx, 63.5, 0.72, 0.24, { life: 1, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM })
    ),
    bumper(7.5, 68.2, 0.45, 0.65, BRASS, BRASS_BLOOM),
    bumper(11.2, 68.2, 0.45, 0.65, BRASS, BRASS_BLOOM),
    bumper(14.8, 68.2, 0.45, 0.65, BRASS, BRASS_BLOOM),
    bumper(18.5, 68.2, 0.45, 0.65, BRASS, BRASS_BLOOM),

    ...glassFloorX.map((tx) => {
      const distFromCenter = Math.abs(tx - 13.0);
      const tileY = 73.8 - distFromCenter * 0.18;
      const rot = tx < 13.0 ? 10 : -10;
      return box(tx, tileY, 0.72, 0.24, {
        life: 1,
        rotation: rot,
        restitution: 0.35,
        color: GLASS,
        bloomColor: GLASS_BLOOM,
      });
    }),

    box(8.5, 78.0, 2.1, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.3,
      restitution: 0.4,
      color: GEAR_CW,
    }),
    box(17.5, 78.0, 2.1, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.3,
      restitution: 0.4,
      color: GEAR_CCW,
    }),

    ...glassFloorX.map((tx) =>
      box(tx, 82.8, 0.72, 0.24, { life: 1, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM })
    ),

    bumper(13.0, 86.2, 0.8, 2.2, CHIME, CHIME_BLOOM),
    ...glassFloorX.map((tx) => {
      const distFromCenter = Math.abs(tx - 13.0);
      const tileY = 88.2 + distFromCenter * 0.16;
      const rot = tx < 13.0 ? -9 : 9;
      return box(tx, tileY, 0.72, 0.24, {
        life: 1,
        rotation: rot,
        restitution: 0.35,
        color: GLASS,
        bloomColor: GLASS_BLOOM,
      });
    }),

    // === Zone 4: 스위치백 & 비밀 지름길 해치 (y: 95 ~ 127) ===
    polyline(
      [
        [2.2, 98.5],
        [8.8, 101.1],
      ],
      BRASS,
      BRASS_BLOOM,
      0.2
    ),
    polyline(
      [
        [12.4, 102.5],
        [17.5, 104.5],
      ],
      BRASS,
      BRASS_BLOOM,
      0.2
    ),
    box(9.7, 101.45, 0.85, 0.2, { life: 1, rotation: 21, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM }),
    box(11.5, 102.15, 0.85, 0.2, { life: 1, rotation: 21, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM }),
    ...gearCross(20.5, 105.0, 1.85, 2.4, GEAR_CW, GEAR_CW, 0.18),

    polyline(
      [
        [23.8, 109.5],
        [17.2, 112.1],
      ],
      BRASS,
      BRASS_BLOOM,
      0.2
    ),
    polyline(
      [
        [13.6, 113.5],
        [8.5, 115.5],
      ],
      BRASS,
      BRASS_BLOOM,
      0.2
    ),
    box(16.3, 112.45, 0.85, 0.2, { life: 1, rotation: -21, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM }),
    box(14.5, 113.15, 0.85, 0.2, { life: 1, rotation: -21, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM }),
    ...gearCross(5.5, 116.0, 1.85, -2.4, GEAR_CCW, GEAR_CCW, 0.18),

    polyline(
      [
        [11.2, 123.5],
        [13.0, 121.0],
        [14.8, 123.5],
      ],
      BRASS,
      BRASS_BLOOM,
      0.35
    ),
    bumper(8.0, 124.5, 0.9, 2.2, CHIME, CHIME_BLOOM),
    bumper(18.0, 124.5, 0.9, 2.2, CHIME, CHIME_BLOOM),

    // === Zone 5: 자정의 종 — 차임 범퍼 & 시곗바늘 피니시 (y: 130 ~ 152) ===
    // 입구 봉인 유리층 (선두가 깨는 사이 후발주자 추격 합류)
    ...[6.8, 8.6, 10.4, 12.2, 13.8, 15.6, 17.4, 19.2].map((tx) =>
      box(tx, 131.5, 0.72, 0.22, { life: 1, restitution: 0.35, color: GLASS, bloomColor: GLASS_BLOOM })
    ),
    // 트윈 아메시스트 차임 범퍼 (막판 선두 견제 & 역전 유도)
    bumper(9.4, 136.0, 0.85, 2.2, CHIME, CHIME_BLOOM),
    bumper(16.6, 136.0, 0.85, 2.2, CHIME, CHIME_BLOOM),
    // 분침 + 시침 복합 회전 바늘 (막판 대역전 게이트)
    box(13.0, 141.6, 2.75, 0.2, {
      type: 'kinematic',
      rotation: 0,
      angularVelocity: -1.9,
      restitution: 0.45,
      color: HAND,
      bloomColor: HAND_BLOOM,
    }),
    box(13.0, 141.6, 1.55, 0.22, {
      type: 'kinematic',
      rotation: 90,
      angularVelocity: -1.9,
      restitution: 0.45,
      color: BRASS,
      bloomColor: BRASS_BLOOM,
    }),
    // 슬로우모션(zoomY=147) 직전 최종 핀 & 피니시 리본
    bumper(10.6, 146.2, 0.35, 0.7, BRASS, BRASS_BLOOM),
    bumper(15.4, 146.2, 0.35, 0.7, BRASS, BRASS_BLOOM),
    box(13.0, 147.6, 1.15, 0.14, { life: 1, restitution: 0.3, color: GLASS, bloomColor: GLASS_BLOOM }),
  ];

  return {
    title: 'Clockwork Gauntlet',
    goalY: 152,
    zoomY: 147,
    adBoards: [{ x: 13.0, y: 148.8, w: 6, h: 1.4 }],
    entities,
  };
}

/**
 * Map 7: Volcano Eruption (화산 대폭발)
 * - 용암 간헐천 고반발 분출 + 6날 마그마 쌍둥이 터빈 + 비대칭 쌍둥이 용암 동굴 + 대폭발 마그마 코어 피니시
 */
function buildVolcanoEruption(): StageDef {
  const ROCK = '#ff6b35';
  const ROCK_BLOOM = '#ff3b00';
  const MAGMA = '#ff1e56';
  const MAGMA_BLOOM = '#ff0040';
  const CRUST = '#ffbe0b';
  const CRUST_BLOOM = '#ff9500';
  const TURBINE = '#ff5400';
  const TURBINE_BLOOM = '#ff2a00';
  const CRYSTAL = '#c77dff';
  const CRYSTAL_BLOOM = '#9d4edd';

  const entities: MapEntity[] = [
    // 좌측 외벽 (화산 칼데라 실루엣 + 일체형 암벽 범프)
    polyline(
      [
        [16.75, -300],
        [9.25, -300],
        [9.25, 8],
        [2.4, 16],
        [2.0, 34],
        [4.5, 37.5],
        [2.0, 41],
        [2.0, 58],
        [5.4, 66],
        [5.4, 88],
        [2.2, 95],
        [2.2, 121],
        [5.4, 129],
        [5.4, 139],
        [11.3, 145],
        [11.3, 150],
      ],
      ROCK,
      ROCK_BLOOM
    ),
    // 우측 외벽 (완전 대칭)
    polyline(
      [
        [16.75, -300],
        [16.75, 8],
        [23.6, 16],
        [24.0, 34],
        [21.5, 37.5],
        [24.0, 41],
        [24.0, 58],
        [20.6, 66],
        [20.6, 88],
        [23.8, 95],
        [23.8, 121],
        [20.6, 129],
        [20.6, 139],
        [14.7, 145],
        [14.7, 150],
      ],
      ROCK,
      ROCK_BLOOM
    ),

    // === Zone 1: 칼데라 분화구 진입 (y: 11 ~ 24) ===
    ...turbineSix(13.0, 14.5, 2.6, 2.3, TURBINE, TURBINE_BLOOM),
    ...[5.4, 7.6, 9.8, 12.0, 14.0, 16.2, 18.4, 20.6].map((tx) =>
      box(tx, 20.5, 0.85, 0.22, { life: 1, restitution: 0.4, color: CRUST, bloomColor: CRUST_BLOOM })
    ),

    // === Zone 2: 마그마 간헐천 분출 필드 (y: 25 ~ 59) ===
    bumper(7.5, 28.5, 1.05, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(18.5, 28.5, 1.05, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(13.0, 34.2, 1.25, 2.2, MAGMA, MAGMA_BLOOM),
    // 깨지는 흑요석 지각 아치 (간헐천에 튕겨 오른 구슬이 위아래로 부수며 돌파)
    ...[6.4, 8.2, 10.0, 11.8, 14.2, 16.0, 17.8, 19.6].map((tx) =>
      box(tx, 39.2, 0.72, 0.22, { life: 1, restitution: 0.45, color: CRUST, bloomColor: CRUST_BLOOM })
    ),
    // 하부 간헐천 + 중앙 분출 스피너
    bumper(6.8, 46.5, 1.0, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(19.2, 46.5, 1.0, 2.2, MAGMA, MAGMA_BLOOM),
    box(13.0, 46.5, 1.85, 0.18, {
      type: 'kinematic',
      angularVelocity: -2.8,
      restitution: 0.5,
      color: TURBINE,
      bloomColor: TURBINE_BLOOM,
    }),
    bumper(10.2, 52.5, 0.95, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(15.8, 52.5, 0.95, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(5.2, 55.2, 0.5, 0.85, CRYSTAL, CRYSTAL_BLOOM),
    bumper(20.8, 55.2, 0.5, 0.85, CRYSTAL, CRYSTAL_BLOOM),

    // === Zone 3: 6날 쌍둥이 마그마 터빈 & 현무암 지각 (y: 62 ~ 91) ===
    // 안쪽 날이 위로 퍼 올리는 역회전 6날 쌍둥이 터빈
    ...turbineSix(9.4, 71.0, 2.7, -2.4, TURBINE, TURBINE_BLOOM),
    ...turbineSix(16.6, 71.0, 2.7, 2.4, TURBINE, TURBINE_BLOOM),
    // 전폭 파괴 현무암 지각층
    ...[6.8, 8.5, 10.2, 11.9, 14.1, 15.8, 17.5, 19.2].map((tx) =>
      box(tx, 78.6, 0.72, 0.24, { life: 1, restitution: 0.35, color: CRUST, bloomColor: CRUST_BLOOM })
    ),
    // 중앙 6날 코어 로터
    ...turbineSix(13.0, 84.8, 2.8, 2.6, MAGMA, MAGMA_BLOOM),

    // === Zone 4: 비대칭 쌍둥이 용암 동굴 & 정면 충돌구 (y: 94 ~ 124) ===
    polyline(
      [
        [11.8, 97.5],
        [13.0, 95.0],
        [14.2, 97.5],
      ],
      ROCK,
      ROCK_BLOOM
    ),
    polyline(
      [
        [13.0, 95.3],
        [13.0, 113.5],
      ],
      ROCK,
      ROCK_BLOOM
    ),
    // 좌측 동굴: 바운시 지그재그 마그마 범퍼 + 회전 플레어
    bumper(6.8, 101.2, 0.85, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(9.4, 106.8, 0.75, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(6.4, 112.0, 0.85, 2.2, MAGMA, MAGMA_BLOOM),
    ...gearCross(7.6, 117.6, 1.85, 2.5, TURBINE, TURBINE_BLOOM, 0.18),

    // 우측 동굴: 3단 파괴 흑요석 봉인 + 역회전 플레어
    ...[15.2, 17.4, 19.6, 21.6].map((tx) =>
      box(tx, 100.5, 0.82, 0.22, { life: 1, restitution: 0.4, color: CRUST, bloomColor: CRUST_BLOOM })
    ),
    ...[15.2, 17.4, 19.6, 21.6].map((tx) =>
      box(tx, 106.0, 0.82, 0.22, { life: 1, restitution: 0.4, color: CRUST, bloomColor: CRUST_BLOOM })
    ),
    ...[15.2, 17.4, 19.6, 21.6].map((tx) =>
      box(tx, 111.5, 0.82, 0.22, { life: 1, restitution: 0.4, color: CRUST, bloomColor: CRUST_BLOOM })
    ),
    ...gearCross(18.4, 117.6, 1.85, -2.5, TURBINE, TURBINE_BLOOM, 0.18),

    // 양 동굴 정면 충돌 중앙 분출구
    bumper(13.0, 120.2, 1.0, 2.2, MAGMA, MAGMA_BLOOM),

    // === Zone 5: 대폭발 마그마 코어 피니시 (y: 126 ~ 148, zoomY=143) ===
    // 선두 압축 용암 봉인층
    ...[6.6, 8.4, 10.2, 12.0, 14.0, 15.8, 17.6, 19.4].map((tx) =>
      box(tx, 126.8, 0.74, 0.22, { life: 1, restitution: 0.35, color: CRUST, bloomColor: CRUST_BLOOM })
    ),
    // 트리플 마그마 코어 분출구
    bumper(8.8, 131.2, 0.8, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(17.2, 131.2, 0.8, 2.2, MAGMA, MAGMA_BLOOM),
    bumper(13.0, 133.4, 0.95, 2.2, MAGMA, MAGMA_BLOOM),
    // 막판 역전 트윈 분출 플리퍼
    box(9.2, 137.4, 1.48, 0.2, {
      type: 'kinematic',
      angularVelocity: -2.9,
      restitution: 0.5,
      color: TURBINE,
      bloomColor: TURBINE_BLOOM,
    }),
    box(16.8, 137.4, 1.48, 0.2, {
      type: 'kinematic',
      angularVelocity: 2.9,
      restitution: 0.5,
      color: TURBINE,
      bloomColor: TURBINE_BLOOM,
    }),
    // 슬로우모션(zoomY=143) 직전 최종 분화구 회전 게이트 & 리본
    box(13.0, 141.0, 2.15, 0.18, {
      type: 'kinematic',
      angularVelocity: 2.3,
      restitution: 0.5,
      color: CRYSTAL,
      bloomColor: CRYSTAL_BLOOM,
    }),
    box(11.9, 143.8, 0.48, 0.16, { life: 1, restitution: 0.3, color: CRUST, bloomColor: CRUST_BLOOM }),
    box(14.1, 143.8, 0.48, 0.16, { life: 1, restitution: 0.3, color: CRUST, bloomColor: CRUST_BLOOM }),
  ];

  return {
    title: 'Volcano Eruption',
    goalY: 148,
    zoomY: 143,
    adBoards: [{ x: 13.0, y: 144.8, w: 6, h: 1.4 }],
    entities,
  };
}

/**
 * Map 8: Cyber Vortex (사이버 볼텍스)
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
    // 좌측 외벽 (팔각 사이버 도관 실루엣)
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
    // 우측 외벽 (완전 대칭)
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

    // === Zone 1: 3단 네온 V-방화벽 돌파 (y: 12 ~ 25) ===
    ...firewallRow(13.2, FW_PINK),
    ...firewallRow(17.4, FW_YELLOW),
    ...firewallRow(21.6, FW_PINK),

    // === Zone 2: 쿼드 6날 사이버 볼텍스 소용돌이 (y: 28 ~ 64) ===
    ...turbineSix(13.0, 31.2, 2.9, 2.5, VORTEX_A),
    ...turbineSix(7.2, 43.2, 3.35, -2.1, VORTEX_B),
    ...turbineSix(18.8, 43.2, 3.35, 2.1, VORTEX_B),
    bumper(13.0, 43.2, 0.85, 2.2, HYPER),
    ...turbineSix(13.0, 55.6, 3.1, -2.6, VORTEX_A),
    ...gearCross(5.6, 56.8, 1.85, 2.5, VORTEX_B, VORTEX_B, 0.18),
    ...gearCross(20.4, 56.8, 1.85, -2.5, VORTEX_B, VORTEX_B, 0.18),

    // === Zone 3: 벌집 파칭코 & 파괴 방화벽 매트릭스 (y: 68 ~ 102) ===
    ...honeycombEntities,

    // === Zone 4: 이중 나선(Dual Helix) 고속 슬라롬 (y: 106 ~ 133) ===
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

    // === Zone 5: 사이버 룰렛 피니시 (y: 136 ~ 160, zoomY=155) ===
    // 전폭 레이저 방화벽 (선두 그룹 압축)
    ...[6.4, 8.0, 9.6, 11.3, 13.0, 14.7, 16.4, 18.0, 19.6].map((tx, idx) =>
      box(tx, 137.2, 0.68, 0.22, {
        life: 1,
        restitution: 0.35,
        color: idx % 2 === 0 ? FW_PINK : FW_YELLOW,
      })
    ),
    // 3각 하이퍼 범퍼 트라이앵글
    bumper(8.8, 142.2, 0.85, 2.2, HYPER),
    bumper(17.2, 142.2, 0.85, 2.2, HYPER),
    bumper(13.0, 146.0, 0.95, 2.2, HYPER),
    // 트윈 워프 플리퍼 게이트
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
    // 슬로우모션(zoomY=155) 직전 최종 사이버 게이트 & 홀로그램 리본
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

export const newStages: StageDef[] = [
  buildChaosPinball(),
  buildClockworkGauntlet(),
  buildVolcanoEruption(),
  buildCyberVortex(),
];
