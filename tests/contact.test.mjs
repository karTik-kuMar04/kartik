import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { contacts } from "../src/data/content.ts";
import { chapterAt, contact, destination, extent, play } from "../src/experience/journey.ts";
import { closingFrame, pose, project, proofLayout } from "../src/die/pose.ts";

test("the last stop is Contact, including direct links and stationary pages", () => {
    for (const continuous of [true,false]) {
        assert.equal(destination("#contact", continuous), contact);
        assert.equal(chapterAt(4,continuous),play);
        assert.equal(chapterAt(extent,continuous),contact);
    }
    assert.deepEqual(contacts.map(item => item.title),["Email","GitHub","LinkedIn","Résumé"]);
    assert.deepEqual(contacts.map(item => item.href), [
        "mailto:kartik.profs@gmail.com", "https://github.com/karTik-kuMar04",
        "https://www.linkedin.com/in/kartik-kumar-2264662a9/", "/Kartik_Resume.pdf"
    ]);
    const resume = readFileSync(new URL("../public" + contacts[3].href, import.meta.url));
    assert.equal(resume.subarray(0, 5).toString(), "%PDF-");
});

test("Play's artwork, press and final relief stay in register across viewports", () => {
    for (const [width,height] of [[1920,1080],[1280,800],[768,1024],[390,844],[320,568],[844,390]]) {
        const frame = p => closingFrame(width,height,p);
        const start = proofLayout(width,height);
        assert.deepEqual(frame(4),{left:start.left,top:start.top,angle:start.angle,scale:start.scale,factor:1});
        const last = frame(5);
        const sample = progress => pose({width,height,progress,tiltX:.35,tiltY:-1,pull:0,selection:[1,0,0]});
        for (const p of [4.55,4.6,4.64]) {
            const press = sample(p);
            const center = project(press,.21,0,press.z[0]);
            assert.equal(press.finalPress,true);
            assert.ok(Math.hypot(center.x-last.left,center.y-last.top)<1e-7);
            assert.equal(press.scale,last.scale);
            assert.equal(press.ax+press.ay+press.az,0);
        }
        assert.ok(last.left+2.3*last.scale<width);
        const forward = Array.from({length:101},(_,i)=>sample(4+i/100));
        for (let i=100;i>=0;i--) assert.deepEqual(sample(4+i/100),forward[i]);
    }
});
