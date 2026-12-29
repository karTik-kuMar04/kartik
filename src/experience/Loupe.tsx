import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Glass } from "./Icons";
import s from "./Play.module.css";

type Point = { x: number; y: number };
const home = { x: 180, y: 295 };
const keys: Record<string, number[]> = { ArrowRight: [24,0], ArrowLeft: [-24,0], ArrowUp: [0,-24], ArrowDown: [0,24] };
function bound(x: number, y: number, out: Point = { x: 0, y: 0 }) {
    out.x = Math.max(75, Math.min(445,x));
    out.y = Math.max(90, Math.min(510,y));
    return out;
}

export function Loupe({ reduced, engage }: { reduced: boolean; engage: () => void }) {
    const [fixed, setFixed] = useState<Point | null>(null);
    const glass = useRef<HTMLSpanElement>(null);
    const sample = useRef<SVGUseElement>(null);
    const spot = useRef<Point | null>(null);
    const drag = useRef<{ id: number; start: Point; moved: boolean } | null>(null);
    const inverse = useRef<DOMMatrix | null>(null);
    const pointer = useRef({ x: 0, y: 0 });
    useEffect(() => {
        const paper = glass.current!.closest("[data-game]")!;
        const invalidate = () => { inverse.current = null; };
        // The stage writes the sheet transform on the Play section. Changes
        // inside the lens itself must not invalidate the coordinate mapping.
        const observer = new MutationObserver(invalidate);
        observer.observe(paper, { attributeFilter: ["style"] });
        const resize = new ResizeObserver(invalidate);
        resize.observe(glass.current!.parentElement!);
        window.addEventListener("resize", invalidate);
        if (reduced) window.addEventListener("scroll", invalidate, true);
        invalidate();
        return () => {
            observer.disconnect();
            resize.disconnect();
            window.removeEventListener("resize", invalidate);
            window.removeEventListener("scroll", invalidate, true);
        };
    }, [reduced]);
    function position(event: MouseEvent<HTMLButtonElement>, out?: Point) {
        if (!inverse.current) {
            const svg = event.currentTarget.parentElement!.querySelector("svg")!;
            inverse.current = svg.getScreenCTM()?.inverse() ?? null;
        }
        const m = inverse.current;
        if (!m) return home;
        const { clientX: x, clientY: y } = event;
        return bound(m.a*x + m.c*y + m.e, m.b*x + m.d*y + m.f, out);
    }
    // Only the two transforms change as the pointer moves. The glass uses paper
    // units and the magnified artwork uses original SVG coordinates.
    function aim(p: Point | null) {
        spot.current = p;
        const lens = glass.current!;
        lens.hidden = !p;
        if (!p) return;
        lens.style.translate = (p.x/5.2)+"cqw "+(p.y/5.2)+"cqw";
        sample.current!.style.transform = "translate("+(36-p.x)+"px,"+(36-p.y)+"px)";
    }
    function cancel() {
        drag.current = null;
        aim(fixed);
    }
    function pin(p: Point | null) {
        drag.current = null;
        if (p && !fixed) engage();
        setFixed(p);
        aim(p);
    }
    return (
        <button className={s.loupe} aria-label="Inspect ink at 3×" aria-pressed={!!fixed}
            aria-describedby="lens-instructions"
            onPointerDown={event => {
                if (!event.isPrimary || event.button !== 0) return;
                inverse.current = null;
                const start = position(event);
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { id: event.pointerId, start, moved: false };
                aim(start);
            }}
            onPointerMove={event => {
                const held = drag.current;
                if (!held && (fixed || reduced || event.pointerType !== "mouse")) return;
                if (held && held.id !== event.pointerId) return;
                const p = position(event, pointer.current);
                if (held && Math.hypot(p.x-held.start.x,p.y-held.start.y)>5) held.moved = true;
                aim(p);
            }}
            onPointerUp={event => {
                if (drag.current?.id !== event.pointerId) return;
                const p = position(event);
                const tap = !drag.current.moved;
                const close = tap && fixed && Math.hypot(p.x-fixed.x,p.y-fixed.y)<122;
                // The printed 3× handle sits on a blank margin. Start on the ink instead.
                const handle = tap && !fixed && p.x>410 && Math.abs(p.y-300)<50;
                pin(close ? null : handle ? home : p);
            }}
            onPointerCancel={cancel} onLostPointerCapture={() => { if (drag.current) cancel(); }}
            onPointerLeave={() => {
                inverse.current = null;
                if (!drag.current) aim(fixed);
            }}
            onClick={event => {
                if (!event.detail) pin(fixed ? null : home);
            }}
            onKeyDown={event => {
                if (event.key === "Escape" && spot.current) {
                    event.stopPropagation();
                    pin(drag.current ? fixed : null);
                }
                if (Object.hasOwn(keys,event.key)) {
                    event.preventDefault();
                    const [x,y] = keys[event.key];
                    const point = spot.current ?? home;
                    pin(bound(point.x+x,point.y+y));
                }
            }}>
            <span hidden id="lens-instructions">Select a spot or use the arrow keys to move the lens. Select it again or press Escape to close.</span>
            <span aria-hidden ref={glass} hidden className={s.lens}>
                <svg viewBox="0 0 72 72">
                    <use ref={sample} href="#print-inks"/>
                </svg>
                <Glass/>
                <b>{fixed ? "×" : "3×"}</b>
            </span>
            <span aria-hidden className={s.magnify}>3×</span>
        </button>
    );
}
