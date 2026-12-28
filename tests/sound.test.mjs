import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { crossing, sounds } from "../src/experience/sound.ts";
import { pressTravel } from "../src/die/pose.ts";

test("the local cue sheet contains separate fades and a real signal in every region", () => {
    const file = readFileSync(new URL("../public/audio/press.wav",import.meta.url));
    assert.equal(file.toString("ascii",0,4),"RIFF");
    assert.equal(file.readUInt16LE(22),1);
    const rate = file.readUInt32LE(24);
    assert.equal(rate,24000);
    let previousEnd = 0;
    for (const [offset,length] of Object.values(sounds)) {
        assert.ok(offset >= previousEnd);
        previousEnd = offset+length;
        const peaks = [];
        for (let j=Math.round(offset*rate);j<Math.round(previousEnd*rate);j++) {
            peaks.push(Math.abs(file.readInt16LE(44+j*2)));
        }
        assert.ok(Math.max(...peaks) > 400 && Math.max(...peaks) < 12000);
        assert.ok(peaks[0]<5 && peaks.at(-1)<5);
    }
});

test("only forward local crossings trigger a mechanical event", () => {
    const events = [];
    for (let i=1;i<=500;i++) {
        const cue = crossing((i-1)/100,i/100);
        if (cue) events.push(cue);
        assert.equal(crossing(i/100,(i-1)/100),undefined);
    }
    assert.deepEqual(events,["pin","plate","press","press"]);
    assert.equal(crossing(0,5),undefined);
    assert.equal(crossing(4.54,4.54),undefined);
});

test("the timed platen slows near the sheet without a stop or overshoot", () => {
    const points = Array.from({length:101},(_,i)=>pressTravel(i/100));
    assert.equal(points[0],0);
    assert.equal(points[100],1);
    assert.equal(points[50],.5);
    assert.ok(points.every((value,i)=>i===0 || value>points[i-1]));
    assert.ok(points[51]-points[50]<points[31]-points[30]);
});
