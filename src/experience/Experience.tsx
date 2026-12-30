"use client";

import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { layers, search, work } from "../data/content";
import { Arrow, cursors, Leader, Shadow, Ticks } from "./Icons";
import { Inspector, type Panel } from "./Inspector";
import { anatomy, chapters, contact, cover, exhibition, extent, initialVisit, inspect, play, release, replay, tools, type Chapter } from "./journey";
import { createSound } from "./sound";
import { SoundButton } from "./SoundButton";
import { createVisit, motionQuery } from "./visit";
import { mountStage, type Stage } from "./stage";
import { Contact } from "./Contact";
import { Play } from "./Play";
import { adjust, guidance, registered, startPrint, type Adjustment } from "./registration";
import { Work } from "./Work";
import { Tools } from "./Tools";
import s from "./Experience.module.css";

function subscribe(listener: () => void) {
    const media = matchMedia(motionQuery);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
}

export function Experience() {
    const track = useRef<HTMLElement>(null);
    const stage = useRef<Stage | null>(null);
    const [sound] = useState(createSound);
    useEffect(() => sound.mount(),[sound]);
    const [store] = useState(createVisit);
    const visit = useSyncExternalStore(store.subscribe, store.snapshot, () => initialVisit);
    const { layer, guide, narration, inspected } = visit;
    const [{ chapter, continuous }, setLocation] = useState<{ chapter: Chapter; continuous: boolean }>({
        chapter: cover, continuous: false
    });
    const [run, setRun] = useState(0);
    const [print, updatePrint] = useReducer(adjust, 0, startPrint);
    const [night, setNight] = useState(false);
    const [spacing, setSpacing] = useState([0,0,0]);
    const [project, setProject] = useState(0);
    const [step, setStep] = useState(0);
    const station = step === 3 ? 0 : step;
    const [complete, setComplete] = useState(false);
    const [panel, setPanel] = useState<Panel | null>(null);
    const system = useSyncExternalStore<boolean | null>(subscribe, () => matchMedia(motionQuery).matches, () => null);
    const reduced = visit.motion ?? system ?? false;
    const open = chapter === anatomy;
    const current = reduced ? cover : chapter;
    const active = layers[layer];
    const seek = (to: Chapter) => stage.current?.seek(to);
    const plate = (project+print.round)%work.length;
    const edition = () => show("Your print");
    function chooseProject(value: number) {
        if (value !== project) sound.play("plate");
        setProject(value);
    }
    function adjustPrint(action: Adjustment) {
        if (action.type === "move") {
            if (print[action.axis] !== action.value) sound.play(action.value === 0 ? "lock" : "tick");
        } else sound.play("paper");
        if (!visit.aligned && action.type === "move" && !registered(print) && registered(adjust(print,action))) {
            store.update({ ...visit, aligned: true });
        }
        updatePrint(action);
    }
    function selectLayer(i: number) {
        sound.play("plate");
        const next = inspect(visit, i);
        setComplete(inspected.length < layers.length && next.inspected.length === layers.length);
        store.update(next);
    }
    useEffect(() => {
        if (!complete) return;
        const timer = window.setTimeout(() => setComplete(false), 3200);
        return () => window.clearTimeout(timer);
    }, [complete]);

    function resetProgress() {
        setComplete(false);
        setStep(0);
        setProject(0);
        setNight(false);
        setSpacing([0,0,0]);
        updatePrint({ type: "reset" });
        setRun(value => value + 1);
        store.update(replay(visit));
    }

    function show(panel: Panel) {
        stage.current?.cancel();
        if (panel !== "Index") sound.play("paper");
        setPanel(panel);
    }

    useEffect(() => {
        const { motion, layer, guide } = store.snapshot();
        const control = mountStage(track.current!, { reduced: motion ?? matchMedia(motionQuery).matches, layer, guide, station: 0, project: 0 },
            (chapter, continuous) => setLocation({ chapter, continuous }), sound.play);
        stage.current = control;
        return () => { control.destroy(); stage.current = null; };
    }, [store,sound]);
    // Replay remounts Tools and Play with new keys. Bind their new nodes
    // after React commits them, without recreating the stage or GL context.
    useEffect(() => {
        if (run) stage.current?.refreshScenes();
    }, [run]);
    useEffect(() => {
        if (system === null) return;
        stage.current?.update({ reduced, layer, guide, station, project });
    }, [system, reduced, layer, guide, station, project]);

    return (
        <main ref={track} style={cursors as React.CSSProperties} className={s.track} data-reduced={reduced} data-open={open} data-guide={guide} data-layer={layer} data-complete={complete}>
            <a className={s.skip} href="#anatomy" onClick={event => { event.preventDefault(); stage.current?.seek(anatomy, true); }}>
                Skip to anatomy
            </a>
            <div className={s.anchors} data-anchors="" aria-hidden>
                {chapters.map(item => <span key={item.id} id={item.id} style={{ top: item.progress*100/extent + "%" }}/>)}
            </div>
            <div className={s.stage} data-stage="">
                <div className={s.night} data-motion="night" />
                <div className={s.blueprint} data-motion="blue" />
                <div className={s.red} data-motion="vermilion" />
                <div className={s.grain} />
                <Shadow />
                <div aria-hidden className={s.still} data-still=""/>
                <canvas className={s.canvas} data-motion="lift" aria-hidden />
                <div aria-hidden className={s.stamp} data-motion="stamp"><i>Work</i></div>
                <header className={s.header}>
                    <button onClick={() => show("Index")} aria-haspopup="dialog"
                        aria-label={"Open chapter index, " + current.number + " " + current.title} className={s.chapter}>
                        <Ticks/>{current.number} / {current.title}
                    </button>
                    <span className={s.signature} data-motion="inside">{current === anatomy && "Kartik Kumar  /  Full Stack Developer"}</span>
                    {!panel && <SoundButton sound={sound}/>}
                    <button className={s.mobileIndex} onClick={() => show("Index")} aria-haspopup="dialog">Index +</button>
                </header>

                <section className={s.cover} data-motion="cover exit" inert={current !== cover} aria-labelledby="name">
                    <p className={s.role}>Full Stack Developer</p>
                    <h1 id="name" tabIndex={-1}>Kartik<br/><i>Kumar</i></h1>
                    <div className={s.pull}>
                        <button className={s.action} onClick={() => seek(anatomy)}>
                            <Arrow /><span>Pull the pin</span>
                        </button>
                        <span className={s.hint}>Or scroll to open</span>
                    </div>
                </section>

                <button className={s.pin} data-pin="" aria-label={current === exhibition ? "Next project" : current === tools ? "Back to Anatomy" : current === anatomy ? "Return Pin to the cover" : "Pull Pin to open the K"}
                    onClick={event => {
                        if (event.detail !== 0) return;
                        if (current === exhibition) chooseProject((project+1)%work.length);
                        else seek(current === anatomy ? cover : anatomy);
                    }}>
                    <span className={s.eye} aria-hidden><span data-pupil=""/></span>
                    <span className={s.leader} data-motion="leader" aria-hidden><span>Pin</span><Leader /></span>
                </button>
                {current === release && (
                    <button data-continue="" className={s.resume} onClick={() => seek(anatomy)}>
                        Open layers <Arrow/>
                    </button>
                )}
                {reduced && <div className={s.readingHeader}>
                    <span className={s.chapter}><Ticks/>02 / Anatomy</span>
                    <button onClick={() => show("Index")} aria-haspopup="dialog" aria-label="Anatomy settings">Index +</button>
                </div>}
                <div className={s.plates} data-motion="inside" inert={!open && !reduced} role="group" aria-label="Inspect a layer">
                    {layers.map(({title}, i) =>
                        <button key={title} data-part={i} data-seen={inspected.includes(i)}
                            className={s.part} aria-pressed={i === layer} aria-label={"0" + (i+1) + " " + title + (inspected.includes(i) ? ", inspected" : "")}
                            onClick={() => selectLayer(i)}>
                            <span>0{i+1} <b>{title}</b></span>
                        </button>
                    )}
                </div>
                <section className={s.anatomy} data-motion="inside entry" inert={!open && !reduced} aria-labelledby="inside-title">
                    <h2 id="inside-title" tabIndex={-1}>After <i>the click.</i></h2>
                    <div aria-live="polite" aria-atomic="true">
                        <p>{active.description}</p>
                        <div className={s.tool}><span>0{layer+1} </span>{active.title} / {active.tool}
                            {inspected.length === layers.length &&
                                <button aria-haspopup="dialog" onClick={edition}>Your print <Arrow diagonal/></button>}
                        </div>
                    </div>
                    <div className={s.destinations}>
                        <button className={s.action} onClick={() => seek(tools)}><span>Trace a search</span><Arrow/></button>
                        <button className={s.rewind} onClick={() => seek(cover)}><Arrow back/>Reassemble</button>
                    </div>
                </section>
                <Tools key={run} step={step} select={value => { if (value !== step) sound.play("tick"); setStep(value); }}
                    found={() => { sound.play("glass"); store.update({ ...visit, pinFound: true }); }} edition={edition} active={current === tools} reduced={reduced}
                    back={() => seek(anatomy)} index={() => show("Index")} narrate={guide && narration}/>

                <Work selected={project} select={chooseProject} active={current === exhibition} reduced={reduced}
                    index={() => show("Index")} back={() => seek(tools)} play={() => seek(play)} inspect={() => show("Proof")}
                    narrate={guide && narration}/>
                <Play sound={sound} key={"play"+run} plate={plate} spacing={spacing[plate]} print={print} update={adjustPrint} edition={edition} active={current === play}
                    reduced={reduced} narrate={guide && narration} index={() => show("Index")} back={() => seek(exhibition)}
                    finish={() => seek(contact)}/>
                <Contact edition={edition} night={night} active={current === contact} print={print} reduced={reduced}
                    index={() => show("Index")} back={() => seek(play)}
                    replay={() => { sound.play("turn"); resetProgress(); stage.current?.restart(); }}
                    beginning={() => stage.current?.seek(cover,true)}/>
                <footer className={s.footer} data-motion="cover inside plan proof play period">
                    <nav aria-label="Quick access">
                        {current === exhibition && <button onClick={() => seek(play)}>Play <Arrow diagonal/></button>}
                        {current === exhibition ?
                            <button onClick={() => seek(tools)}><Arrow back/> Tools</button> :
                            <button onClick={() => seek(exhibition)}>Work <Arrow diagonal /></button>}
                        {current === contact ?
                            <button onClick={() => seek(play)}><Arrow back/> Play</button> :
                            <button onClick={() => seek(contact)}>Contact <Arrow diagonal /></button>}
                        <button className={s.wideIndex} onClick={() => show("Index")} aria-haspopup="dialog">Index +</button>
                        <button className={s.guideSwitch} aria-pressed={guide} onClick={() => store.update({ ...visit, guide: !guide })}>
                            Pin {guide ? "on" : "off"}
                        </button>
                    </nav>
                    {guide && narration && <p className={s.note}>
                        <i>Pin &nbsp; / &nbsp;</i>
                        {current === contact ? <span>{night ? "“A little light after dark.”" : "“I’m the full stop.”"}</span> :
                        current === play ? <span>“{guidance(print)}”</span> : current === exhibition ? <span>“Slide a die or choose a title.”</span> : current === tools ? <span key={step}>“{search[step].note}”</span> : open || reduced ? <span key={layer}>“{complete ? "One click, all three layers." : active.note}”</span>
                        : current === release ? <span>“See the red seam?”</span> : <>
                            <span className={s.invite}>“A little to the left.”</span>
                            <span className={s.letGo}>“That’s it. Let go.”</span>
                        </>}
                    </p>}
                </footer>
                {panel && <Inspector panel={panel} sound={sound} night={night} setNight={value => { setNight(value); sound.play("turn"); }} project={project} plate={plate} spacing={spacing}
                    tune={value => setSpacing(values => values.map((n,i) => project === i ? value : n))}
                    printProof={() => {
                        if (plate !== project) updatePrint({ type: "reset" });
                        setPanel(null);
                        seek(play);
                    }} chapter={chapter} continuous={continuous} reduced={reduced}
                    visit={visit} change={store.update} onClose={() => setPanel(null)} onPanel={show} seek={seek}
                    onReplay={() => {
                        setPanel(null);
                        resetProgress();
                        stage.current?.replay();
                    }}
                    onInspect={i => {
                        setPanel(null);
                        selectLayer(i);
                        seek(anatomy);
                    }}/>}
            </div>
            <noscript>Follow a click through a React interface, a Node.js server and a PostgreSQL database.</noscript>
        </main>
    );
}
