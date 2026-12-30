import { clamp, closingFrame, ease, pressTravel, mix, motion, pose, poseBuffer, project, segment, type SceneInput } from "../die/pose";
import type { createRenderer } from "../die/renderer";
import { anatomy, chapterAt, contact, cover, destination, exhibition, extent, play, release, tools, touchLanding, type Chapter } from "./journey";
import { crossing, type Cue } from "./sound";
import { navigation } from "./navigation";

type Settings = { reduced: boolean; guide: boolean; layer: number; station: number; project: number };
type Renderer = Awaited<ReturnType<typeof createRenderer>>;
export type Stage = ReturnType<typeof mountStage>;

type Travel = { from: number; target: Chapter; start: number; duration: number; replay: boolean; settling?: boolean };

// Bind once. An inherited variable on the sticky stage invalidates every scene,
// even when only the progress needle or a single overlay is moving.
function motionStyles(stage: HTMLElement) {
    const targets = new Map<string, CSSStyleDeclaration[]>();
    const previous = new Map<string, string>();
    targets.set("--progress", [stage.querySelector<SVGElement>("[data-needle]")!.style]);
    stage.querySelectorAll<HTMLElement>("[data-motion]").forEach(element => {
        for (const name of element.dataset.motion!.split(" ")) {
            const key = "--" + name;
            const styles = targets.get(key);
            if (styles) styles.push(element.style);
            else targets.set(key, [element.style]);
        }
    });
    return {
        setProperty(key: string, value: string) {
            if (previous.get(key) === value) return;
            previous.set(key, value);
            for (const style of targets.get(key)!) style.setProperty(key, value);
        }
    };
}

export function mountStage(track: HTMLElement, initial: Settings,
    onChapter: (chapter: Chapter, continuous: boolean) => void, playCue: (cue: Cue) => void) {
    const stage = track.querySelector<HTMLElement>("[data-stage]")!;
    const anchors = track.querySelector<HTMLElement>("[data-anchors]")!;
    const closing = stage.querySelector<HTMLElement>("[data-contact]")!;
    const canvas = stage.querySelector("canvas")!;
    const pin = stage.querySelector<HTMLButtonElement>("[data-pin]")!;
    const parts = stage.querySelectorAll<HTMLElement>("[data-part]");
    const dies = stage.querySelectorAll<HTMLElement>("[data-die]");
    const shadow = stage.querySelector<SVGElement>("[data-shadow]")!;
    const pupil = stage.querySelector<HTMLElement>("[data-pupil]")!;
    const still = stage.querySelector<HTMLElement>("[data-still]")!;
    let css = motionStyles(stage);
    const listeners = new AbortController();
    const { signal } = listeners;
    let options = initial;
    const input: SceneInput = {
        width: 1, height: 1, progress: 0, pull: 0, tiltX: 0, tiltY: 0, selection: [0,1,0], dies: [1,0,0]
    };
    let rig = poseBuffer(1,1);
    let stationary = poseBuffer(1,1);
    const pinPoint = { x: 0, y: 0 }, basePoint = { x: 0, y: 0 }, topPoint = { x: 0, y: 0 };
    const targetPoint = { x: 0, y: 0 };
    const scrollOptions: ScrollToOptions = { behavior: "instant" };
    let renderer: Renderer = null;
    let live = false;
    let dieDirty = true;
    let lastTravel = false;
    let loading = false;
    let range = 1;
    let density = 0;
    let dialScale = 1;
    let lastFraction: number | undefined;
    let frame = 0;
    let previous = 0;
    let lastInput = performance.now();
    let resting = 0;
    let focusFrame = 0;
    let chapter: Chapter = cover;
    let continuous = false;
    let previousProgress = 0;
    let userScrollUntil = 0;
    let movingUntil = 0;
    let compactUntil = 0;
    let direction = 0;
    let settleTimer = 0;
    let fingerDown = false;
    let swipeStart: number | undefined;
    let landingTimer = 0;
    const point = { x: 0, y: 0 };
    let targetX = 0;
    let targetY = 0;
    let gazeX = 0;
    let gazeY = 0;
    let pull = 0;
    let drag: { id: number; start: number; distance: number } | null = null;
    let sliding: { id: number; index: number; start: number; delta: number } | null = null;
    let peel: Animation | null = null;
    let journey: Travel | null = null;
    let hovered = -1;
    let tracking = false;

    function invalidate() {
        if (!frame && !signal.aborted && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function wake() {
        lastInput = performance.now();
        window.clearTimeout(resting);
        resting = window.setTimeout(invalidate, 6200);
        invalidate();
    }
    function resize() {
        const width = stage.clientWidth, height = stage.clientHeight;
        const nextRange = Math.max(1, anchors.offsetHeight / extent);
        if (!width || !height || (width === input.width && height === input.height &&
            nextRange === range && density === window.devicePixelRatio)) return;
        density = window.devicePixelRatio;
        const scroll = window.scrollY;
        dieDirty = true;
        renderer?.monitor.reset();
        const previousRange = range;
        const wasPortrait = input.width < input.height;
        input.width = width;
        input.height = height;
        rig = poseBuffer(width,height);
        stationary = poseBuffer(width,height);
        const paper = rig.proof;
        const dial = pose(input,stationary,tools.progress);
        dialScale = dial.scale;
        stage.style.setProperty("--dial-size", dialScale*8+"px");
        stage.style.setProperty("--dial-x", dial.x+"px");
        stage.style.setProperty("--dial-y", dial.y+"px");
        stage.style.setProperty("--sheet-width", paper.size+"px");
        stage.style.setProperty("--sheet-left", paper.left+"px");
        stage.style.setProperty("--sheet-top", paper.top+"px");
        const mark = closingFrame(input.width,input.height,contact.progress);
        closing.style.setProperty("--mark-x",mark.left+"px");
        closing.style.setProperty("--mark-y",mark.top+"px");
        closing.style.setProperty("--mark-size",mark.scale*5+"px");
        const rotated = wasPortrait !== (input.width < input.height);
        range = nextRange;
        // Rotation can move the browser's visual anchor as well as clamp the
        // offset. On ordinary resizes, respect a concurrent scroll instead.
        if (lastFraction !== undefined && previousRange !== range && !journey) {
            const expected = Math.min(lastFraction*previousRange, range*extent);
            if (rotated || Math.abs(scroll - expected) <= 2) {
                window.scrollTo({ top: lastFraction*range, behavior: "instant" });
            }
        }
        invalidate();
    }
    const progress = () => extent*clamp(window.scrollY/(range*extent));
    const route = navigation(signal, progress, target => {
        stage.querySelector<HTMLDialogElement>("dialog[open]")?.requestClose?.();
        if (target) seek(target, true, false);
        else cancel();
    });

    function clearLanding() {
        clearTimeout(landingTimer);
        swipeStart = undefined;
    }
    function scheduleLanding() {
        if (fingerDown || swipeStart === undefined) return;
        clearTimeout(landingTimer);
        landingTimer = window.setTimeout(() => {
            const start = swipeStart;
            clearLanding();
            if (start === undefined || options.reduced || !renderer || journey || document.hidden ||
                stage.querySelector("dialog[open]") || (window.visualViewport?.scale ?? 1) !== 1) return;
            const from = progress();
            if (Math.abs(start-from) < .005) return;
            const target = touchLanding(start, from);
            if (!target) return;
            // No history entry, synthetic focus or click sound for a native swipe.
            journey = { from, target, start: performance.now(), duration: 280, replay: false, settling: true };
            invalidate();
        }, 125);
    }
    function travel(target: Chapter, instant = false, replay = false) {
        clearLanding();
        const from = progress();
        const distance = Math.abs(target.progress - from);
        const shortcut = target === contact && from < play.progress-.5;
        const duration = instant || shortcut || options.reduced || !renderer || distance < .003
            ? 0 : Math.max(motion.release, Math.min(1.52,distance)*motion.travel);
        if (!instant && distance > .003 && distance <= 1.01) {
            if (from < .16 && (target === anatomy || target === release)) {
                if (duration) playCue("room");
                else playCue("pin");
            } else if ((target === contact || target === play) && from < target.progress) {
                playCue(duration ? "room" : "press");
            } else if (target === cover && from >= .66) playCue("lock");
        }
        journey = { from, target, start: performance.now(), duration, replay };
        cancelAnimationFrame(focusFrame);
        invalidate();
    }
    function seek(target: Chapter, instant = false, record = true) {
        if (peel) stopPeel();
        if (target === release && (options.reduced || track.dataset.render === "still")) target = anatomy;
        if (record) route.push(target);
        travel(target, instant);
    }
    function stopPeel() {
        peel?.cancel();
        peel = null;
        delete closing.dataset.peeling;
    }
    function restart() {
        // Lift the finished sheet straight off the cover. A jump through
        // all the intervening chapters would turn a replay into a fast scroll.
        seek(cover,true);
        if (!options.reduced && renderer) {
            closing.dataset.peeling = "";
            peel = closing.animate([
                { transform: "translateY(0)" },
                { transform: "translateY(-112%) rotate(-5deg)" }
            ], { duration: 760, easing: "cubic-bezier(.62,.02,.25,1)" });
            peel.onfinish = stopPeel;
        }
    }
    function replay() {
        if (options.reduced || !renderer) { seek(cover); return; }
        route.push(anatomy);
        travel(cover, false, true);
    }
    function cancel() {
        if (peel) stopPeel();
        if (!drag) pull = 0;
        if (journey) route.settle();
        journey = null;
        cancelAnimationFrame(focusFrame);
        invalidate();
    }
    function focusTarget(target: Chapter, retries = 4) {
        if (signal.aborted || target !== chapter) return;
        const selector = target === cover ? "h1" : target === release ? "[data-continue]" :
            target === anatomy ? "#inside-title" : "#"+target.id+"-title";
        const element = stage.querySelector<HTMLElement>(selector);
        // Instant jumps can paint before React removes the old inert state.
        if (retries && (!element || element.closest("[inert]"))) {
            focusFrame = requestAnimationFrame(() => focusTarget(target,retries-1));
            return;
        }
        element?.focus({ preventScroll: true });
    }

    // Only the drawing is optional. A still rendered from this same rig occupies
    // the same measured coordinates until the first WebGL frame is ready.
    function fallback() {
        live = false;
        track.dataset.render = "still";
        renderer?.dispose();
        renderer = null;
        dieDirty = true;
        if (chapter === release || location.hash === "#release") travel(anatomy, true);
        invalidate();
    }
    async function boot() {
        if (loading || renderer || options.reduced) return;
        loading = true;
        try {
            const { createRenderer } = await import("../die/renderer");
            if (signal.aborted || options.reduced) return;
            const ready = await createRenderer(canvas, signal);
            if (signal.aborted || options.reduced) {
                ready?.dispose();
                return;
            }
            renderer = ready;
            if (!renderer) { fallback(); return; }
            invalidate();
        } catch {
            if (!signal.aborted) fallback();
        } finally {
            loading = false;
        }
    }
    const state = (key: string, value: string | boolean) => {
        const next = String(value);
        if (track.dataset[key] !== next) track.dataset[key] = next;
    };
    let dt = 0, staticPose = true;
    const approach = (value: number, target: number, ms = motion.settle) => {
        if (staticPose || Math.abs(value-target)<.001) return target;
        invalidate();
        return mix(value,target,1-Math.exp(-dt/ms));
    };
    function draw(now: number) {
        frame = 0;
        const elapsed = Math.max(1, now-previous);
        dt = Math.min(60, elapsed);
        previous = now;
        const { width: w, height: h } = input;
        if (!w || !h) return;
        if (journey) {
            const { from, target, duration, start, replay, settling } = journey;
            const t = duration ? clamp((now-start)/duration) : 1;
            const press = (target === contact || target === play) && Math.abs(target.progress-from-1) < .003;
            scrollOptions.top = range*mix(from,target.progress,press ? pressTravel(t) : ease(t));
            window.scrollTo(scrollOptions);
            if (t < 1) invalidate();
            else if (replay && !options.reduced && renderer) travel(anatomy);
            else {
                journey = null;
                pull = 0;
                if (!settling) focusFrame = requestAnimationFrame(() => { if (!signal.aborted) focusTarget(target); });
            }
        }
        const raw = progress();
        lastFraction = raw;
        if (journey?.target === anatomy && raw > .22) pull = 0;
        staticPose = options.reduced || !renderer;
        const next = chapterAt(raw, !staticPose);
        if (next !== chapter || continuous !== !staticPose) {
            chapter = next;
            continuous = !staticPose;
            onChapter(chapter, continuous);
        }
        const end = chapter === anatomy;
        const onBench = chapter === tools;
        const delta = raw-previousProgress;
        const compactScreen = Math.min(w,h) <= 540;
        const fast = Math.abs(delta)/elapsed > .00052;
        if (fast && !staticPose) {
            direction = Math.sign(delta);
            movingUntil = now + 145;
        }
        // Keep a single buffer throughout a swipe, its momentum and its
        // optional landing. A stalled frame is not evidence of a faster swipe.
        if (!staticPose && (fast || (compactScreen && delta !== 0))) {
            compactUntil = now + 300;
            clearTimeout(settleTimer);
            settleTimer = window.setTimeout(invalidate, compactScreen ? 320 : 165);
        }
        if (!staticPose && (journey ? journey.duration && Math.abs(journey.target.progress-journey.from) <= 1.01 : now < userScrollUntil)) {
            const cue = crossing(previousProgress,raw);
            if (cue) playCue(cue);
        }
        previousProgress = raw;
        const moving = now < movingUntil && !staticPose;
        const p = options.reduced ? 0 : staticPose ? chapter.progress : raw;

        // Track only inputs that affect the die. Pin's gaze, narration and
        // focus still use the stage clock without waking WebGL.
        const beforePull = input.pull, beforeX = input.tiltX, beforeY = input.tiltY;
        const beforeStation = input.station;
        dieDirty ||= input.progress !== p;
        input.progress = p;
        input.station = approach(input.station ?? options.station, options.station, 142);
        input.tiltX = approach(input.tiltX, staticPose ? 0 : targetX);
        input.tiltY = approach(input.tiltY, staticPose ? 0 : targetY);
        input.pull = approach(input.pull, staticPose ? 0 : pull, drag ? 26 : 90);
        dieDirty ||= beforePull !== input.pull || beforeX !== input.tiltX ||
            beforeY !== input.tiltY || beforeStation !== input.station;
        for (let i=0;i<input.selection.length;i++) {
            const value = input.selection[i];
            const selected = hovered === -1 ? options.layer : hovered;
            input.selection[i] = approach(value, Number(i === (staticPose ? 1 : selected)));
            dieDirty ||= value !== input.selection[i];
        }
        const offsets = input.dies!;
        for (let i=0;i<offsets.length;i++) {
            const value = offsets[i];
            let amount = Number(i === options.project);
            if (sliding && !staticPose) {
                const pull = clamp(Math.abs(sliding.delta)/48);
                amount = mix(amount, Number(sliding.index === i), pull);
            }
            offsets[i] = approach(value, amount, sliding ? 38 : 95);
            dieDirty ||= value !== offsets[i];
        }
        const r = pose(input,rig);
        const { x,y,scale } = r;
        const hidePin = (p > 2.13 && p < 2.91) || p > 3.13;
        const pos = project(r,r.pin[0],r.pin[1],r.pin[2],pinPoint);
        const size = Math.max(48,scale*(.47-.211*r.print));
        if (!hidePin) {
            pin.style.width = pin.style.height = size + "px";
            pin.style.transform = "translate3d("+(pos.x-size/2)+"px,"+(pos.y-size/2)+"px,0)";
            pin.style.setProperty("--shaft", Math.max(0,r.scale*.72-size/2)+"px");
        }
        const dx = point.x-pos.x, dy = point.y-pos.y;
        const distance = Math.max(Math.hypot(dx,dy),1);
        const asleep = now-lastInput > 6000 && !drag && !journey && !staticPose;
        const look = !hidePin && options.guide && !staticPose && !asleep;
        const pointing = look && (chapter === release || !tracking && chapter === cover && !drag);
        const observing = end && (hovered !== -1 || !tracking || document.activeElement?.hasAttribute("data-part"));
        const follow = look && (tracking || observing || moving || pointing);
        const reach = follow ? Math.max(2,scale*.032) : 0;
        gazeX = approach(gazeX,reach*(moving ? 0 : observing ? 1 : pointing ? -.65 : dx/distance),motion.gaze);
        gazeY = approach(gazeY,reach*(moving ? direction : observing ? 0 : pointing ? .75 : dy/distance),motion.gaze);
        pupil.style.transform = "translate("+gazeX+"px,"+gazeY+"px)";
        const curious = !!drag || (look && tracking && distance < size*1.8);

        state("curious", curious);
        state("moving", moving || !!journey);
        state("release", chapter === release);
        state("sleep", asleep);
        state("loose", !!drag && pull >= .42);
        state("ink", p > .385 && p < 4.35 ? "light" : "dark");
        state("pressed", !!drag);
        state("coverHidden", p >= .32);
        state("insideHidden", !options.reduced && (p <= .64 || p >= 1.4));
        state("bench", onBench);
        state("printing", chapter === exhibition);
        state("playing", chapter === play);
        state("pressing", p > 3.13 && p < 3.8);
        const flying = p > 4.16 && p < 4.89;
        state("closing", chapter === contact);
        if ((p >= 3 || options.reduced) && !track.hasAttribute("data-imprint")) {
            track.setAttribute("data-imprint", "");
        }
        state("finishing", p > 4.15 && p < 4.73);
        state("lifted", p >= 3.93 && !flying);
        state("flying", flying);
        state("approach", p>2.18 && p<2.79);
        state("macro", hidePin);
        css.setProperty("--progress", String(options.reduced ? 0 : raw/extent));
        css.setProperty("--cover", String(1-segment(p,r.portrait ? .21 : .14,.30)));
        css.setProperty("--inside", String(segment(p,.64,.81)*(1-segment(p,1.08,1.34))));
        css.setProperty("--blue", String(segment(p,1.13,1.73)));
        css.setProperty("--plan", String(segment(p,1.56,1.85)*(1-segment(p,2.03,2.24))));
        css.setProperty("--trace", String(segment(p,1.48,1.97)*(1-segment(p,2,2.22))));
        css.setProperty("--vermilion", String(segment(p,2.39,2.51)));
        const stamp = r.portrait ? segment(p,2.29,2.4)*(1-segment(p,2.61,2.75))
            : segment(p,2.34,2.43)*(1-segment(p,2.54,2.65));
        css.setProperty("--stamp", String(stamp));
        // On wide screens the returning pin crosses the proof button's column.
        const proof = r.portrait ? segment(p,2.77,2.86)*(1-segment(p,3.08,3.14))
            : segment(p,2.85,2.97)*(1-segment(p,3.02,3.16));
        css.setProperty("--proof", String(proof));
        css.setProperty("--table", String(segment(p,3.08,3.44)));
        css.setProperty("--feed", String(segment(p,3.15,3.53)));
        const leave = 1-segment(p,4.01,4.15);
        css.setProperty("--transfer", String(segment(p,3.55,3.65)*(1-segment(p,4.41,4.55))));
        css.setProperty("--offset", String(segment(p,3.62,3.9)*(1-segment(p,4.06,4.38))));
        css.setProperty("--headline", String(segment(p,3.35,3.54)*leave));
        css.setProperty("--play", String(segment(p,3.76,3.95)*leave));
        const press = segment(p,4.16,4.39)*(1-segment(p,4.68,4.89));
        css.setProperty("--lift", String(1-segment(p,3.76,3.93)+press));
        css.setProperty("--registration", String(1-segment(p,4.34,4.51)));
        css.setProperty("--stock", String(segment(p,4.37,4.54)));
        css.setProperty("--write", String(segment(p,4.38,4.56)));
        css.setProperty("--relief", String(segment(p,4.55,4.64)));
        css.setProperty("--sign", String(segment(p,4.61,4.9)));
        css.setProperty("--period", String(segment(p,4.8,4.97)));
        // Faded text must leave both pointer hit testing and the tab order.
        state("controlsHidden", !staticPose && (
            (chapter === anatomy && p >= 1.34) ||
            (chapter === tools && (p <= 1.56 || p >= 2.24)) ||
            (chapter === exhibition && proof === 0) ||
            (chapter === play && (p <= 3.76 || p >= 4.15)) ||
            (chapter === contact && p <= 4.61)
        ));
        state("periodHidden", !staticPose && p <= 4.80);
        const paper = rig.paper;
        css.setProperty("--proof-x",paper.left+"px");
        css.setProperty("--proof-y",paper.top+"px");
        css.setProperty("--proof-scale",String(paper.factor));
        css.setProperty("--proof-rotation",-paper.angle+"rad");
        const extension = segment(p,4.14,4.42)/paper.factor;
        css.setProperty("--expand-x",-.72*w*extension+"px");
        css.setProperty("--expand-y",-.68*h*extension+"px");
        css.setProperty("--caption",String(1-segment(p,4.05,4.22)));
        css.setProperty("--station", String(input.station));
        css.setProperty("--copy-in", (1-segment(p,1.5,1.91))*-36+"px");
        css.setProperty("--night", String(segment(p,.14,.63)));
        css.setProperty("--exit", -segment(p,r.portrait ? .15 : 0,.42)*54+"px");
        css.setProperty("--entry", (1-segment(p,.57,.98))*37+"px");
        css.setProperty("--leader", String((1-segment(p,.01,.14))*(1-input.pull)));
        if (p < .5 || flying) {
            const base = project(r,1,0,0,basePoint), top = project(r,0,1,0,topPoint);
            const seat = segment(p,4.37,4.55)*(1-segment(p,4.64,4.78));
            const height = 1-.91*seat;
            const left = x-300+scale*(flying ? .105*height : .46);
            const topEdge = y-300+scale*(flying ? .17*height : .67);
            shadow.style.transform = "matrix("+(base.x-x)/100+","+(base.y-y)/100+","+
                (x-top.x)/100+","+(y-top.y)/100+","+left+","+topEdge+")";
        }
        shadow.style.opacity = String(.44*(1-segment(p,.05,.46))+.34*press);
        if (p < 1.44) {
            const diagram = options.reduced ? pose(input,stationary,1) : r;
            const partWidth = Math.min(diagram.scale*2.18,w*(r.portrait ? .298 : .192));
            for (let i=0;i<parts.length;i++) {
                const button = parts[i];
                const mid = project(diagram,0,0,diagram.z[i],targetPoint);
                button.style.left = mid.x+"px";
                button.style.width = partWidth+"px";
                button.style.top = diagram.y-diagram.scale*2.1+"px";
                button.style.height = diagram.scale*4.48+44+"px";
            }
            if (options.reduced) {
                const side = diagram.scale*8.6;
                stage.style.setProperty("--diagram-size", side+"px");
                stage.style.setProperty("--diagram-position", (diagram.x-side/2)+"px "+(diagram.y-side/2)+"px");
            }
        }
        if ((p > 1 && p < 2.22) || options.reduced) {
            const bench = options.reduced ? pose(input,stationary,2) : r;
            css.setProperty("--dial-scale", String(bench.scale/dialScale));
            css.setProperty("--unit", bench.scale+"px");
            css.setProperty("--axis-x", bench.x+"px");
            css.setProperty("--axis-y", bench.y+"px");
        }
        if ((p >= 2.9 && p < 3.17) || options.reduced) {
            const rack = options.reduced ? pose(input,stationary,3) : r;
            if (staticPose) {
                // The still is a 1200 × 1400 crop at 420 px per unit.
                const corner = project(rack,-1.5,2,-.46,targetPoint);
                const ratio = rack.scale/420;
                css.setProperty("--rack-size", 1200*ratio+"px auto");
                css.setProperty("--rack-position", (corner.x-240*ratio)+"px "+(corner.y-250*ratio)+"px");
            }
            for (let i=0;i<dies.length;i++) {
                const button = dies[i];
                const slot = 2-i;
                const center = project(rack,-1.52,1.73,rack.z[slot]+rack.slide[slot],targetPoint);
                button.style.left = center.x+"px";
                button.style.top = center.y+"px";
                button.style.width = Math.max(44,rack.scale*.32)+"px";
            }
        }
        if (!live || options.reduced) {
            const units = !options.reduced && end ? 8.6 : 5.4;
            const side = scale*units;
            still.style.width = still.style.height = side+"px";
            still.style.transform = "translate("+(x-side/2)+"px,"+(y-side/2)+"px)";
        }
        if (renderer && !options.reduced) {
            const monitor = renderer.monitor;
            monitor.sample(now, elapsed, live && !document.hidden && (delta !== 0 || !!journey));
            if (track.dataset.quality !== monitor.tier) {
                track.dataset.quality = monitor.tier;
                dieDirty = true;
            }
        }
        if (renderer && !options.reduced && (p < 3.93 || flying || !live)) {
            try {
                const travelling = compactScreen
                    ? now < compactUntil || !!journey || (fingerDown && compactUntil > 0)
                    : moving;
                if (live && !dieDirty && travelling === lastTravel) return;
                if (!renderer.draw(r,w,h,travelling)) { fallback(); return; }
                lastTravel = travelling;
                dieDirty = false;
                if (!live) {
                    live = true;
                    track.dataset.render = "live";
                }
            } catch {
                fallback();
            }
        }
    }

    dies.forEach((button,index) => {
        button.addEventListener("pointerdown", event => {
            if (!event.isPrimary || event.button !== 0) return;
            sliding = { id: event.pointerId, index, start: event.clientX, delta: 0 };
            button.setPointerCapture(event.pointerId);
        }, { signal });
        button.addEventListener("pointermove", event => {
            if (sliding?.id !== event.pointerId) return;
            sliding.delta = event.clientX-sliding.start;
            invalidate();
        }, { signal });
        for (const type of ["pointerup","pointercancel","lostpointercapture"] as const) {
            button.addEventListener(type, event => {
                if (sliding?.id !== event.pointerId) return;
                const dx = event.clientX-sliding.start;
                sliding = null;
                if (type === "pointerup") {
                    const step = index === options.project && Math.abs(dx) >= 24 ? Math.sign(-dx) : 0;
                    dies[(index+step+dies.length)%dies.length].click();
                }
                invalidate();
            }, { signal });
        }
    });

    function stopDrag(event: PointerEvent) {
        if (!drag || event.pointerId !== drag.id) return;
        const travel = Math.abs(event.clientX-drag.start);
        const accepted = event.type === "pointerup" && (travel < motion.deadZone || pull >= .42);
        drag = null;
        if (accepted && chapter === exhibition && !options.reduced) dies[(options.project+1)%dies.length].click();
        else if (accepted) seek(chapter === anatomy && !options.reduced ? cover : anatomy);
        if (!accepted || chapter === anatomy) pull = 0;
        invalidate();
    }
    pin.addEventListener("pointerdown", e => {
        if (!e.isPrimary || e.button !== 0) return;
        cancel();
        wake();
        pin.setPointerCapture(e.pointerId);
        drag = { id: e.pointerId, start: e.clientX, distance: Math.min(114,input.width*.17) };
        invalidate();
    }, { signal });
    pin.addEventListener("pointermove", e => {
        if (!drag || e.pointerId !== drag.id) return;
        pull = clamp(Math.abs(e.clientX-drag.start)/drag.distance);
        invalidate();
    }, { signal });
    for (const type of ["pointerup","pointercancel","lostpointercapture"] as const) {
        pin.addEventListener(type,stopDrag,{signal});
    }
    stage.addEventListener("pointermove", e => {
        if (chapter === play || chapter === contact || e.pointerType !== "mouse" || stage.querySelector("dialog[open]")) return;
        point.x = e.clientX;
        point.y = e.clientY;
        tracking = true;
        targetX = clamp(point.x/input.width)*2-1;
        targetY = clamp(point.y/input.height)*2-1;
        wake();
    }, { signal });
    stage.addEventListener("pointerleave", () => {
        targetX = targetY = 0;
        tracking = false;
        invalidate();
    }, { signal });
    parts.forEach((button,i) => {
        button.addEventListener("pointerenter", e => {
            if (e.pointerType === "mouse") { hovered = i; invalidate(); }
        }, { signal });
        button.addEventListener("pointerleave", () => { hovered = -1; invalidate(); }, { signal });
    });
    stage.addEventListener("focusin", wake, { signal });
    stage.addEventListener("pointerdown", e => {
        if (!pin.contains(e.target as Node)) cancel();
    }, { signal });
    window.addEventListener("resize",resize,{ signal });
    window.addEventListener("scroll", () => {
        wake();
        if (!journey) {
            route.settle();
            scheduleLanding();
        }
    }, { passive: true, signal });
    function scrollGesture() {
        if (!stage.querySelector("dialog[open]")) userScrollUntil = performance.now() + 380;
        cancel();
    }
    window.addEventListener("touchstart", event => {
        clearLanding();
        if (performance.now() >= compactUntil) compactUntil = 0;
        cancel();
        fingerDown = true;
        if (event.touches.length === 1 && !options.reduced && !stage.querySelector("dialog[open]")) {
            swipeStart = progress();
        }
    }, { passive: true, signal });
    window.addEventListener("touchmove",scrollGesture,{ passive: true, signal });
    window.addEventListener("touchend", event => {
        fingerDown = event.touches.length > 0;
        if (!fingerDown && compactUntil && Math.min(input.width,input.height) <= 540) {
            compactUntil = performance.now() + 300;
            clearTimeout(settleTimer);
            settleTimer = window.setTimeout(invalidate, 320);
        }
        scheduleLanding();
        invalidate();
    }, { passive: true, signal });
    window.addEventListener("touchcancel", () => {
        fingerDown = false;
        clearLanding();
        invalidate();
    }, { passive: true, signal });
    window.addEventListener("wheel", () => {
        clearLanding();
        scrollGesture();
    }, { passive: true, signal });
    window.addEventListener("keydown",e => {
        clearLanding();
        if (stage.querySelector("dialog[open]") || e.target instanceof HTMLSelectElement) return;
        if (["Tab","Home","End","PageDown","PageUp","ArrowUp","ArrowDown"," "].includes(e.key)) scrollGesture();
        if (e.key === "Escape" && sliding) {
            sliding = null;
            invalidate();
            return;
        }
        if (e.key === "Escape") {
            drag = null;
            pull = 0;
            seek(cover);
        }
    }, { signal });
    document.addEventListener("visibilitychange", () => {
        dieDirty = true;
        renderer?.monitor.reset();
        if (document.hidden) {
            cancelAnimationFrame(frame);
            frame = 0;
        } else invalidate();
    }, { signal });
    canvas.addEventListener("webglcontextlost",event => { event.preventDefault(); fallback(); },{ signal });
    canvas.addEventListener("webglcontextrestored",boot,{ signal });
    const observer = new ResizeObserver(resize);
    observer.observe(anchors);
    observer.observe(stage);
    resize();
    wake();
    const landing = destination(location.hash, !options.reduced);
    if (landing) window.scrollTo({ top: range*landing.progress, behavior: "instant" });
    // Hydration can switch the track to static reading height before the
    // first paint. Keep the intended chapter through that first resize.
    lastFraction = landing?.progress ?? progress();
    if (options.reduced) track.dataset.render = "still";
    else void boot();
    return {
        seek, replay, restart, cancel,
        refreshScenes() {
            css = motionStyles(stage);
            invalidate();
        },
        update(settings: Settings) {
            const resume = options.reduced && !settings.reduced;
            if (options.reduced !== settings.reduced) renderer?.monitor.reset();
            options = settings;
            if (settings.reduced && peel) stopPeel();
            if (resume) void boot();
            if (settings.reduced && journey) journey.duration = 0;
            if (settings.reduced && (chapter === release || journey?.target === release)) travel(anatomy, true);
            resize();
            invalidate();
        },
        destroy() {
            stopPeel();
            clearLanding();
            listeners.abort();
            observer.disconnect();
            cancelAnimationFrame(frame);
            cancelAnimationFrame(focusFrame);
            window.clearTimeout(resting);
            window.clearTimeout(settleTimer);
            renderer?.dispose();
        }
    };
}
