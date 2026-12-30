import { test } from "node:test";
import assert from "node:assert/strict";
import { Euler, Vector3 } from "three";
import { makeDie } from "../src/die/build.ts";
import { mounts, pose, poseBuffer, project, segment } from "../src/die/pose.ts";

const screens = [
    [1920, 1080], [1440, 900], [1366, 768], [1280, 800], [1024, 768],
    [768, 1024], [430, 932], [390, 844], [375, 812], [360, 800]
];

function sample(width, height, progress, changes = {}) {
    return pose({ width, height, progress, pull: 0, tiltX: 0, tiltY: 0, selection: [0,1,0], ...changes });
}

test("reused rig data matches a fresh pose after reversals and jumps", () => {
    for (const [width, height] of screens) {
        const buffer = poseBuffer(width, height);
        const { result } = buffer;
        const { z, slide, pin, dies } = result;
        for (const progress of [0, 1, 1.515, 4.55, 2.5, 1.75, 1, 5, 3, 0]) {
            const input = { width, height, progress, pull: 0, tiltX: 0, tiltY: 0, selection: [0,1,0] };
            const actual = pose(input, buffer);
            assert.deepEqual(actual, pose(input));
            assert.equal(actual, result);
            assert.equal(actual.z, z);
            assert.equal(actual.slide, slide);
            assert.equal(actual.pin, pin);
            assert.equal(actual.dies, dies);
        }
    }
});

test("Pin tracks the actual Three.js rig through the whole turn, including camera tilt", () => {
    for (const [width, height] of screens) {
        for (const tiltX of [-1, 0, 1]) {
            for (let i = 0; i <= 100; i++) {
                const r = sample(width, height, i / 100, { tiltX, tiltY: -tiltX });
                const pin = project(r, ...r.pin);
                const cap = new Vector3(...r.pin).applyEuler(new Euler(r.ax, r.ay, r.az, "ZXY"));
                assert.ok(Math.abs(pin.x - (r.x + r.scale * cap.x)) < 1e-6);
                assert.ok(Math.abs(pin.y - (r.y - r.scale * cap.y)) < 1e-6);
                assert.ok(pin.x >= 24 && pin.x <= width - 24);
                assert.ok(pin.y >= 24 && pin.y <= height - 24);
            }
        }
    }
});

test("pin withdraws before the plates move, then travels with the rear plate", () => {
    for (const [w, h] of screens) {
        const start = sample(w, h, 0);
        const release = sample(w, h, .22);
        const apart = sample(w, h, 1);
        assert.deepEqual(start.z, release.z);
        assert.equal(release.withdraw, 1);
        assert.ok(release.pin[0] < start.pin[0]);
        assert.equal(apart.withdraw, 0);
        assert.ok(apart.z[0] > apart.z[1] && apart.z[1] > apart.z[2]);
        const rear = sample(w, h, 1, { selection: [0,0,1] });
        assert.ok(Math.abs(rear.pin[2] - apart.pin[2] - rear.slide[2]) < 1e-6);
    }
});

test("the steel stem reaches the center rod between plates, including Tools selections", () => {
    const die = makeDie(mounts);
    const handle = die.parts.find(part => part.geometry === 9).mesh;
    const stem = die.parts.find(part => part.geometry === 11).mesh;
    const center = die.parts.filter(part => part.geometry === 3)[2].mesh;
    for (const [w,h] of [[1470,835],[390,844]]) {
        for (const station of [0, .5, 1, 1.5, 2]) {
            for (let i=126;i<249;i++) {
                const r = sample(w,h,i/100,{ station });
                die.update(r);
                const gripEnd = handle.parent.position.x + handle.parent.scale.x*(handle.position.x+.469);
                assert.ok(gripEnd <= -1.5, `grip crosses the plate at ${i/100}, station ${station}`);
                if (r.z.some((z,j) => Math.abs(z+r.slide[j]-r.pin[2]) < .1)) continue;
                // The 0.54-unit cylinder runs along local Y. Measure its tip in rod space.
                const tip = center.worldToLocal(stem.localToWorld(new Vector3(0,.27,0)));
                assert.ok(Math.hypot(tip.x,tip.z) < .051 && Math.abs(tip.y) <= .5,
                    `detached at ${i/100}, station ${station}`);
            }
        }
    }
});

test("the full Pin target stays on screen when returning from any Tools layer", () => {
    for (const [w,h] of [...screens, [320,568], [320,800]]) {
        for (const station of [0,1,2]) {
            for (let i=200;i>=100;i--) {
                const r = sample(w,h,i/100,{ station });
                const { x,y } = project(r,...r.pin);
                const radius = Math.max(24,r.scale*.235);
                assert.ok(Math.min(x,w-x,y,h-y) >= radius, `${w}×${h} at ${i/100}, station ${station}`);
            }
        }
    }
});

test("Pin stays in the rear socket before transfer and on the return into Work", () => {
    const die = makeDie(mounts);
    const seal = die.parts.find(part => part.geometry === 12).mesh;
    const stem = die.parts.find(part => part.geometry === 11).mesh;
    for (const station of [0,1,2]) {
        for (let i=0;i<=355;i++) {
            if (i > 125 && i < 249) continue;
            die.update(sample(1470,835,i/100,{ station, selection: [0,0,1] }));
            const tip = seal.worldToLocal(stem.localToWorld(new Vector3(0,.27,0)));
            assert.ok(Math.hypot(tip.x,tip.y) < 1e-6 && tip.z > 0, `missed socket at ${i/100}`);
        }
    }
});

test("seeking forward, backward or across chapters yields the same pose", () => {
    const values = [0, .25, .5, .75, 1];
    const frames = values.map(p => sample(390, 844, p));
    for (const i of [4, 2, 0, 1, 3, 2, 4, 0]) {
        assert.deepEqual(sample(390, 844, values[i]), frames[i]);
    }
    assert.equal(segment(-.2, .12, .95), 0);
    assert.equal(segment(1.2, .12, .95), 1);
});
