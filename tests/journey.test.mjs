import { test } from "node:test";
import assert from "node:assert/strict";
import {
    anatomy, chapters, chapterAt, cover, destination, initialVisit, inspect, readVisit, release, replay
} from "../src/experience/journey.ts";

test("each chapter can be reached from either direction and by its own anchor", () => {
    for (const chapter of [...chapters, ...chapters.toReversed()]) {
        assert.equal(chapterAt(chapter.progress, true), chapter);
        assert.equal(destination("#" + chapter.id, true), chapter);
    }
    assert.equal(destination("#unknown", true), undefined);
    assert.equal(chapterAt(.299, true), cover);
    assert.equal(chapterAt(.3, true), release);
    assert.equal(chapterAt(.659, true), release);
    assert.equal(chapterAt(.66, true), anatomy);
});

test("the still layouts route the moving midpoint to the accessible diagram", () => {
    assert.equal(destination("#release", false), anatomy);
    assert.equal(chapterAt(0, false), cover);
    assert.equal(chapterAt(1, false), anatomy);
    for (let i = 0; i <= 100; i++) assert.notEqual(chapterAt(i/100, false), release);
});

test("inspection is unique per layer and replay respects accessibility settings", () => {
    const preferences = { ...initialVisit, guide: false, narration: false, motion: true };
    const visit = [2, 1, 2, 0].reduce(inspect, preferences);
    assert.deepEqual(visit.inspected, [2, 1, 0]);
    assert.equal(visit.layer, 0);
    assert.deepEqual(readVisit(JSON.stringify(visit), 3), visit);
    assert.deepEqual(replay(visit), preferences);
    assert.deepEqual(initialVisit.inspected, []);
});

test("missing, damaged and obsolete session values safely reset", () => {
    for (const stored of [null, "{", "[]", JSON.stringify({ ...initialVisit, layer: -1 }),
        JSON.stringify({ ...initialVisit, inspected: [3] })]) {
        assert.equal(readVisit(stored, 3), initialVisit);
    }
});
