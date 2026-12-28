import assert from "node:assert/strict";
import { test } from "node:test";
import { adjust, axes, limit, registered, startPrint } from "../src/experience/registration.ts";
import { chapterAt, destination, exhibition, play } from "../src/experience/journey.ts";
import { pose, project, proofLayout } from "../src/die/pose.ts";

test("Play follows Work and has a direct route in both motion modes", () => {
    for (const live of [true,false]) {
        assert.equal(destination("#play",live),play);
        assert.equal(chapterAt(play.progress,live),play);
        assert.equal(chapterAt(3,live),exhibition);
    }
});

test("either ink can register first, stays pinned and retains the final approach", () => {
    for (const order of [axes, axes.toReversed()]) {
        let proof = startPrint();
        for (let round=0;round<8;round++) {
            assert.equal(registered(proof),false);
            assert.equal(proof.round, round);
            for (const axis of order) {
                assert.ok(Math.abs(proof[axis])>0 && Math.abs(proof[axis])<=limit);
                const previous = proof[axis];
                proof = adjust(proof,{type:"move",axis,value:0});
                assert.equal(proof.lastOffset,previous);
                assert.equal(adjust(proof,{type:"move",axis,value:2}),proof);
                assert.equal(registered(proof),axis===order[1]);
            }
            proof = adjust(proof,{type:"restart"});
        }
    }
});

test("a clean skip, bounds, and a full replay work from a partial print", () => {
    let proof = adjust(startPrint(),{type:"move",axis:"horizontal",value:100});
    assert.equal(proof.horizontal,limit);
    proof = adjust(proof,{type:"move",axis:"vertical",value:0});
    const clean = adjust(proof,{type:"skip"});
    assert.ok(clean.skipped && registered(clean));
    assert.equal(clean.lastOffset,0);
    assert.deepEqual(adjust(clean,{type:"reset"}),startPrint());
});

test("the mounted K meets the proof before lifting, independent of direction and selection", () => {
    for (const [width,height] of [[1920,1080],[1280,800],[768,1024],[390,844],[320,568],[844,390]]) {
        const paper = proofLayout(width,height);
        const sample = (progress,dies) => pose({width,height,progress,tiltX:.8,tiltY:-1,pull:0,selection:[1,0,0],dies});
        for (const dies of [[1,0,0],[0,1,0],[0,0,1]]) {
            const frames = Array.from({length:101},(_,i)=>sample(3+i/100,dies));
            for (let i=100;i>=0;i--) assert.deepEqual(sample(3+i/100,dies),frames[i]);
            const contact = frames[58];
            const center = project(contact,.21,0,contact.z[0]+contact.slide[0]);
            assert.ok(Math.hypot(center.x-paper.left,center.y-paper.top)<.001);
            assert.ok(Math.abs(contact.ax)<1e-10);
            assert.equal(contact.ay,0);
            assert.ok(Math.abs(contact.az-paper.angle)<.00001);
        }
    }
});
