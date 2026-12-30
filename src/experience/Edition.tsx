import { Key } from "./Key";
import { useRef } from "react";
import { impressions } from "../data/content";
import { Arrow, Impression, PrintSheet } from "./Icons";
import { engravingStep, marks } from "./marks";
import { anatomy, play, tools, type Chapter, type Visit } from "./journey";
import s from "./Edition.module.css";

type Proof = { project: number; spacing: number };

export function Engraver({ project, spacing, tune }: Proof & { tune: (n: number) => void }) {
    return (
        <div className={s.tuner}>
            <Impression index={project} spacing={spacing}/>
            <p id="pattern-hint">Adjust the engraved lines. Use in Play carries this pattern into the print lab.</p>
            <label htmlFor="spacing">Pattern angle <span>{engravingStep(project,spacing).toFixed(2)}°</span></label>
            <div>
                <button aria-label="Decrease angle" disabled={spacing === -12} onClick={() => tune(spacing-1)}>−</button>
                <input aria-describedby="pattern-hint" id="spacing" type="range" min="-12" max="12" value={spacing}
                    aria-valuetext={engravingStep(project,spacing).toFixed(2)+" degrees"}
                    onChange={event => tune(event.currentTarget.valueAsNumber)}/>
                <button aria-label="Increase angle" disabled={spacing === 12} onClick={() => tune(spacing+1)}>+</button>
            </div>
        </div>
    );
}

const stops = [anatomy, tools, play];

type EditionProps = Proof & {
    visit: Visit;
    go: (chapter: Chapter) => void;
    night: boolean;
    setNight: (night: boolean) => void;
};

export function Edition({ project, spacing, visit, go, night, setNight }: EditionProps) {
    const paper = useRef<HTMLDivElement>(null);
    const found = marks(visit);
    const count = found.filter(Boolean).length;
    function save() {
        const sheet = paper.current!.querySelector("svg")!;
        const data = new XMLSerializer().serializeToString(sheet);
        const file = new Blob([data], { type: "image/svg+xml" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(file);
        link.download = "k-in-parts-"+(night ? "night" : "day")+".svg";
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
    return (
        <section className={s.edition}>
            <div className={s.heading}>
                <h2 id="index-title" tabIndex={-1}>Your <i>print.</i></h2>
                <Key primary onClick={save}>Save SVG <span aria-hidden>↓</span></Key>
            </div>
            <div className={s.sheet} ref={paper}>
                <PrintSheet project={project} spacing={spacing} marks={found} night={night}/>
            </div>
            <div className={s.status}>
                <span>{count} / 3 marks</span>
                {count === 3 ?
                    <button aria-pressed={night} onClick={() => setNight(!night)}>Night edition <span>{night ? "On" : "Off"}</span></button> :
                    <span>Find all three for a night print</span>}
            </div>
            {impressions.map(({ title, hint, found: note }, i) =>
                <button className={s.entry} key={title} data-found={found[i]} onClick={() => go(stops[i])}>
                    <span><b>{title}</b> {found[i] ? note : hint} <small>{stops[i].title}</small></span><Arrow/>
                </button>
            )}
        </section>
    );
}
