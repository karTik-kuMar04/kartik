import { useLayoutEffect, useRef } from "react";
import { layers, search, work } from "../data/content";
import { Arrow, Engraving, Replay } from "./Icons";
import { Edition, Engraver } from "./Edition";
import { SoundButton } from "./SoundButton";
import type { Sound } from "./sound";
import { marks } from "./marks";
import { Addresses } from "./Contact";
import { chapters, contact, exhibition, play, release, tools, type Chapter, type Visit } from "./journey";
import s from "./Inspector.module.css";

export type Panel = "Index" | "Quick view" | "Proof" | "Your print";
type Props = {
    panel: Panel;
    sound: Sound;
    project: number;
    plate: number;
    spacing: number[];
    night: boolean;
    setNight: (night: boolean) => void;
    tune: (value: number) => void;
    printProof: () => void;
    chapter: Chapter;
    visit: Visit;
    continuous: boolean;
    reduced: boolean;
    change: (visit: Visit) => void;
    onClose: () => void;
    onPanel: (panel: Panel) => void;
    onReplay: () => void;
    onInspect: (layer: number) => void;
    seek: (to: Chapter) => void;
};

export function Inspector(props: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const { panel, chapter, visit, reduced, continuous, onClose, onPanel, change } = props;
    const explore = () => { onClose(); props.seek(exhibition); };
    const finish = () => { onClose(); props.seek(contact); };
    const project = work[props.project];
    const index = panel === "Index";
    useLayoutEffect(() => {
        const element = dialog.current!;
        const source = document.activeElement;
        element.showModal();
        return () => {
            element.close();
            if (source instanceof HTMLElement) source.focus({ preventScroll: true });
        };
    }, []);
    useLayoutEffect(() => {
        const element = dialog.current!;
        element.scrollTop = 0;
        element.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    }, [panel]);

    return (
        <dialog className={s.sheet} data-edition={panel === "Your print"} ref={dialog} aria-labelledby="index-title" onCancel={onClose}
            onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
            <div className={s.paper}>
                <div className={s.topLine}>
                    <span>K, in Parts</span>
                    <SoundButton sound={props.sound}/>
                    <button onClick={onClose}>Close <span aria-hidden>×</span></button>
                </div>
                {panel === "Your print" ? (
                    <Edition night={props.night} setNight={props.setNight} project={props.plate} spacing={props.spacing[props.plate]} visit={visit}
                        go={chapter => { onClose(); props.seek(chapter); }}/>
                ) : panel === "Proof" ? (
                    <section className={s.proof}>
                        <div className={s.proofNumber}><span>Work / </span>Proof 0{props.project+1} of 0{work.length} · {project.date}</div>
                        <h2 id="index-title" tabIndex={-1}>{project.title}</h2>
                        <p>{project.summary}</p>
                        <p>{project.approach}</p>
                        <div className={s.sources}>
                            <a href={project.demo} target="_blank" rel="noopener noreferrer">Live demo <Arrow diagonal/></a>
                            {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer">GitHub <Arrow diagonal/></a>}
                        </div>
                        <details className={s.engineering}>
                            <summary>Stack and engineering</summary>
                            <p>{project.stack.join(" · ")}</p>
                            <ul>{project.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
                        </details>
                        <Engraver project={props.project} spacing={props.spacing[props.project]} tune={angle => { props.tune(angle); props.sound.play("tick"); }}/>
                        <div className={s.proofActions}>
                            <button onClick={props.printProof}>Use in Play <Arrow diagonal/></button>
                            <button onClick={onClose}><Arrow back/> Back to Work</button>
                        </div>
                    </section>
                ) : <div className={s.heading}>
                    <h2 id="index-title" tabIndex={-1}>{panel}</h2>
                    <button onClick={() => onPanel(index ? "Quick view" : "Index")}>
                        {index ? "Quick view" : "Index"} <Arrow diagonal/>
                    </button>
                </div>}
                {index && <>
                    <nav className={s.chapters} aria-label="Available chapters">
                        {chapters.filter(item => continuous || item !== release).map(item =>
                            <a key={item.id} href={"#" + item.id} aria-current={item === chapter ? "location" : undefined}
                                onClick={event => {
                                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                                    event.preventDefault();
                                    onClose();
                                    props.seek(item);
                                }}>
                                <span className={s.number}>{item.number}</span>
                                <Engraving position={item.progress}/>
                                <span className={s.name}>{item.title}</span>
                                {item === chapter ? <span className={s.marker} aria-hidden/> : <Arrow diagonal/>}
                            </a>
                        )}
                    </nav>
                    <div className={s.journey}>
                        <button onClick={props.onReplay}><Replay/>{continuous ? "Replay opening" : "Reset to cover"}</button>
                        <span>{visit.inspected.length} / {layers.length} inspected</span>
                    </div>
                    <button className={s.edition} onClick={() => onPanel("Your print")}>
                        Your print <span>{marks(visit).filter(Boolean).length} / 3 marks</span><Arrow diagonal/>
                    </button>
                    <nav className={s.shortcuts} aria-label="Portfolio shortcuts">
                        <button onClick={explore}>Work <Arrow diagonal/></button>
                        <button onClick={finish}>Contact <Arrow diagonal/></button>
                    </nav>
                    <div className={s.options}>
                        <button onClick={() => change({ ...visit, guide: !visit.guide })} aria-pressed={visit.guide}>
                            Pin <span>{visit.guide ? "Visible" : "Minimized"}</span>
                        </button>
                        <button onClick={() => change({ ...visit, narration: !visit.narration })} aria-pressed={visit.narration}>
                            Narration <span>{visit.narration ? "On" : "Off"}</span>
                        </button>
                        <button onClick={() => change({ ...visit, motion: !reduced })} aria-pressed={reduced}>
                            Reduce motion <span>{reduced ? "On" : "Off"}</span>
                        </button>
                    </div>
                </>}
                {panel === "Quick view" && <div className={s.quick}>
                    <p>Kartik Kumar <i>/</i> <span>Full Stack Developer</span></p>
                    <section>
                        <h3>After the click</h3>
                        {layers.map((layer, i) => (
                            <div key={layer.title}>
                                <button onClick={() => props.onInspect(i)} aria-label={"Inspect " + layer.title + " · " + layer.tool}>
                                    {layer.title} <span>{layer.tool} <Arrow diagonal/></span>
                                </button>
                                <p>{layer.description}</p>
                            </div>
                        ))}
                    </section>
                    <section>
                        <h3>Tools</h3>
                        <button onClick={() => { onClose(); props.seek(tools); }}>Trace a search <Arrow diagonal/></button>
                        <p>{search.slice(0,3).map(item => item.title + " / " + item.partner).join(" · ")}</p>
                    </section>
                    <section>
                        <h3>Work</h3>
                        <ul>{work.map(item => <li key={item.title}>{item.title}</li>)}</ul>
                        <button onClick={explore}>Explore Work <Arrow diagonal/></button>
                    </section>
                    <section>
                        <h3>Play</h3>
                        <button onClick={() => { onClose(); props.seek(play); }}>Line up the inks <Arrow diagonal/></button>
                    </section>
                    <section>
                        <h3>Contact</h3>
                        <Addresses/>
                        <button onClick={finish}>Go to Contact <Arrow diagonal/></button>
                    </section>
                </div>}
            </div>
        </dialog>
    );
}
