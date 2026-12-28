import { test } from "node:test";
import assert from "node:assert/strict";
import { work } from "../src/data/content.ts";
import { chapterAt, destination, exhibition, tools } from "../src/experience/journey.ts";
import { pose, project } from "../src/die/pose.ts";

const screens = [[1920,1080],[1366,768],[1280,800],[1024,768],[768,1024],[390,844],[320,568],[844,390]];

test("Work is available on both paths, with all three approved projects", () => {
    for (const live of [true,false]) {
        assert.equal(destination("#work",live), exhibition);
        assert.equal(chapterAt(exhibition.progress,live), exhibition);
        assert.equal(chapterAt(2,live), tools);
    }
    assert.deepEqual(work.map(x => x.title), ["ToxinFree AI", "InkVerse", "Ancient India"]);
    assert.deepEqual(work.map(x => x.date), ["January 2026", "December 2025", "June 2026"]);
    assert.deepEqual(work.map(x => new URL(x.demo).hostname), [
        "toxin-free.vercel.app", "inkverse-v2.vercel.app", "ancient-india-gamma.vercel.app"
    ]);
    assert.deepEqual(work.map(x => x.github), [
        null, "https://github.com/karTik-kuMar04/E-COMMERCE", "https://github.com/karTik-kuMar04/Project"
    ]);
    assert.ok(work.every(x => x.summary && x.approach && x.stack.length && x.details.length));
});

test("the camera centers on the red face and returns along the same path", () => {
    for (const [width,height] of screens) {
        const frame = progress => pose({ width,height,progress,tiltX:0,tiltY:0,pull:0,selection:[1,0,0],station:1 });
        const frames = Array.from({length:101},(_,i)=>frame(2+i/100));
        const center = frames[49];
        const seam = project(center,-1.08,.84,center.slide[1]+.06);
        assert.ok(Math.abs(seam.x-width/2)<.001 && Math.abs(seam.y-height/2)<.001);
        for (let i=100;i>=0;i--) assert.deepEqual(frame(2+i/100),frames[i]);
    }
});

test("selecting any die keeps the cap and the ordered targets on screen", () => {
    for (const [width,height] of screens) {
        for (let selected=0;selected<work.length;selected++) {
            const dies = work.map((_,i)=>Number(i===selected));
            const rack = pose({ width,height,progress:3,pull:0,tiltX:0,tiltY:0,selection:[0,1,0],dies });
            const cap = project(rack,...rack.pin);
            assert.ok(cap.x>=24 && cap.y>=24 && cap.y<=height-24);
            let previous = cap.x;
            for (let i=2;i>=0;i--) {
                const point = project(rack,-1.52,1.73,rack.z[i]+rack.slide[i]);
                assert.ok(point.x-previous>=44 && point.x<=width-22);
                assert.ok(point.y>=22 && point.y<=height-22);
                previous = point.x;
            }
        }
    }
});
