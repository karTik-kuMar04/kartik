import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect, initialVisit, readVisit, replay } from "../src/experience/journey.ts";
import { engravingStep, marks } from "../src/experience/marks.ts";

test("marks can arrive in any order, are unique and reset independently of preferences", () => {
    const state = { ...initialVisit, guide: false, narration: false, motion: true };
    const partial = [2,1,1].reduce(inspect,{ ...state, aligned: true });
    assert.deepEqual(marks(partial),[false,false,true]);
    const full = inspect({ ...partial, pinFound: true },0);
    assert.deepEqual(marks(readVisit(JSON.stringify(full),3)),[true,true,true]);
    assert.deepEqual(replay(full),state);
});

test("sessions from before marks and invalid flags cannot award extra discoveries", () => {
    const legacy = { layer: 1, inspected: [0,1,2], guide: true, narration: true, motion: null };
    for (const visit of [legacy,{ ...legacy, aligned: "false", pinFound: 1 }]) {
        assert.deepEqual(marks(readVisit(JSON.stringify(visit),3)),[true,false,false]);
    }
});

test("each die opens at its original engraved angle and has 25 distinct settings", () => {
    for (const [i, original] of [4.09,8.18,3].entries()) {
        assert.equal(engravingStep(i,0),original);
        const angles = Array.from({length:25},(_,n) => engravingStep(i,n-12));
        assert.ok(angles.every((angle,j) => angle > 0 && (!j || angle > angles[j-1])));
    }
});
