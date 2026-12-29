import test from "node:test";
import assert from "node:assert/strict";
import { quality, qualityMonitor, startingTier } from "../src/die/quality.ts";

test("initial rendering budget considers capability and tolerates missing hints", () => {
    assert.equal(startingTier({ touch: false }), "high");
    assert.equal(startingTier({ touch: true, cores: 8 }), "medium");
    assert.equal(startingTier({ touch: false, cores: 4, memory: 4 }), "low");
    assert.equal(startingTier({ touch: true, memory: 2 }), "low");
    assert.equal(startingTier({ touch: false, gpu: "ANGLE SwiftShader" }), "low");
    assert.deepEqual(Object.values(quality).map(t => t.dpr), [2, 1.5, 1]);
});

test("idle, interrupted or isolated slow windows never demote quality", () => {
    const monitor = qualityMonitor("high");
    let now = 0;
    function run(frames, ms, active = true) {
        for (let i=0; i<frames; i++) monitor.sample(now += ms, ms, active);
    }
    run(80, 25);
    run(1, 2000, false);
    run(80, 25);
    run(125, 16);
    run(80, 25);
    assert.equal(monitor.tier, "high");
    run(80, 25);
    assert.equal(monitor.tier, "medium");
    run(160, 25);
    assert.equal(monitor.tier, "medium");
    run(220, 25);
    assert.equal(monitor.tier, "low");
    run(600, 16);
    assert.equal(monitor.tier, "low");
});
