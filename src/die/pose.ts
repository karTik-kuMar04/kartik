// World units. The three parts share a four-unit cap height and a single shaft.
export const motion = { release: 300, travel: 1460, gaze: 90, settle: 115, deadZone: 6 };
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ease(v: number) {
    const x = clamp(v);
    return x*x*(3-2*x);
}
// Ease the platen through contact on an adjacent button trip. Scroll still
// seeks the exact physical pose, with no pause or input smoothing.
export function pressTravel(t: number) {
    const x = ease(t);
    return x + .066*Math.sin(2*Math.PI*x);
}
export const segment = (v: number, start: number, end: number) => ease((v-start)/(end-start));
export const silhouette = [
    [-1.50, 2], [-.62, 2], [-.62, .45], [.73, 2], [1.80, 2],
    [.145, .135], [1.93, -2], [.79, -2], [-.445, -.48],
    [-.62, -.69], [-.62, -2], [-1.50, -2]
];
export const mounts = [[-1.08, 1.65], [1.06, 1.68], [-.47, .01], [-1.08, -1.65], [1.15, -1.69]];
export const pinEnd = -2.24;
const workTurn = 2.49;
export type Point = {x: number; y: number};
export type SceneInput = {
    width: number; height: number; progress: number; pull: number;
    tiltX: number; tiltY: number; selection: number[]; station?: number; dies?: number[];
};

// The paper and the camera share this frame. At contact, one world
// unit is 100 units in the printed artwork, with the same rotation.
export function proofLayout(width: number, height: number) {
    const portrait = width/height <= .93;
    const room = segment(height,590,650);
    const size = portrait ? Math.min(.78*width,mix(.258,.306,room)*height) : Math.min(.409*width,.61*height);
    const angle = .078;
    const left = width*(portrait ? .5 : .291);
    const top = height*(portrait ? mix(.272,.263,room) : .484);
    return { size, angle, left, top, scale: size/5.2 };
}

// The final sheet, die and relief share one physical center and scale.
export function closingFrame(width: number, height: number, progress: number,
    from = proofLayout(width,height), out = { left: 0, top: 0, scale: 0, factor: 0, angle: 0 }) {
    const portrait = width/height <= .93;
    const move = segment(progress,4.02,4.54);
    const cap = portrait ? Math.min(.76*width,.368*height) : Math.min(.439*width,.665*height);
    const scale = mix(from.scale,cap/4,move);
    const left = mix(from.left,width*(portrait ? .485 : .708),move);
    const top = mix(from.top,height*(portrait ? .287 : .474),move);
    out.left = left;
    out.top = top;
    out.scale = scale;
    out.factor = scale/from.scale;
    out.angle = (1-move)*from.angle;
    return out;
}

// One buffer per live rig, replaced on a real resize. Standalone callers
// still get independent snapshots for comparing stops and reverse travel.
export function poseBuffer(width: number, height: number) {
    const proof = proofLayout(width,height);
    return {
        proof, paper: closingFrame(width,height,0,proof),
        seam: { x: 0, y: 0 }, corner: { x: 0, y: 0 },
        result: {
            x: 0, y: 0, scale: 0, ax: 0, ay: 0, az: 0,
            z: [0,0,0], slide: [0,0,0], pin: [0,0,0], dies: [1,0,0],
            sealY: 0, sealZ: 0, onRod: false,
            spread: 0, turn: 0, portrait: false, withdraw: 0, print: 0, finalPress: false
        }
    };
}

const zoom = (a: number, b: number, t: number) => a*Math.pow(b/a,t);
export function pose(input: SceneInput, buffer = poseBuffer(input.width,input.height), p = input.progress) {
    const {width: w, height: h, pull, tiltX, tiltY} = input;
    const {result, proof, paper} = buffer;
    closingFrame(w,h,p,proof,paper);
    const portrait = w/h <= .93;
    const turn = segment(p, .14, .8);
    const shift = segment(p, .16, .86);
    const spread = segment(p, .36, .94);
    const flight = Math.sin(turn*Math.PI);
    const withdraw = Math.max(pull, segment(p, 0, .22)) * (1-segment(p,.5,.94));
    const coverScale = portrait ? Math.min(.226*w,.103*h) : Math.min(.124*w,.172*h);
    const openScale = portrait ? Math.min(.108*w,.061*h) : Math.min(.075*w,.133*h);
    let scale = mix(coverScale, openScale, shift)*(1+.145*flight);
    let x = mix(w*(portrait ? .60 : .692), w*(portrait ? .505 : .344), shift)
        + (portrait ? .12*scale*withdraw : 0);
    let y = mix(h*(portrait ? .607 : .451), h*(portrait ? .247 : .447), shift);
    let ax = mix(.115,.043,turn)+tiltY*.039;
    let ay = mix(.605,1.054,turn)+tiltX*.048;
    let az = mix(.132,-.022,turn)+.042*flight;
    const { z, slide, pin, dies } = result;
    z[0] = mix(.193,2.735,spread);
    z[1] = 0;
    z[2] = mix(-.219,-2.735,spread);
    // Each plate travels along its mounting rods. Keep hit targets at the resting centers.
    for (let i=0;i<3;i++) {
        slide[i] = input.selection[i]*.145*spread;
        dies[i] = input.dies?.[i] ?? Number(i===0);
    }
    pin[0] = pinEnd-(portrait ? .39 : .705)*withdraw;
    // Rotate the whole jig onto the drafting table. The same rods and
    // cap stay in view, and Pin can travel along the newly vertical axis.
    const bench = segment(p, 1.09, 1.93);
    const station = input.station ?? 0;
    if (bench > 0) {
        const lift = Math.sin(Math.PI*bench);
        const target = portrait ? Math.min(.119*w,.052*h) : Math.min(.092*w,.103*h);
        scale = mix(scale,target,bench)*(1+.32*lift);
        x = mix(x,w*(portrait ? .388 : .626),bench) + lift*w*(portrait ? .06 : .025);
        y = mix(y,h*(portrait ? .278 : .483),bench) + lift*h*(portrait ? .105 : .035);
        ax = mix(ax,-1.14,bench);
        ay = mix(ay,.21,bench);
        az = mix(az,.358,bench);
        z[0] = mix(z[0],2.38,bench);
        z[2] = -z[0];
        for (let i=0;i<3;i++) {
            slide[i] = mix(slide[i],.18*Math.max(0,1-Math.abs(i-station)),bench);
        }
        // Tuck the handle farther in for the lower stations as they turn
        // toward the left edge of a phone.
        const reach = portrait ? .04-.27*station : .36;
        pin[0] -= bench*(portrait ? .12 : .47) + lift*reach;
    }
    const print = segment(p,2.54,2.68);
    if (p > 2) {
        // Follow the red plate until its face fills the lens. The change
        // of finish and compression of the shaft take place behind it.
        const enter = segment(p,2,workTurn);
        const exit = segment(p,workTurn,3);
        const rack = segment(p,2.52,2.94);
        const macro = Math.min(.37*w,.62*h);
        const size = portrait ? Math.min(.53*w,.3*h) : macro;
        const close = Math.max(2.6*w,1.75*h);
        scale = zoom(zoom(scale,close,enter),size,exit);
        ax = mix(mix(ax,-.63,enter),.16+tiltY*.013,exit);
        ay = mix(mix(ay,.55,enter),1.00+tiltX*.016,exit);
        az = mix(mix(az,.04,enter),-.027,exit);
        for (let i=0;i<3;i++) {
            z[i] = mix(z[i],(1-i)*.46,rack);
            slide[i] = mix(slide[i],-.125*dies[2-i],rack);
        }
        // Extend the handle as the socket clears the Work title.
        pin[0] = mix(pin[0],mix(-1.61,-2.07,segment(p,2.82,2.98)),print);
        result.x = result.y = 0;
        result.ax = ax;
        result.ay = ay;
        result.az = az;
        result.scale = scale;
        const seam = project(result,-1.08,.84,slide[1]+.06,buffer.seam);
        const corner = project(result,-1.5,2,-.46,buffer.corner);
        const left = portrait ? .386*w : (h<=560 ? .625 : h<=710 ? .555 : .514)*w;
        const top = portrait ? mix(.412,.443,segment(h,680,740))*h : .21*h;
        x = mix(mix(x,.5*w-seam.x,enter),left-corner.x,exit);
        y = mix(mix(y,.5*h-seam.y,enter),top-corner.y,exit);
    }
    if (p > 3) {
        const align = segment(p,3,3.56);
        const lift = segment(p,3.62,3.93);
        const arc = Math.sin(align*Math.PI);
        ax = mix(ax,0,align)-.21*arc;
        ay = mix(ay,0,align)+.33*lift;
        az = mix(az,proof.angle,align)-.08*arc;
        scale = mix(scale,proof.scale,align)+lift*proof.scale*.75;
        x = mix(x,proof.left-.21*proof.scale*Math.cos(proof.angle),align)+w*(.08*arc+.87*lift);
        y = mix(y,proof.top+.21*proof.scale*Math.sin(proof.angle),align)-h*(.14*arc+.48*lift);
        pin[0] -= segment(p,3.23,3.54)*.31;
    }
    if (p > 4) {
        const approach = segment(p,4.14,4.55);
        const lift = segment(p,4.64,4.91);
        const air = 1-approach+lift;
        ax = -.29*air;
        ay = .48*(1-approach)-.31*lift;
        az = paper.angle+.14*air;
        scale = paper.scale*(1+.57*air);
        x = paper.left-.21*scale+w*(.65*(1-approach)+.15*lift);
        y = paper.top-h*(.32*(1-approach)+1.14*lift);
    }
    // Use the finished plate positions. Pin rides the center rod to Tools
    // and returns to the rear socket behind the full-frame red plate.
    const travel = p < workTurn ? segment(p,1.25,1.97) : 0;
    result.onRod = travel > 0;
    result.sealY = mix(-.016,1.43,print);
    result.sealZ = -.024*(1-print);
    pin[1] = mix(result.sealY,mounts[2][1],travel);
    pin[2] = mix(z[2]+slide[2]+result.sealZ,(1-station)*z[0]+.18,travel);
    result.x = x;
    result.y = y;
    result.scale = scale;
    result.ax = ax;
    result.ay = ay;
    result.az = az;
    result.spread = spread;
    result.turn = turn;
    result.portrait = portrait;
    result.withdraw = withdraw;
    result.print = print;
    result.finalPress = p>4;
    return result;
}
export type Pose = ReturnType<typeof pose>;

// Same orthographic projection as the rig's ZXY rotation, also used without WebGL.
export function project(r: Pick<Pose, "ax" | "ay" | "az" | "x" | "y" | "scale">, a: number, b: number, c: number, out: Point = { x: 0, y: 0 }): Point {
    const u = Math.cos(r.ay)*a+Math.sin(r.ay)*c;
    const v = Math.cos(r.ax)*b-Math.sin(r.ax)*(Math.cos(r.ay)*c-Math.sin(r.ay)*a);
    out.x = r.x+r.scale*(Math.cos(r.az)*u-Math.sin(r.az)*v);
    out.y = r.y-r.scale*(Math.sin(r.az)*u+Math.cos(r.az)*v);
    return out;
}
