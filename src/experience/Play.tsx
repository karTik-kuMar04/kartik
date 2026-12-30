import { Key } from "./Key";
import { memo, useRef, useState, type CSSProperties } from "react";
import { Arrow, PrintArtwork, Replay } from "./Icons";
import { axes, limit, registered, type Adjustment, type Axis, type Print } from "./registration";
import type { Sound } from "./sound";
import { Loupe } from "./Loupe";
import s from "./Play.module.css";

type Props = {
    print: Print;
    update: (action: Adjustment) => void;
    plate: number;
    sound: Sound;
    spacing: number;
    edition: () => void;
    active: boolean;
    reduced: boolean;
};

const Artwork = memo(PrintArtwork);
const label = { horizontal: "Cyan", vertical: "Red" };

export function Play({ sound, print, update, plate, spacing, edition, active, reduced }: Props) {
    // Preview a continuous drag. A pass through zero only locks on release.
    const [preview, setPreview] = useState<{ axis: Axis; value: number } | null>(null);
    const dragging = useRef<Axis | null>(null);
    const done = registered(print);
    const value = (axis: Axis) => preview?.axis === axis ? preview.value : print[axis];
    // Keep the largest offset clear of the byline and color bar.
    const style = {
        "--horizontal": value("horizontal")*8+"px",
        "--vertical": value("vertical")*8+"px"
    } as CSSProperties;

    function move(axis: Axis, value: number) {
        update({ type: "move", axis, value });
    }
    function cancel() {
        dragging.current = null;
        setPreview(null);
    }
    return (
        <section className={s.play} data-motion="play table headline feed transfer offset registration caption proof-x proof-y proof-scale proof-rotation expand-x expand-y" data-game="" aria-labelledby="play-title"
            inert={!active && !reduced} aria-hidden={!active && !reduced}
            data-done={done} data-dragging={!!preview} style={style}
            onKeyDown={event => {
                if (event.key === "Escape" && dragging.current) {
                    event.stopPropagation();
                    cancel();
                }
            }}>
            <div className={s.paper}>
                <Artwork project={plate} spacing={spacing}/>
                {(active || reduced) && <Loupe engage={() => sound.play("glass")} key={print.round} reduced={reduced}/>}
                <span className={s.edition}>K, in Parts / 0{plate+1}</span>
                <span className={s.byline}>Kartik Kumar</span>
                <span className={s.number}>{done ? "In register" : "Test print"}  /  {String(print.round+1).padStart(2,"0")}</span>
                <span className={s.pin} data-down={!print.horizontal} data-right={!print.vertical}/>
            </div>
            <div className={s.console}>
                <p className={s.eyebrow}>Print lab  /  {done ? "Proof ready" : "About 15 sec"}</p>
                <h2 id="play-title" tabIndex={-1}>{done ? <>In <i>register.</i></> : <>Line it <i>up.</i></>}</h2>
                <p className={s.description} role="status">
                    {done ? (print.skipped ? "Proof ready. Align by hand to earn the mark." : "Two inks, one crisp K.") :
                        print.horizontal === 0 ? "Cyan locked. Center red." :
                        print.vertical === 0 ? "Red locked. Center cyan." :
                        "Slide both inks to zero."}
                </p>
                <div className={s.controls}>
                    {axes.map(axis => {
                        const n = value(axis);
                        const locked = print[axis] === 0;
                        const name = label[axis];
                        return (
                            <div key={axis} className={s.control} data-axis={axis} data-locked={locked}>
                                <label htmlFor={axis}><span>{name} / {axis}</span>
                                    <span>{locked ? "Locked" : (n>0 ? "+" : "")+n+" mm"}</span>
                                </label>
                                <div className={s.scale}>
                                    <button disabled={locked || n === -limit} aria-label={"Decrease "+name}
                                        onClick={() => move(axis,n-1)}>−</button>
                                    <input id={axis} type="range" min={-limit} max={limit} step="1" value={n}
                                        aria-label={name+" "+axis+" offset"} aria-valuetext={locked ? "Locked at zero" : n+" millimeters"}
                                        disabled={locked}
                                        onPointerDown={event => {
                                            if (!locked && event.isPrimary && event.button === 0) {
                                                dragging.current = axis;
                                                event.currentTarget.setPointerCapture(event.pointerId);
                                            }
                                        }}
                                        onChange={event => {
                                            const next = event.currentTarget.valueAsNumber;
                                            if (dragging.current === axis) setPreview({ axis, value: next });
                                            else if (!locked) move(axis,next);
                                        }}
                                        onPointerUp={event => {
                                            if (dragging.current === axis) move(axis,event.currentTarget.valueAsNumber);
                                            cancel();
                                        }}
                                        onPointerCancel={cancel} onLostPointerCapture={cancel} onBlur={cancel}/>
                                    <button disabled={locked || n === limit} aria-label={"Increase "+name}
                                        onClick={() => move(axis,n+1)}>+</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className={s.actions}>
                    {done ? <>
                        <Key onClick={() => update({ type: "restart" })}><Replay/>Play again</Key>
                        <Key primary aria-haspopup="dialog" onClick={edition}>Your print</Key>
                    </> : <>
                        <Key onClick={() => update({ type: "restart" })}>Shuffle pattern</Key>
                        <Key onClick={() => update({ type: "skip" })}>Skip to proof <Arrow/></Key>
                    </>}
                </div>
            </div>
        </section>
    );
}
