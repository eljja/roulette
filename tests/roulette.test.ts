import assert from 'node:assert/strict';
import test from 'node:test';

function createEventTargetStub() {
  const listeners = new Map<string, Set<Function>>();
  return {
    listeners,
    addEventListener(type: string, fn: Function, opts?: any) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
      if (opts?.signal) {
        opts.signal.addEventListener('abort', () => {
          listeners.get(type)?.delete(fn);
        });
      }
    },
    removeEventListener(type: string, fn: Function) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(type: string, event: any = {}) {
      for (const fn of listeners.get(type) ?? []) {
        fn(event);
      }
    },
    listenerCount(type: string) {
      return listeners.get(type)?.size ?? 0;
    },
  };
}

test('parseName trims name whitespace and rejects empty/modifier-only inputs', async () => {
  const { parseName } = await import('../src/utils/utils');
  assert.deepEqual(parseName('철수 /2'), { name: '철수', weight: 2, count: 1 });
  assert.deepEqual(parseName('영희 *3'), { name: '영희', weight: 1, count: 3 });
  assert.equal(parseName('   *3'), null);
  assert.equal(parseName('/2'), null);
});

test('options.autoRecording defaults to false matching UI checkbox', async () => {
  const { default: options } = await import('../src/options');
  assert.equal(options.autoRecording, false);
});

test('BgmManager does not restart playback on mousemove/click after stop() or pause()', async () => {
  const winTarget = createEventTargetStub();
  let playCalls = 0;
  let stopCalls = 0;

  (globalThis as any).window = {
    addEventListener: winTarget.addEventListener.bind(winTarget),
    removeEventListener: winTarget.removeEventListener.bind(winTarget),
    YT: {
      PlayerState: { PLAYING: 1, PAUSED: 2, ENDED: 0 },
      Player: class {
        constructor(_id: string, opts: any) {
          setTimeout(() => opts.events.onReady({ target: this }), 0);
        }
        setVolume() {}
        unMute() {}
        playVideo() {
          playCalls++;
        }
        pauseVideo() {}
        stopVideo() {
          stopCalls++;
        }
        seekTo() {}
      },
    },
  };
  (globalThis as any).document = {
    getElementById: (id: string) => (id === 'youtube-bgm-player' ? {} : null),
    getElementsByTagName: () => [],
    createElement: () => ({ style: {}, appendChild() {} }),
    head: { appendChild() {} },
    body: { appendChild() {} },
  };

  const { BgmManager } = await import('../src/bgmManager');
  const bgm = new BgmManager();
  await new Promise((r) => setTimeout(r, 10));

  const callsAfterInit = playCalls;
  bgm.stop();
  assert.equal(stopCalls, 1);

  // Moving mouse or clicking after stop() must NOT resurrect BGM
  winTarget.dispatchEvent('mousemove', {});
  winTarget.dispatchEvent('click', {});
  assert.equal(playCalls, callsAfterInit, 'BGM should not resume on mousemove/click after stop()');
});

test('MapEditor.destroy() removes all window event listeners', async () => {
  const winTarget = createEventTargetStub();
  const canvasTarget = createEventTargetStub();
  (globalThis as any).window = {
    addEventListener: winTarget.addEventListener.bind(winTarget),
    removeEventListener: winTarget.removeEventListener.bind(winTarget),
    devicePixelRatio: 1,
  };
  (globalThis as any).document = {
    activeElement: null,
    querySelectorAll: () => [],
  };
  (globalThis as any).requestAnimationFrame = () => 1;
  (globalThis as any).cancelAnimationFrame = () => {};

  const canvasStub = {
    width: 800,
    height: 600,
    style: {},
    getContext: () => ({
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: '',
      textBaseline: '',
      fillRect() {},
      strokeRect() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      arc() {},
      fill() {},
      stroke() {},
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      scale() {},
      clip() {},
      setLineDash() {},
      fillText() {},
    }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
    addEventListener: canvasTarget.addEventListener.bind(canvasTarget),
    removeEventListener: canvasTarget.removeEventListener.bind(canvasTarget),
  } as any;

  const { MapEditor } = await import('../src/editor/mapEditor');
  const editor = new MapEditor(canvasStub);
  assert.ok(winTarget.listenerCount('keydown') > 0);
  assert.ok(winTarget.listenerCount('mousemove') > 0);

  editor.destroy();
  assert.equal(winTarget.listenerCount('keydown'), 0, 'keydown listener leaked after destroy()');
  assert.equal(winTarget.listenerCount('mousemove'), 0, 'mousemove listener leaked after destroy()');
  assert.equal(winTarget.listenerCount('mouseup'), 0, 'mouseup listener leaked after destroy()');
  assert.equal(winTarget.listenerCount('resize'), 0, 'resize listener leaked after destroy()');
});

test('VideoRecorder handles unsupported MediaRecorder safely and detects supported MIME type', async () => {
  delete (globalThis as any).MediaRecorder;
  delete (globalThis as any).HTMLCanvasElement;

  const { VideoRecorder } = await import('../src/utils/videoRecorder');
  assert.equal(VideoRecorder.isSupported(), false);

  const canvasStub = {} as any; // No captureStream
  assert.doesNotThrow(() => new VideoRecorder(canvasStub));
});

test('stages includes four new comeback maps with valid geometry and EN/KO translations', async () => {
  const { stages } = await import('../src/data/maps');
  const { Translations } = await import('../src/data/languages');

  assert.equal(stages.length, 8, 'Expected 8 total maps (4 original + 4 new)');

  const newTitles = ['Chaos Pinball', 'Clockwork Gauntlet', 'Volcano Eruption', 'Cyber Vortex'] as const;
  for (const title of newTitles) {
    const stage = stages.find((s) => s.title === title);
    assert.ok(stage, `Missing stage "${title}"`);
    assert.ok(stage.goalY > 80, `${title}: goalY should be > 80`);
    assert.ok(stage.zoomY < stage.goalY && stage.zoomY > stage.goalY - 12, `${title}: zoomY should sit just above goalY`);
    assert.ok(Array.isArray(stage.entities) && stage.entities.length >= 25, `${title}: expected rich entity layout`);

    // Must roundtrip cleanly as plain JSON (for map editor & URL sharing)
    const cloned = JSON.parse(JSON.stringify(stage));
    assert.equal(cloned.entities.length, stage.entities.length);

    // Translations in both en and ko
    assert.ok((Translations.en as Record<string, string>)[title], `Missing EN translation for ${title}`);
    assert.ok((Translations.ko as Record<string, string>)[title], `Missing KO translation for ${title}`);

    // All entities stay within minimap horizontal bounds [0, 26]
    for (const ent of stage.entities) {
      if (ent.shape.type === 'polyline') {
        for (const [px] of ent.shape.points) {
          const wx = ent.position.x + px;
          assert.ok(wx >= 0 && wx <= 26, `${title}: polyline point x=${wx} outside minimap [0, 26]`);
        }
      } else {
        assert.ok(ent.position.x >= 0 && ent.position.x <= 26, `${title}: entity x=${ent.position.x} outside [0, 26]`);
      }
    }
  }
});

test('new comeback maps complete cleanly with zero stuck/OOB marbles and frequent lead changes', async () => {
  const fs = await import('node:fs');
  const { default: Box2DFactory } = await import('box2d-wasm');
  const { stages } = await import('../src/data/maps');
  const { Box2dPhysics } = await import('../src/physics-box2d');
  const { STUCK_DELAY } = await import('../src/data/constants');

  const wasmBinary = fs.readFileSync(
    new URL('../node_modules/box2d-wasm/dist/umd/Box2D.simd.wasm', import.meta.url)
  );
  const b2 = await Box2DFactory({ wasmBinary } as any);

  class NodePhysics extends Box2dPhysics {
    async init(): Promise<void> {
      const self = this as any;
      self.Box2D = b2;
      self.gravity = new self.Box2D.b2Vec2(0, 10);
      self.world = new self.Box2D.b2World(self.gravity);
    }
  }

  function seedRandom(seed: number) {
    let a = seed >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const origRandom = Math.random;
  try {
    for (const title of ['Chaos Pinball', 'Clockwork Gauntlet', 'Volcano Eruption', 'Cyber Vortex']) {
      const stage = stages.find((s) => s.title === title);
      assert.ok(stage, `Missing stage "${title}"`);

      for (const n of [12, 30]) {
        seedRandom(42 + n);
        const p = new NodePhysics();
        await p.init();
        p.createStage(stage);

        const maxLine = Math.ceil(n / 10);
        const lineDelta = -Math.max(0, Math.ceil(maxLine - 5));
        for (let order = 0; order < n; order++) {
          const line = Math.floor(order / 10);
          p.createMarble(order, 10.25 + (order % 10) * 0.6, maxLine - line + lineDelta);
        }
        p.start();

        const alive = new Set<number>([...Array(n).keys()]);
        const last = new Map<number, { x: number; y: number }>();
        const stuckMs = new Map<number, number>();
        let outOfBounds = 0;
        let currentLeader = -1;
        let leadChanges = 0;
        let t = 0;
        const stepSec = 0.01;
        const maxSec = 180;

        while (alive.size > 0 && t < maxSec) {
          p.step(stepSec);
          t += stepSec;
          let bestId = -1;
          let bestY = -Infinity;

          for (const id of alive) {
            const pos = p.getMarblePosition(id);
            const prev = last.get(id);
            if (prev) {
              const lenSq = (pos.x - prev.x) ** 2 + (pos.y - prev.y) ** 2;
              if (lenSq < 0.00001) {
                const acc = (stuckMs.get(id) ?? 0) + 10;
                if (acc > STUCK_DELAY) {
                  p.shakeMarble(id);
                  stuckMs.set(id, 0);
                } else {
                  stuckMs.set(id, acc);
                }
              } else {
                stuckMs.set(id, 0);
              }
            }
            last.set(id, { x: pos.x, y: pos.y });
            if (pos.x < 0 || pos.x > 26 || pos.y < -310) outOfBounds++;
            if (pos.y > bestY && pos.y > 10) {
              bestY = pos.y;
              bestId = id;
            }
            if (pos.y > stage.goalY) {
              alive.delete(id);
              p.removeMarble(id);
            }
          }

          if (bestId !== -1 && bestId !== currentLeader) {
            if (currentLeader !== -1) leadChanges++;
            currentLeader = bestId;
          }
        }

        p.destroy();
        assert.equal(alive.size, 0, `${title} (n=${n}): ${alive.size} marbles did not finish within ${maxSec}s`);
        assert.equal(outOfBounds, 0, `${title} (n=${n}): ${outOfBounds} out-of-bounds ticks detected`);
        assert.ok(leadChanges >= 5, `${title} (n=${n}): expected >= 5 lead changes, got ${leadChanges}`);
      }
    }
  } finally {
    Math.random = origRandom;
  }
});
