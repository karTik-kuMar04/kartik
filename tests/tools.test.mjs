import assert from "node:assert/strict";
import { test } from "node:test";
import { pose, project } from "../src/die/pose.ts";
import { anatomy, chapterAt, destination, tools } from "../src/experience/journey.ts";
import { matches, terms } from "../src/data/content.ts";

test("the search example filters the supplied tool names, including no match", () => {
    assert.deepEqual(terms.map(matches), [
        ["JavaScript", "Java"], ["JavaScript", "TypeScript"], ["PostgreSQL"],
        ["Next.js", "Node.js", "NestJS", "Express.js"], []
    ]);
});

test("Tools is addressable with and without motion and can be left in reverse", () => {
    for (const continuous of [true, false]) {
        assert.equal(destination("#tools", continuous), tools);
        assert.equal(chapterAt(2, continuous), tools);
        assert.equal(chapterAt(1.53, continuous), tools);
        assert.equal(chapterAt(1, continuous), anatomy);
    }
});

test("the return sweep retraces the same rig and Pin follows the selected plate", () => {
    for (const [width, height] of [[320,568], [390,844], [430,932], [768,1024], [844,390], [1440,900]]) {
        const sample = (progress, station) => pose({
            width, height, progress, pull: 0, tiltX: 0, tiltY: 0, selection: [0,1,0], station
        });
        assert.deepEqual(sample(1,0), sample(1,2));
        const path = Array.from({length: 101}, (_,i) => sample(1+i/100, 0));
        for (let i=100;i>=0;i--) assert.deepEqual(sample(1+i/100, 0),path[i]);
        const positions = [0,1,2].map(station => {
            const rig = sample(2,station);
            const point = project(rig, ...rig.pin);
            assert.ok(point.x >= 24 && point.x <= width-24, "Pin stays within reach");
            assert.ok(Math.abs(rig.pin[2] - (rig.z[station]+rig.slide[station])) < 1e-9);
            return point.y;
        });
        assert.ok(positions[0] < positions[1] && positions[1] < positions[2]);
    }
});
